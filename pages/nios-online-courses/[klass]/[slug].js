// /nios-online-courses/<class>/<slug>
//   class10th/complete-package, class12th/complete-package -> admission start page
//   (steps, course content, basic details form; lib/onlineAdmission/startUrl.js)
//   class10th/yash-pro-batch etc.                           -> public course detail
//   (slug from the course title, lib/courseUrl.js; the course id works too)
import StartAdmission from "../../nios-online-admission/start/[cls]";
import PublicCourse from "@/components/PublicCourse";
import { clsFromKlass, START_SLUGS } from "@/lib/onlineAdmission/startUrl";
import { courseUrl, courseClassSeg } from "@/lib/courseUrl";
import dbConnect from "@/lib/dbConnect";
import Course from "@/models/CourseModel";

export default function NiosOnlineCourse({ mode, courseId }) {
  if (mode === "start") return <StartAdmission />;
  return <PublicCourse courseId={courseId} />;
}

export async function getServerSideProps({ params }) {
  const klass = String(params?.klass || "");
  const slug = String(params?.slug || "").toLowerCase();
  const cls = clsFromKlass(klass);
  if (!cls) return { notFound: true };
  if (slug === START_SLUGS[cls].slug) return { props: { mode: "start" } };

  try {
    await dbConnect();
    const list = await Course.find({ status: "published" }).select("title batch className").lean();
    const here = list.filter((c) => courseClassSeg(c) === klass);
    const want = `/nios-online-courses/${klass}/${slug}`;
    const hit = here.find((c) => courseUrl(c) === want);
    if (hit) return { props: { mode: "course", courseId: String(hit._id) } };
    // The course id as slug: send it to its readable URL
    const byId = list.find((c) => String(c._id) === slug);
    if (byId) {
      const url = courseUrl(byId);
      if (url !== want) return { redirect: { destination: url, permanent: true } };
    }
  } catch (e) {
    console.error("nios-online-courses:", e.message);
  }
  return { notFound: true };
}
