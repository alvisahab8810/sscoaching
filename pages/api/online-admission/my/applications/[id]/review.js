// The student checks the admission form the team filled, then approves it or
// asks for a correction. Payment opens only after the approval (v2 files).
import { route, fail, ownApplication, studentActor, studentView, addEvent } from "@/lib/onlineAdmission/server";
import { mailStaff } from "@/lib/onlineAdmission/mail";

export default route({
  async POST(req) {
    const { applicant, app } = await ownApplication(req);
    if (app.flow !== "v2") throw fail(409, "This file does not need an approval");
    if (app.status !== "verified") throw fail(409, "The form can be approved only after your documents are verified");
    const b = req.body || {};
    const note = String(b.note ?? "").trim().slice(0, 1000);
    if (!b.approve && !note) throw fail(400, "Write what should be corrected");

    app.form = {
      ...(app.form || {}),
      student_review: b.approve ? { status: "approved", at: new Date() } : { status: "correction", note, at: new Date() },
    };
    app.markModified("form");
    await app.save();
    if (b.approve) {
      await addEvent(app, studentActor(applicant), "form_approved", "You approved your admission form");
    } else {
      await addEvent(app, studentActor(applicant), "form_correction", `Correction asked in the admission form: ${note}`);
      await mailStaff(app, "The student asked for a correction in the admission form");
    }
    const { app: fresh } = await ownApplication(req);
    return studentView(fresh);
  },
});
