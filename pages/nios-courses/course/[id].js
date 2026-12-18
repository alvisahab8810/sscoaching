// Old public course URL (/nios-courses/course/<id>): sends a course with a readable
// URL there; otherwise shows the same view (components/PublicCourse.js).
import PublicCourse from "@/components/PublicCourse";
import { courseUrl } from "@/lib/courseUrl";
import dbConnect from "@/lib/dbConnect";
import Course from "@/models/CourseModel";

export default function OldPublicCourse() {
  return <PublicCourse />;
}

// Rendered per request: the site header reads the path.
// A course with a readable URL is sent there (/nios-online-courses/class10th/yash-pro-batch).
export async function getServerSideProps({ params }) {
  try {
    const id = String(params?.id || "");
    if (/^[a-f0-9]{24}$/i.test(id)) {
      await dbConnect();
      const c = await Course.findOne({ _id: id, status: "published" }).select("title batch className").lean();
      const url = c ? courseUrl(c) : "";
      if (url.startsWith("/nios-online-courses/")) return { redirect: { destination: url, permanent: true } };
    }
  } catch {}
  return { props: {} };
}
