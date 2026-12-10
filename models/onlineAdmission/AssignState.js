import mongoose from "mongoose";

/**
 * Online admission enquiry rotation (separate from the sales lead rotation).
 * One document remembers whose turn it is and how many enquiries that person
 * has had in the current batch. "version" guards against two enquiries
 * arriving together and both counting against the same turn.
 */
const OaAssignStateSchema = new mongoose.Schema(
  {
    _id: { type: String, default: "main" },
    enabled: { type: Boolean, default: true },
    batchSize: { type: Number, default: 10, min: 1, max: 500 },
    currentId: { type: mongoose.Schema.Types.ObjectId, ref: "SubAdmin", default: null },
    countInBatch: { type: Number, default: 0 },
    version: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "online_admission_assign_state" }
);

export default mongoose.models.OnlineAdmissionAssignState ||
  mongoose.model("OnlineAdmissionAssignState", OaAssignStateSchema);
