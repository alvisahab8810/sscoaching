import mongoose from "mongoose";

/**
 * A text file of the site kept in the database, edited from the dashboard.
 * key "robots.txt": served at /robots.txt (pages/api/robots-txt.js); when
 * there is no saved text, public/robots.txt is served as before.
 */
const SiteTextSchema = new mongoose.Schema({
  key:       { type: String, required: true, unique: true, trim: true },
  value:     { type: String, default: "" },
  updatedBy: { type: String, default: "" },
}, { timestamps: true });

export default mongoose.models.SiteText || mongoose.model("SiteText", SiteTextSchema);
