// After an online admission is paid, the student gets the Pro batch of their
// class on the main site and app: Class 10 -> the Class 10 Pro batch,
// Class 12 -> every Class 12 Pro batch (Science and Commerce).
//
// The admission login (Applicant, mobile OTP) is separate from the course
// login (StudentUser). They are joined by the mobile number: the course is
// added to the StudentUser with that phone, created if it does not exist yet,
// so the student sees it after logging in with the same number.
import Course from "@/models/CourseModel";
import Enrollment from "@/models/EnrollmentModel";
import StudentUser from "@/models/StudentUser";

/** Published Pro batch (bundle) courses of a class, e.g. "10" or "12". */
export async function proCoursesFor(cls) {
  return Course.find({
    courseType: "bundle",
    status: "published",
    batch: new RegExp(`^\\s*class\\s*${cls}\\s*$`, "i"),
    title: /\bpro\b/i,
  }).select("_id title").lean();
}

/**
 * Enrolls the applicant's mobile in the Pro batch(es) of the admission class.
 * Idempotent: an existing enrollment is left as it is (and reactivated if it
 * had expired). Returns the titles of the courses granted.
 */
export async function grantProCourses(app, mobile, ref) {
  const phone = String(mobile || "").replace(/\D/g, "").slice(-10);
  if (phone.length !== 10) return [];
  const courses = await proCoursesFor(app.class);
  if (!courses.length) return [];

  let student = await StudentUser.findOne({ phone: { $in: [phone, "91" + phone, "+91" + phone] } }).select("_id");
  if (!student) student = await StudentUser.create({ phone, name: app.form?.full_name || "" });

  const granted = [];
  for (const c of courses) {
    const res = await Enrollment.updateOne(
      { student: student._id, course: c._id },
      {
        $setOnInsert: { type: "free", amountPaid: 0, orderId: `OA-${ref?.orderId || ""}`, paymentId: ref?.paymentId || "", source: "web" },
        $set: { status: "active" },
      },
      { upsert: true }
    );
    if (res.upsertedCount) await Course.updateOne({ _id: c._id }, { $inc: { enrolledCount: 1 } });
    granted.push(c.title);
  }
  return granted;
}
