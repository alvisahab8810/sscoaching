import mongoose from "mongoose";

/**
 * App festival switch (single document). Controls the Christmas popup and
 * game in the mobile app.
 *
 * The popup shows only when "christmasEnabled" is on AND the current time is
 * before "christmasEndsAt". The default end is 31 Dec 2026, 11:59 PM IST.
 */
const AppFestiveSchema = new mongoose.Schema(
  {
    _id: { type: String, default: "main" },
    christmasEnabled: { type: Boolean, default: true },
    christmasEndsAt: { type: Date, default: () => new Date("2026-12-31T18:29:59Z") },
  },
  { timestamps: true }
);

export default mongoose.models.AppFestive || mongoose.model("AppFestive", AppFestiveSchema);
