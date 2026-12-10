// The logged-in student's admission files: list them, or start one.
import Counter from "@/models/Counter";
import Application from "@/models/onlineAdmission/Application";
import { currentBlock } from "@/lib/onlineAdmission/config";
import { ageOn } from "@/lib/onlineAdmission/validate";
import Applicant from "@/models/onlineAdmission/Applicant";
import {
  route, fail, requireApplicant, getSettings, addEvent, studentActor, studentView,
} from "@/lib/onlineAdmission/server";
import { mailStaff, mailStudent } from "@/lib/onlineAdmission/mail";
import { autoAssignEnquiry } from "@/lib/onlineAdmission/assign";

const clean = (v) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, 100);

/** Step 1 of the step-wise flow: name, parents' names, DOB, address, email (optional). */
function readBasic(body, cls) {
  const b = body.basic || {};
  const basic = {
    full_name: clean(b.full_name), father_name: clean(b.father_name), mother_name: clean(b.mother_name),
    email: clean(b.email).toLowerCase(),
  };
  const errors = {};
  for (const [k, label] of [["full_name", "your name"], ["father_name", "father's name"], ["mother_name", "mother's name"]]) {
    if (basic[k].length < 2) errors[k] = `Enter ${label}`;
    else if (!/^[\p{L} .'-]+$/u.test(basic[k])) errors[k] = "Use letters only";
  }
  if (basic.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(basic.email)) errors.email = "Check the email address";
  basic.dob = /^\d{4}-\d{2}-\d{2}$/.test(String(b.dob || "")) ? String(b.dob) : "";
  const age = basic.dob ? ageOn(basic.dob, new Date()) : null;
  const minAge = cls === "10" ? 14 : 15;
  if (age == null) errors.dob = "Enter your date of birth";
  else if (age < minAge) errors.dob = `Minimum age for Class ${cls}th admission is ${minAge} years`;
  else if (age > 80) errors.dob = "Check the year of birth";
  const ad = b.address && typeof b.address === "object" ? b.address : {};
  basic.address = {};
  for (const [k, m] of [["line1", "Enter house / street"], ["city", "Enter village / town / city"], ["district", "Enter district"], ["state", "Enter state"]]) {
    basic.address[k] = clean(ad[k]);
    if (!basic.address[k]) errors[`address.${k}`] = m;
  }
  basic.address.pincode = String(ad.pincode || "").replace(/\D/g, "").slice(0, 6);
  if (!/^[1-9]\d{5}$/.test(basic.address.pincode)) errors["address.pincode"] = "Enter the 6-digit pincode";
  // Optional now: the team sets Science/Commerce on the file. Older app builds may still send it.
  const track = cls === "12" && ["science", "commerce"].includes(String(body.track || "")) ? String(body.track) : null;
  if (Object.keys(errors).length) throw fail(422, "Please fill the highlighted fields", { errors });
  return { basic, track };
}

/** Sends a file to the team as a new enquiry (step 1 done). */
async function sendLead(app, applicant, basic, track) {
  app.flow = "v2";
  app.track = track;
  app.status = "lead";
  app.submitted_at = new Date();
  app.form = { ...(app.form || {}), ...basic, mobile: applicant.mobile };
  app.markModified("form");
  await app.save();
  if (!applicant.name) await Applicant.updateOne({ _id: applicant._id }, { $set: { name: basic.full_name } });
  await addEvent(app, studentActor(applicant), "lead", "Basic details sent. Our team will call you soon");
  // Online admission team rotation (batches of 10, set by the main admin)
  const person = await autoAssignEnquiry(app._id);
  if (person) await addEvent(app, null, "assigned", `Auto-assigned to ${person.name}`, false);
  await mailStudent(app, "lead");
  await mailStaff(app, "New admission enquiry, call the student");
}

export default route({
  async GET(req) {
    const applicant = await requireApplicant(req);
    const apps = await Application.find({ applicant: applicant._id }).sort({ seq: -1 });
    return { applications: await Promise.all(apps.map(studentView)) };
  },

  async POST(req) {
    const applicant = await requireApplicant(req);
    const settings = await getSettings();
    if (settings.launch_mode !== "live") throw fail(409, "Admissions open soon. Register your interest and we will call you");

    const cls = String(req.body?.class || "");
    if (!["10", "12"].includes(cls)) throw fail(400, "Choose Class 10th or 12th");
    const stream = String(req.body?.stream || "1") === "2" ? "2" : "1";

    // The test package (when switched on) is a Class 10th file at the test price
    const isTest = req.body?.test === true;
    if (isTest && settings.test_card !== true) throw fail(409, "The test package is switched off");

    // New flow: the student sends basic details only. Without `basic` the old
    // flow runs (draft + full form), kept for app builds already installed.
    const basicIn = req.body?.basic ? readBasic(req.body, cls) : null;

    const dup = await Application.findOne({
      applicant: applicant._id, class: cls, status: { $ne: "cancelled" }, is_test: isTest ? true : { $ne: true },
    });
    if (dup) {
      // An old draft becomes an enquiry once the basic details are sent
      if (basicIn && dup.status === "draft") await sendLead(dup, applicant, basicIn.basic, basicIn.track);
      return { id: String(dup._id), existing: true };
    }

    const { seq } = await Counter.findOneAndUpdate(
      { _id: "online_admission" }, { $inc: { seq: 1 } }, { upsert: true, new: true }
    );
    const yy = String(new Date().getFullYear()).slice(-2);
    const ref_no = `SSN${yy}-${cls}-${String(seq).padStart(5, "0")}`;
    const app = await Application.create({
      seq, ref_no, applicant: applicant._id, class: cls, stream,
      block: stream === "1" ? (["1", "2"].includes(String(req.body?.block)) ? String(req.body.block) : currentBlock()) : null,
      status: "draft",
      price: isTest ? +settings.test_price || 1 : +settings[`price_${cls}`],
      is_test: isTest,
      form: { mobile: applicant.mobile, full_name: applicant.name || "" },
    });
    await addEvent(app, studentActor(applicant), "created", `Application ${ref_no} started for Class ${cls}th`);
    if (isTest) await addEvent(app, null, "note", `Test file: price set to ₹${app.price} from the test package`, false);
    if (basicIn) await sendLead(app, applicant, basicIn.basic, basicIn.track);
    return { id: String(app._id) };
  },
});
