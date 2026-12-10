// Student sends the documents (v2) or the completed form and documents (old flow) for verification.
import { EDITABLE, appSlots } from "@/lib/onlineAdmission/config";
import { validateForSubmit } from "@/lib/onlineAdmission/validate";
import {
  route, fail, ownApplication, currentDocs, plain, addEvent, studentActor, studentView,
} from "@/lib/onlineAdmission/server";
import { mailStaff, mailStudent } from "@/lib/onlineAdmission/mail";

export default route({
  async POST(req) {
    const { applicant, app } = await ownApplication(req);
    const docs = await currentDocs(app);
    if (app.flow === "v2") {
      if (!["docs_requested", "changes_requested"].includes(app.status)) {
        throw fail(409, app.status === "lead" ? "The documents step opens after our team calls you" : "Already submitted");
      }
      const missing = appSlots(plain(app)).filter((s) => !s.original && !docs.some((d) => d.type === s.type && d.status !== "rejected"));
      if (missing.length) throw fail(422, "Upload: " + missing.map((m) => m.label).join(", "));
    } else {
      if (!EDITABLE.includes(app.status)) throw fail(409, "Already submitted");
      const { errors } = validateForSubmit(plain(app), docs);
      if (Object.keys(errors).length) throw fail(422, "Please complete the highlighted items", { errors });
    }

    const again = app.status === "changes_requested";
    app.status = "submitted";
    app.submitted_at = new Date();
    app.review_note = null;
    await app.save();
    const what = app.flow === "v2" ? "Documents" : "Form and documents";
    await addEvent(app, studentActor(applicant), "submitted",
      again ? "Corrections resubmitted for verification" : `${what} submitted for verification`);
    await mailStudent(app, "submitted");
    await mailStaff(app, again ? "Corrections resubmitted, verify again" : `${what} submitted, verify them`);
    return studentView(app);
  },
});
