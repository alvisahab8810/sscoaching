// Student uploads one document (multipart: type + file).
import { appSlots, EDITABLE } from "@/lib/onlineAdmission/config";
import Document from "@/models/onlineAdmission/Document";
import {
  route, fail, ownApplication, parseMultipart, storeFile, studentView, addEvent, studentActor,
} from "@/lib/onlineAdmission/server";
import { mailStaff } from "@/lib/onlineAdmission/mail";

export const config = { api: { bodyParser: false } };

// v2 files: uploads are open once the team has asked for documents
const V2_OPEN = ["docs_requested", "changes_requested"];

export default route({
  async POST(req) {
    const { applicant, app } = await ownApplication(req);
    const { fields, file } = await parseMultipart(req);
    const slot = appSlots(app.toObject()).find((s) => s.type === fields.type);
    if (!slot) throw fail(400, app.flow === "v2" ? "Our team has not asked for this document" : "Unknown document type");
    // Under verification only a rejected document can be replaced
    const replacing = ["submitted", "verified"].includes(app.status)
      && await Document.exists({ application: app._id, type: slot.type, current: true, status: "rejected" });
    const open = app.flow === "v2" ? V2_OPEN.includes(app.status) : EDITABLE.includes(app.status);
    if (!open && !replacing) {
      throw fail(409, app.flow === "v2" && app.status === "lead"
        ? "The documents step opens after our team calls you"
        : "Documents are locked while being processed");
    }
    if (!file) throw fail(400, "Choose a file");
    const source = slot.digilocker && fields.source === "digilocker" ? "digilocker" : "upload";
    await storeFile(app, file, slot.type, { accept: slot.accept, source });
    app.updated_at = new Date();
    await app.save();
    if (replacing) {
      await addEvent(app, studentActor(applicant), "doc_reuploaded", `${slot.label} uploaded again for verification${source === "digilocker" ? " (DigiLocker copy)" : ""}`);
      await mailStaff(app, `${slot.label} uploaded again, review it`);
    }
    return studentView(app);
  },
});
