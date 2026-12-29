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
import Head from "next/head";
import { jsonLd } from "@/components/JsonLd";
import { courseSchema } from "@/lib/siteSchema";
import { PACKAGES } from "@/lib/onlineAdmission/config";

// export default function NiosOnlineCourse({ mode, courseId }) {
//   if (mode === "start") return <StartAdmission />;
//   return <PublicCourse courseId={courseId} />;
// }
// seo = name, description, price, image of this course / package, for the Course schema
export default function NiosOnlineCourse({ mode, courseId, seo = null }) {
  const schema = seo ? <Head>{jsonLd(courseSchema(seo), "course")}</Head> : null;
  if (mode === "start") return <>{schema}<StartAdmission /></>;
  return <>{schema}<PublicCourse courseId={courseId} seo={seo} /></>;
}

export async function getServerSideProps({ params }) {
  const klass = String(params?.klass || "");
  const slug = String(params?.slug || "").toLowerCase();
  const cls = clsFromKlass(klass);
  if (!cls) return { notFound: true };
  // if (slug === START_SLUGS[cls].slug) return { props: { mode: "start" } };
  if (slug === START_SLUGS[cls].slug) {
    const pkg = PACKAGES[cls];
    let price = pkg.price;
    try {
      // live price from the admin settings, same as /api/online-admission/config
      const { getSettings } = await import("@/lib/onlineAdmission/server");
      const st = await getSettings();
      if (+st[`price_${cls}`]) price = +st[`price_${cls}`];
    } catch (e) {
      console.error("nios-online-courses price:", e.message);
    }
    const seo = {
      name: `NIOS ${pkg.label} Complete Package (${pkg.course})`,
      description: `NIOS ${pkg.label} online admission with exam fee, TMA and practical support, live and recorded classes, study material and doubt sessions by SS Coaching, Lucknow.`,
      url: `/nios-online-courses/${klass}/${slug}`,
      price,
    };
    return { props: { mode: "start", seo } };
  }

  try {
    await dbConnect();
    // const list = await Course.find({ status: "published" }).select("title batch className").lean();
    const list = await Course.find({ status: "published" }).select("title batch className description price isFree featureImage").lean();
    const here = list.filter((c) => courseClassSeg(c) === klass);
    const want = `/nios-online-courses/${klass}/${slug}`;
    const hit = here.find((c) => courseUrl(c) === want);
    // if (hit) return { props: { mode: "course", courseId: String(hit._id) } };
    if (hit) {
      const img = String(hit.featureImage || "");
      const seo = {
        name: hit.title,
        description: String(hit.description || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 500),
        url: want,
        price: hit.price || 0,
        isFree: !!hit.isFree,
        image: /^data:/i.test(img) ? "" : img,
      };
      return { props: { mode: "course", courseId: String(hit._id), seo } };
    }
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
