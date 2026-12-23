import mongoose from "mongoose";

/**
 * One event for Meta, sent through server GTM's GA4 Measurement Protocol
 * client (server tracking guide, Part B4). Kept so a failed send can be
 * retried, and so the same lead stage or order is never sent twice: eventId
 * is unique.
 */
const TrackingEventSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true },
    name: { type: String, required: true }, // QualifiedLead, purchase, ...
    clientId: { type: String, required: true },
    params: { type: Object, default: {} }, // already hashed where needed

    // Where it came from, for looking things up later.
    kind: { type: String, default: "" }, // "lead" | "course"
    refId: { type: String, default: "" }, // lead _id or order id
    phoneKey: { type: String, default: "", index: true }, // last 10 digits

    status: { type: String, enum: ["pending", "sent", "expired"], default: "pending", index: true },
    attempts: { type: Number, default: 0 },
    lastError: { type: String, default: "" },
    sentAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.models.TrackingEvent ||
  mongoose.model("TrackingEvent", TrackingEventSchema);
