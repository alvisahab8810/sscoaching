// Creates a Razorpay order for the TOC late fine the team asked for.
// Confirmed by pay-verify / the webhook like the package payment; markPaid
// records it on the file without moving the admission status.
import Payment from "@/models/onlineAdmission/Payment";
import { route, fail, ownApplication, getRazorpay } from "@/lib/onlineAdmission/server";

export default route({
  async POST(req) {
    const { applicant, app } = await ownApplication(req);
    const fine = app.form?.toc_fine;
    if (!fine) throw fail(409, "There is no fine to pay on this file");
    if (fine.paid_at) throw fail(409, "The fine is already paid");
    const amount = Number(fine.amount) || 0;
    if (amount <= 0) throw fail(409, "There is no fine to pay on this file");

    let order;
    try {
      order = await getRazorpay().orders.create({
        amount: Math.round(amount * 100),
        currency: "INR",
        receipt: `${app.ref_no}_f_${Date.now().toString(36)}`.slice(0, 40),
        notes: { kind: "online_admission", purpose: "toc_fine", applicationId: String(app._id), ref_no: app.ref_no },
      });
    } catch (e) {
      if (e?.status) throw e;
      console.error("[online-admission] razorpay fine order", e?.error || e?.message);
      throw fail(502, "Could not start the payment. Try again in a minute");
    }
    await Payment.create({ application: app._id, amount, purpose: "toc_fine", gateway: "razorpay", order_id: order.id });

    return {
      mode: "razorpay",
      key_id: process.env.RAZORPAY_KEY_ID,
      order_id: order.id,
      amount: order.amount,
      currency: "INR",
      name: "SS Coaching",
      description: `TOC late fine, original marksheet (${app.ref_no})`,
      prefill: { name: app.form?.full_name || applicant.name || "", contact: applicant.mobile, email: app.form?.email || "" },
    };
  },
});
