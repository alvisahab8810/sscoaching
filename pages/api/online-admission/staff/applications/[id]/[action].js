// Consultant actions on one admission file. Each action enforces the same
// gates as the approved prototype (payment only after verification, NIOS
// submission only after a centre and the full checklist, and so on).
import Application from "@/models/onlineAdmission/Application";
import Payment from "@/models/onlineAdmission/Payment";
import { CHECKLIST, STATUS_BY_KEY, appSlots, DOC_CATALOG, catalogDoc, TRACKS, currentBlock, TOC_FINE, tocOriginal } from "@/lib/onlineAdmission/config";
import { validateForSubmit } from "@/lib/onlineAdmission/validate";
import { findCentre, offersCourse } from "@/lib/onlineAdmission/centres";
import {
  route, fail, requireStaff, staffApplication, staffView, setStatus, claim, addEvent, staffActor,
  parseMultipart, storeFile, currentDocs, plain, markPaid, money, digits,
} from "@/lib/onlineAdmission/server";
import { mailStudent } from "@/lib/onlineAdmission/mail";
import SubAdmin from "@/models/SubAdmin";

export const config = { api: { bodyParser: false } };

async function readBody(req) {
  if (String(req.headers["content-type"] || "").startsWith("multipart/form-data")) return parseMultipart(req);
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 100_000) throw fail(413, "Request too large");
  }
  try {
    return { fields: raw ? JSON.parse(raw) : {}, file: null };
  } catch {
    throw fail(400, "Invalid request");
  }
}

const text = (v) => String(v ?? "").trim();
const v2Only = (app) => { if (app.flow !== "v2") throw fail(409, "This file uses the old form. Use the actions below it"); };

// Form fields the team can fill for a v2 file (the student never edits them)
const FORM_TEXT = [
  "full_name", "father_name", "mother_name", "dob", "gender", "category", "religion", "aadhaar", "disability",
  "medium", "alt_mobile", "email", "last_school", "highest_class", "board_10", "year_10", "roll_10",
  "failed_board", "failed_year", "failed_roll",
];
const ADDRESS = ["line1", "city", "post_office", "district", "state", "pincode"];
const PAID_OR_LATER = ["paid", "form_in_progress", "submitted_to_nios", "enrolled", "exam_fee_paid"];

const ACTIONS = {
  async claim(app, staff) {
    app.consultant = { id: staff.id, name: staff.name };
    await app.save();
    await addEvent(app, staffActor(staff), "assigned", `Assigned to ${staff.name}`, false);
  },

  // Main admin hands the file to another team member (or takes it back)
  async assign(app, staff, b) {
    if (!staff.isAdmin) throw fail(403, "Only the main admin can reassign a file");
    const to = String(b.to || "");
    if (to === "none") {
      app.consultant = { id: null, name: null };
    } else {
      const p = /^[a-fd]{24}$/i.test(to) ? await SubAdmin.findOne({ _id: to, status: "active", permissions: "online-admissions" }).select("name").lean() : null;
      if (!p) throw fail(400, "Choose an active team member");
      app.consultant = { id: String(p._id), name: p.name };
    }
    await app.save();
    await addEvent(app, staffActor(staff), "assigned", app.consultant.id ? `Reassigned to ${app.consultant.name}` : "Unassigned", false);
  },

  async "request-changes"(app, staff, b) {
    const note = text(b.note);
    if (!note) throw fail(400, "Tell the student what to correct");
    setStatus(app, "changes_requested");
    app.review_note = note;
    claim(app, staff);
    await app.save();
    await addEvent(app, staffActor(staff), "changes_requested", "Corrections needed: " + note);
    await mailStudent(app, "changes_requested", { note });
  },

  async verify(app, staff) {
    const docs = await currentDocs(app);
    const pending = appSlots(plain(app)).filter((s) => {
      const d = docs.find((x) => x.type === s.type);
      return (s.required || d) && (!d || d.status !== "approved");
    });
    if (pending.length) throw fail(409, "Approve every document first: " + pending.map((x) => x.label).join(", "));
    if (app.flow !== "v2") {
      const { errors } = validateForSubmit(plain(app), docs);
      if (Object.keys(errors).length) throw fail(409, "The form still has problems: " + Object.values(errors).join("; "));
    } else if (!appSlots(plain(app)).length) {
      throw fail(409, "Ask for at least one document first");
    }
    setStatus(app, "verified");
    app.verified_at = new Date();
    app.review_note = null;
    if (app.flow === "v2" && app.form?.student_review) {
      // A fresh verification needs a fresh approval of the form by the student
      const { student_review, ...rest } = app.form;
      app.form = rest;
      app.markModified("form");
    }
    claim(app, staff);
    await app.save();
    await addEvent(app, staffActor(staff), "verified", app.flow === "v2"
      ? `Documents verified. Check your admission form and approve it, then pay ${money(app.price)}`
      : `Documents and details verified. Payment link unlocked (${money(app.price)})`);
    await mailStudent(app, "verified");
  },

  async "offline-payment"(app, staff, b, file) {
    if (!staff.isAdmin) throw fail(403, "Only the main admin can record an offline payment");
    if (app.status !== "verified") throw fail(409, "Payments can be recorded only after verification");
    const reference = text(b.reference);
    if (!reference) throw fail(400, "Enter the receipt / UTR number");
    const order_id = `offline_${app._id}_${Date.now().toString(36)}`;
    await Payment.create({ application: app._id, amount: app.price, gateway: "offline", order_id });
    if (file) await storeFile(app, file, "offline_payment_receipt", { byStaff: true });
    await markPaid(order_id, reference, staffActor(staff), "offline: " + text(b.mode));
  },

  // The team uploads a document for the student (e.g. sent on WhatsApp). It counts
  // as approved. On a v2 file, once every requested document is in, the file
  // goes to verification by itself.
  async "upload-doc"(app, staff, b, file) {
    if (app.status === "cancelled") throw fail(409, "This application is cancelled");
    // Correspondence address proof can be uploaded from the form: it is added to the documents list first
    if (text(b.type) === "corr_address_proof" && !(app.requested_docs || []).some((x) => x && x.type === "corr_address_proof")) {
      const cat = DOC_CATALOG.find((c) => c.type === "corr_address_proof");
      app.requested_docs = [...(app.requested_docs || []), { type: cat.type, label: cat.label, hint: cat.hint, accept: cat.accept }];
      app.markModified("requested_docs");
    }
    const slot = appSlots(plain(app)).find((s) => s.type === text(b.type));
    if (!slot) throw fail(400, app.flow === "v2" ? "Ask for this document first" : "Unknown document type");
    if (!file) throw fail(400, "Choose a file");
    await storeFile(app, file, slot.type, { byStaff: true, accept: slot.accept });
    claim(app, staff);
    app.updated_at = new Date();
    let complete = false;
    if (app.flow === "v2" && ["docs_requested", "changes_requested"].includes(app.status)) {
      const docs = await currentDocs(app);
      complete = appSlots(plain(app)).every((s) => s.original || docs.some((x) => x.type === s.type && x.status !== "rejected"));
      if (complete) {
        setStatus(app, "submitted");
        app.submitted_at = new Date();
        app.review_note = null;
      }
    }
    await app.save();
    await addEvent(app, staffActor(staff), "doc_uploaded", `${slot.label} uploaded by our team`);
    if (complete) await addEvent(app, staffActor(staff), "submitted", "All documents received. Sent for verification");
  },

  async centre(app, staff, b) {
    const c = await findCentre(text(b.code));
    if (!c) throw fail(404, "Centre code not found in the NIOS list");
    if (!["paid", "form_in_progress"].includes(app.status)) throw fail(409, "Allot a centre after the payment is received");
    if (app.status === "form_in_progress" && app.centre_code === c.code) return; // double click: already allotted
    if (!offersCourse(c, app.class)) throw fail(409, `${c.name} does not offer Class ${app.class}th`);
    if (app.status === "paid") setStatus(app, "form_in_progress");
    app.centre_code = c.code;
    claim(app, staff);
    await app.save();
    await addEvent(app, staffActor(staff), "centre", `Study centre allotted: ${c.name} (${c.code}), ${c.district}`);
    await mailStudent(app, "centre", c);
  },

  async checklist(app, staff, b) {
    if (!CHECKLIST.some((c) => c.key === b.key)) throw fail(400, "Unknown checklist item");
    if (!["paid", "form_in_progress"].includes(app.status)) throw fail(409, "The checklist is used while filling the NIOS form");
    const list = { ...(app.checklist || {}) };
    if (b.done) list[b.key] = { by: staff.name, at: new Date() };
    else delete list[b.key];
    app.checklist = list;
    app.markModified("checklist");
    await app.save();
  },

  async "nios-submitted"(app, staff, b, file) {
    if (app.status !== "form_in_progress") throw fail(409, "Allot a study centre and fill the NIOS form first");
    if (CHECKLIST.some((c) => !app.checklist?.[c.key])) throw fail(409, "Finish the checklist first");
    const ref = text(b.nios_ref);
    if (ref.length < 4) throw fail(400, "Enter the NIOS reference / application number");
    if (file) await storeFile(app, file, "nios_receipt", { byStaff: true });
    setStatus(app, "submitted_to_nios");
    app.nios_ref = ref.slice(0, 60);
    app.nios_submitted_at = new Date();
    await app.save();
    await addEvent(app, staffActor(staff), "nios_submitted", `NIOS admission form submitted (reference ${app.nios_ref})`);
    await mailStudent(app, "nios_submitted");
  },

  async enrollment(app, staff, b) {
    if (!["paid", "form_in_progress", "submitted_to_nios"].includes(app.status)) {
      throw fail(409, "Enrollment number is added after the payment is received");
    }
    const no = String(b.enrollment_no || "").replace(/\s/g, "");
    if (!/^\d{12}$/.test(no)) throw fail(400, "NIOS enrollment numbers have 12 digits");
    if (await Application.exists({ enrollment_no: no, _id: { $ne: app._id } })) {
      throw fail(409, "This enrollment number is already saved on another file");
    }
    setStatus(app, "enrolled");
    app.enrollment_no = no;
    app.enrolled_at = new Date();
    await app.save();
    await addEvent(app, staffActor(staff), "enrolled", `NIOS enrollment number issued: ${no}`);
    await mailStudent(app, "enrolled");
  },

  async "exam-fee"(app, staff, b, file) {
    if (app.status !== "enrolled") throw fail(409, "Exam fee is submitted after enrollment");
    const fee = {
      session: text(b.session).slice(0, 60),
      amount: +b.amount || 0,
      receipt_no: text(b.receipt_no).slice(0, 60),
      paid_on: /^\d{4}-\d{2}-\d{2}$/.test(text(b.paid_on)) ? text(b.paid_on) : new Date().toISOString().slice(0, 10),
    };
    if (!fee.session || !fee.receipt_no || !(fee.amount > 0)) throw fail(400, "Enter exam session, amount and NIOS receipt number");
    if (file) await storeFile(app, file, "exam_fee_receipt", { byStaff: true });
    setStatus(app, "exam_fee_paid");
    app.exam_fee = fee;
    app.exam_fee_at = new Date();
    await app.save();
    await addEvent(app, staffActor(staff), "exam_fee", `Exam fee submitted to NIOS for ${fee.session} (receipt ${fee.receipt_no})`);
    await mailStudent(app, "exam_fee");
  },

  async "step-back"(app, staff, b) {
    const back = { form_in_progress: "paid", submitted_to_nios: "form_in_progress", verified: "changes_requested" }[app.status];
    if (!back) throw fail(409, "Nothing to undo at this stage");
    const reason = text(b.reason);
    if (!reason) throw fail(400, "Give a reason");
    setStatus(app, back);
    if (back === "changes_requested") app.review_note = reason;
    await app.save();
    await addEvent(app, staffActor(staff), "step_back", `Moved back to "${STATUS_BY_KEY[back].label}": ${reason}`, back === "changes_requested");
    if (back === "changes_requested") await mailStudent(app, "changes_requested", { note: reason });
  },

  async cancel(app, staff, b) {
    const reason = text(b.reason);
    if (!reason) throw fail(400, "Give a reason");
    setStatus(app, "cancelled");
    claim(app, staff);
    await app.save();
    await addEvent(app, staffActor(staff), "cancelled", "Application cancelled: " + reason);
    await mailStudent(app, "cancelled", { reason });
  },

  // ---------- step-wise flow (v2) ----------

  /** Opens the documents step: the team picks which documents the student uploads. */
  async "request-docs"(app, staff, b) {
    v2Only(app);
    if (!["lead", "docs_requested", "submitted", "changes_requested", "verified"].includes(app.status)) {
      throw fail(409, "Documents can't be changed at this stage");
    }
    const seen = new Set();
    const list = [];
    for (const d of Array.isArray(b.docs) ? b.docs : []) {
      const found = DOC_CATALOG.find((c) => c.type === d?.type);
      const cat = found && catalogDoc(found, app.class);
      let item;
      if (cat) item = { type: cat.type, label: cat.label, hint: cat.hint, accept: cat.accept, ...(cat.physical ? { physical: true } : {}) };
      else {
        const label = text(d?.label).slice(0, 80);
        const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40);
        if (!slug) continue;
        item = { type: "other_" + slug, label, hint: text(d?.hint).slice(0, 120), accept: "any" };
      }
      if (seen.has(item.type)) continue;
      seen.add(item.type);
      list.push(item);
    }
    if (!list.length) throw fail(400, "Choose at least one document");
    if (list.length > 15) throw fail(400, "Too many documents");
    const note = text(b.note).slice(0, 500);

    app.requested_docs = list;
    app.markModified("requested_docs");
    app.docs_requested_at = new Date();
    app.review_note = note || null;
    if (app.status === "lead") setStatus(app, "docs_requested");
    else if (app.status !== "docs_requested") {
      // A new document was added after the student sent theirs: open the step again
      const docs = await currentDocs(app);
      const original = (app.stream === "2" || !!app.form?.toc_wanted) && app.form?.toc_marksheet === "original";
      const missing = list.some((s) => !s.physical && !(s.type === "failed_marksheet" && original) && !docs.some((d) => d.type === s.type && d.status !== "rejected"));
      if (missing) { setStatus(app, "docs_requested"); app.verified_at = null; }
    }
    claim(app, staff);
    await app.save();
    const labels = list.map((x) => x.label).join(", ");
    await addEvent(app, staffActor(staff), "docs_requested", `Documents requested: ${labels}${note ? `. Note: ${note}` : ""}`);
    await mailStudent(app, "docs_requested", { labels, note: note || null });
  },

  /** Track (Class 12), stream and block: chosen by the team. */
  async "set-course"(app, staff, b) {
    if (PAID_OR_LATER.includes(app.status) || app.status === "cancelled") throw fail(409, "The course can't be changed after payment");
    if (app.class === "12") {
      if (!TRACKS[b.track]) throw fail(400, "Choose Science or Commerce");
      app.track = b.track;
    }
    // const stream = String(b.stream) === "2" ? "2" : "1";
    const stream = ["2", "3", "4"].includes(String(b.stream)) ? String(b.stream) : "1";
    app.stream = stream;
    app.block = stream === "1" ? (["1", "2"].includes(String(b.block)) ? String(b.block) : app.block || currentBlock()) : null;
    app.form = { ...(app.form || {}), course_set: true };
    app.markModified("form");
    claim(app, staff);
    await app.save();
    const parts = [app.class === "12" ? TRACKS[app.track] : null, `Stream ${stream}`, stream === "1" ? `Block ${app.block}` : null];
    await addEvent(app, staffActor(staff), "note", "Course set: " + parts.filter(Boolean).join(", "), false);
  },

  /** The team fills the admission form during the call (v2 files). */
  async "save-form"(app, staff, b) {
    v2Only(app);
    if (app.status === "cancelled") throw fail(409, "This file is cancelled");
    // Snapshot to see if anything changed (a change needs a new approval by the student)
    const snap = () => { const { student_review, ...f } = app.form || {}; return JSON.stringify([f, app.subjects, app.track, app.stream, app.block]); };
    const before = snap();
    const inc = b.form && typeof b.form === "object" ? b.form : {};
    const form = { ...(app.form || {}) };
    for (const k of FORM_TEXT) if (inc[k] !== undefined) form[k] = text(inc[k]).slice(0, 120);
    if (form.aadhaar) form.aadhaar = digits(form.aadhaar).slice(0, 12);
    if (form.alt_mobile) form.alt_mobile = digits(form.alt_mobile).slice(0, 10);
    if (form.email) form.email = form.email.toLowerCase();
    for (const key of ["address", "corr_address"]) {
      if (!inc[key] || typeof inc[key] !== "object") continue;
      const a = { ...(form[key] || {}) };
      for (const k of ADDRESS) if (inc[key][k] !== undefined) a[k] = text(inc[key][k]).slice(0, 160);
      if (a.pincode) a.pincode = digits(a.pincode).slice(0, 6);
      form[key] = a;
    }
    // form.address is the permanent address (from the student). The correspondence
    // address is filled by the team, or marked the same as the permanent one.
    if (inc.corr_same !== undefined) form.corr_same = inc.corr_same === true;
    if (form.corr_same) delete form.corr_address;
    delete form.perm_same;
    delete form.perm_address;
    if (inc.toc_wanted !== undefined) form.toc_wanted = !!inc.toc_wanted;
    const tocBefore = form.toc_marksheet || null;
    if (["original", "scanned"].includes(inc.toc_marksheet)) form.toc_marksheet = inc.toc_marksheet;
    if (Array.isArray(inc.toc_subjects)) {
      form.toc_subjects = inc.toc_subjects.slice(0, 6)
        .map((s) => ({ ...(Number(s?.code) ? { code: Number(s.code) } : {}), name: text(s?.name).slice(0, 60), marks: text(s?.marks).slice(0, 10) }))
        .filter((s) => s.name);
    }
    delete form.aadhaar_masked;
    form.mobile = app.form?.mobile; // the login number never changes here
    app.form = form;
    app.markModified("form");
    if (Array.isArray(b.subjects)) app.subjects = b.subjects.map(Number).filter(Boolean).slice(0, 10);
    // Course (Pro batch, stream, block) is set in the same form, until payment
    const c = b.course && typeof b.course === "object" ? b.course : null;
    if (c && !PAID_OR_LATER.includes(app.status)) {
      if (app.class === "12" && c.track !== undefined) app.track = TRACKS[c.track] ? c.track : null;
      // if (["1", "2"].includes(String(c.stream))) {
      if (["1", "2", "3", "4"].includes(String(c.stream))) {
        if (String(c.stream) === "1" && !["1", "2"].includes(String(c.block))) throw fail(400, "Choose the block");
        app.stream = String(c.stream);
        app.block = app.stream === "1" ? String(c.block) : null;
        app.form = { ...app.form, course_set: true };
        app.markModified("form");
      }
    }
    // TOC marksheet choice also updates the documents list (original = at the centre, scanned = upload)
    // (a new file still in "lead" gets it as a default tick in the documents list instead)
    // TOC on/off (or Stream 2) keeps "Failed marksheet for TOC" in the documents list. The student
    // then uploads it or chooses to give the original at the centre (form.toc_marksheet).
    // (a new file still in "lead" gets it as a default tick in the documents list instead)
    void tocBefore;
    if (["docs_requested", "submitted", "changes_requested", "verified"].includes(app.status)) {
      const tocOn = app.stream === "2" || !!form.toc_wanted;
      const had = app.requested_docs || [];
      const hasToc = had.some((x) => x && ["failed_marksheet", "failed_marksheet_original"].includes(x.type));
      if (tocOn && !hasToc) {
        const cat = catalogDoc(DOC_CATALOG.find((c) => c.type === "failed_marksheet"), app.class);
        app.requested_docs = [...had, { type: cat.type, label: cat.label, hint: cat.hint, accept: cat.accept }];
        app.markModified("requested_docs");
        if (app.status !== "docs_requested" && form.toc_marksheet !== "original") {
          // Reopen the documents step so the student uploads it or chooses the original
          const docs = await currentDocs(app);
          if (!docs.some((x) => x.type === "failed_marksheet" && x.status !== "rejected")) { setStatus(app, "docs_requested"); app.verified_at = null; }
        }
      }
      // Correspondence address not the same as the permanent one: ask for its proof too
      const hasCorr = (app.requested_docs || []).some((x) => x && x.type === "corr_address_proof");
      if (form.corr_same !== true && !hasCorr) {
        const cc = DOC_CATALOG.find((c) => c.type === "corr_address_proof");
        app.requested_docs = [...(app.requested_docs || []), { type: cc.type, label: cc.label, hint: cc.hint, accept: cc.accept }];
        app.markModified("requested_docs");
        if (app.status !== "docs_requested") {
          const docs = await currentDocs(app);
          if (!docs.some((x) => x.type === "corr_address_proof" && x.status !== "rejected")) { setStatus(app, "docs_requested"); app.verified_at = null; }
        }
      }
      // TOC off no longer removes the failed marksheet: it is a normal document now,
      // the team unticks it in the documents list if it is not needed.
      // else if (!tocOn && hasToc) {
      //   app.requested_docs = had.filter((x) => x && !["failed_marksheet", "failed_marksheet_original"].includes(x.type));
      //   app.markModified("requested_docs");
      // }
    }
    // Study centre picked in the form (allotted for real; after payment the file moves to "NIOS form")
    let centre = null;
    if (b.centre_code) {
      if (["submitted_to_nios", "enrolled", "exam_fee_paid"].includes(app.status)) throw fail(409, "The centre can't be changed after the NIOS form is submitted");
      centre = await findCentre(text(b.centre_code));
      if (!centre) throw fail(404, "Centre code not found in the NIOS list");
      if (!offersCourse(centre, app.class)) throw fail(409, `${centre.name} does not offer Class ${app.class}th`);
      if (centre.code === app.centre_code) centre = null;
      else {
        app.centre_code = centre.code;
        if (app.status === "paid") setStatus(app, "form_in_progress");
      }
    }
    let reopened = false;
    if (app.form.student_review && !PAID_OR_LATER.includes(app.status) && snap() !== before) {
      const { student_review, ...rest } = app.form;
      app.form = rest;
      app.markModified("form");
      reopened = true;
    }
    claim(app, staff);
    await app.save();
    await addEvent(app, staffActor(staff), "note", "Admission form details updated", false);
    if (centre) {
      await addEvent(app, staffActor(staff), "centre", `Study centre allotted: ${centre.name} (${centre.code}), ${centre.district}`, app.status === "form_in_progress");
      if (app.status === "form_in_progress") await mailStudent(app, "centre", centre);
    }
    if (reopened) await addEvent(app, staffActor(staff), "form_updated", "Your admission form was updated. Please check it again and approve it");
  },

  /** TOC: the original failed marksheet reached the study centre (or undo). */
  async "toc-original"(app, staff, b) {
    v2Only(app);
    if (!tocOriginal(plain(app))) throw fail(409, "The original marksheet is not in the documents list of this file");
    const form = { ...(app.form || {}) };
    if (b.received === false) {
      delete form.toc_original_received_at;
      delete form.toc_original_received_by;
    } else {
      form.toc_original_received_at = new Date();
      form.toc_original_received_by = staff.name;
    }
    app.form = form;
    app.markModified("form");
    await app.save();
    await addEvent(app, staffActor(staff), "toc_original", b.received === false
      ? "Original marksheet marked as not received"
      : "Original failed marksheet received at the study centre");
  },

  /** TOC: ask the student to pay the late fine (shown on the student's file with a Pay button), or withdraw it. */
  async "toc-fine"(app, staff, b) {
    v2Only(app);
    const toc = tocOriginal(plain(app));
    if (!toc) throw fail(409, "The original marksheet is not in the documents list of this file");
    if (!PAID_OR_LATER.includes(app.status)) throw fail(409, "The fine applies only after the admission payment");
    const form = { ...(app.form || {}) };
    if (b.cancel) {
      if (form.toc_fine?.paid_at) throw fail(409, "The fine is already paid");
      delete form.toc_fine;
      app.form = form;
      app.markModified("form");
      await app.save();
      await addEvent(app, staffActor(staff), "toc_fine", "TOC late fine withdrawn");
      return;
    }
    if (form.toc_fine?.paid_at) throw fail(409, "The fine is already paid");
    if (form.toc_fine) return; // already asked
    form.toc_fine = { amount: TOC_FINE, requested_at: new Date(), by: staff.name };
    app.form = form;
    app.markModified("form");
    await app.save();
    await addEvent(app, staffActor(staff), "toc_fine",
      `The original failed marksheet did not reach the study centre within ${toc.days} days. Please pay the late fine of ${money(TOC_FINE)} on this page`);
  },

  async note(app, staff, b) {
    const message = text(b.message);
    if (!message) throw fail(400, "Empty note");
    await addEvent(app, staffActor(staff), "note", message.slice(0, 2000), !!b.share);
  },
};

export default route({
  async POST(req) {
    const staff = requireStaff(req);
    const action = ACTIONS[req.query.action];
    if (!action) throw fail(404, "Not found");
    const app = await staffApplication(req);
    const { fields, file } = await readBody(req);
    await action(app, staff, fields || {}, file);
    return staffView(await Application.findById(app._id));
  },
});
