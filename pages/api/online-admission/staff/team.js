// Online admission team (main admin only): who is in the enquiry rotation,
// the rotation settings, and each person's numbers. Separate from sales.
import SubAdmin from "@/models/SubAdmin";
import Application from "@/models/onlineAdmission/Application";
import Payment from "@/models/onlineAdmission/Payment";
import AssignState from "@/models/onlineAdmission/AssignState";
import { route, fail, requireStaff } from "@/lib/onlineAdmission/server";
import { describeRotation, loadAssignState } from "@/lib/onlineAdmission/assign";

const NEW = ["lead"];
const WORKING = ["docs_requested", "submitted", "changes_requested"];
const PAYMENT = ["verified"];
const DONE = ["paid", "form_in_progress", "submitted_to_nios", "enrolled", "exam_fee_paid"];

const bucket = (s) => (NEW.includes(s) ? "new" : WORKING.includes(s) ? "working" : PAYMENT.includes(s) ? "payment" : DONE.includes(s) ? "done" : s === "cancelled" ? "cancelled" : null);

async function teamView() {
  const people = await SubAdmin.find({ permissions: "online-admissions" })
    .select("name username email phone status oaRotation createdAt")
    .sort({ createdAt: 1, _id: 1 })
    .lean();
  const [byStatus, fees, rotation] = await Promise.all([
    Application.aggregate([
      { $match: { status: { $ne: "draft" }, is_test: { $ne: true } } },
      { $group: { _id: { who: "$consultant.id", status: "$status" }, n: { $sum: 1 } } },
    ]),
    Payment.aggregate([
      { $match: { status: "paid", purpose: { $ne: "toc_fine" } } },
      { $lookup: { from: Application.collection.name, localField: "application", foreignField: "_id", as: "app" } },
      { $unwind: "$app" },
      { $match: { "app.is_test": { $ne: true } } },
      { $group: { _id: "$app.consultant.id", total: { $sum: "$amount" } } },
    ]),
    describeRotation(),
  ]);

  const blank = () => ({ new: 0, working: 0, payment: 0, done: 0, cancelled: 0, total: 0, fees: 0 });
  const nums = {};
  for (const r of byStatus) {
    const k = r._id.who || "none";
    const b = bucket(r._id.status);
    nums[k] = nums[k] || blank();
    if (b) nums[k][b] += r.n;
    nums[k].total += r.n;
  }
  for (const f of fees) {
    const k = f._id || "none";
    nums[k] = nums[k] || blank();
    nums[k].fees = f.total;
  }

  return {
    rotation,
    members: people.map((p) => ({
      id: String(p._id), name: p.name, username: p.username, email: p.email, phone: p.phone,
      active: p.status === "active", in_rotation: !!p.oaRotation, numbers: nums[String(p._id)] || blank(),
    })),
    others: Object.entries(nums)
      .filter(([k]) => k !== "none" && !people.some((p) => String(p._id) === k))
      .reduce((acc, [, v]) => { for (const key of Object.keys(acc)) acc[key] += v[key]; return acc; }, blank()),
    unassigned: nums.none || blank(),
  };
}

export default route({
  async GET(req) {
    requireStaff(req, { adminOnly: true });
    return teamView();
  },

  // { member, in_rotation } adds/removes one person; { enabled, batch_size } changes the rotation
  async PUT(req) {
    requireStaff(req, { adminOnly: true });
    const b = req.body || {};
    if (b.member) {
      const id = String(b.member);
      if (!/^[a-f\d]{24}$/i.test(id)) throw fail(400, "Choose a team member");
      const r = await SubAdmin.updateOne({ _id: id, permissions: "online-admissions" }, { $set: { oaRotation: !!b.in_rotation } });
      if (!r.matchedCount) throw fail(404, "This sub-admin has no access to online admissions");
    }
    if (b.enabled !== undefined || b.batch_size !== undefined) {
      await loadAssignState();
      const set = {};
      if (b.enabled !== undefined) set.enabled = !!b.enabled;
      if (b.batch_size !== undefined) {
        const n = Math.round(Number(b.batch_size));
        if (!(n >= 1 && n <= 500)) throw fail(400, "Batch size must be between 1 and 500");
        set.batchSize = n;
      }
      await AssignState.updateOne({ _id: "main" }, { $set: set, $inc: { version: 1 } });
    }
    return teamView();
  },
});
