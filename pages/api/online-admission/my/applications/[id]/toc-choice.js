// TOC failed marksheet: the student chooses to upload a copy (scanned / DigiLocker)
// or to give the original at the study centre within TOC_DAYS of the payment.
import { route, fail, ownApplication, studentActor, studentView, addEvent } from "@/lib/onlineAdmission/server";
import { TOC_DAYS, TOC_FINE } from "@/lib/onlineAdmission/config";

export default route({
  async POST(req) {
    const { applicant, app } = await ownApplication(req);
    if (app.flow !== "v2") throw fail(409, "Not needed for this file");
    if (!["docs_requested", "changes_requested"].includes(app.status)) throw fail(409, "The documents can't be changed now");
    if (!(app.requested_docs || []).some((d) => d && d.type === "failed_marksheet")) throw fail(409, "The failed marksheet is not asked for");
    if (!(app.stream === "2" || app.form?.toc_wanted)) throw fail(409, "This choice is only for transfer of credit (TOC)");
    const choice = req.body?.choice === "original" ? "original" : "scanned";
    app.form = { ...(app.form || {}), toc_marksheet: choice };
    app.markModified("form");
    await app.save();
    await addEvent(app, studentActor(applicant), "toc_choice", choice === "original"
      ? `You chose to give the original failed marksheet at the study centre within ${TOC_DAYS} days of the payment (else a late fine of Rs ${TOC_FINE})`
      : "You chose to upload a copy of the failed marksheet");
    const { app: fresh } = await ownApplication(req);
    return studentView(fresh);
  },
});
