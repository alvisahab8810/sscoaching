// NIOS online admission: log in with the main website account (StudentUser),
// so a student already signed in on sscoaching.in is not asked for an OTP again.
// The website and app sign-ups verify the mobile with an OTP, so the website
// account's number opens the admission account with the same number.
import StudentUser from "@/models/StudentUser";
import Applicant from "@/models/onlineAdmission/Applicant";
import { decodeStudentToken, isAccountUsable } from "@/lib/studentAuth";
import { route, fail, digits, isMobile, startApplicantSession } from "@/lib/onlineAdmission/server";

export default route({
  async POST(req, res) {
    const decoded = decodeStudentToken(req);
    if (!decoded?.id) throw fail(401, "Please log in");
    const student = await StudentUser.findById(decoded.id);
    if (!isAccountUsable(student)) throw fail(401, "Please log in");
    const mobile = digits(student.phone).slice(-10);
    if (!isMobile(mobile)) throw fail(409, "No mobile number on the website account");

    let applicant = await Applicant.findOne({ mobile });
    if (applicant && !applicant.active) throw fail(403, "This account is disabled. Please call 0522-4029757");
    if (applicant && String(applicant.studentUser || "") !== String(student._id)) {
      // Already linked to another website account (should not happen: phone is unique there)
      if (applicant.studentUser) throw fail(409, "Log in with the OTP");
      // Old rule, files made with an OTP needed the OTP again:
      // const hasFiles = await Application.exists({ applicant: applicant._id, status: { $ne: "draft" } });
      // if (hasFiles) throw fail(409, "Log in with the OTP");
      applicant.studentUser = student._id;
    }
    if (!applicant) applicant = new Applicant({ mobile, name: student.name || null, studentUser: student._id });
    if (!applicant.name && student.name) applicant.name = student.name;
    applicant.lastLoginAt = new Date();
    await applicant.save();

    const token = startApplicantSession(res, applicant);
    return {
      ok: true, user: { id: String(applicant._id), name: applicant.name, mobile: applicant.mobile },
      // The mobile app has no cookie jar and keeps the token itself (same as verify-otp)
      ...(req.headers["x-source"] === "app" ? { token } : {}),
    };
  },
});
