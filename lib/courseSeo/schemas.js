// JSON-LD of a course page, used by the page and by the dashboard preview (no server code here)
import { courseSchema, faqSchema, courseDemoVideoSchema, SITE_URL } from "@/lib/siteSchema";

// Course, FAQ and video schema (each can be switched off or given its own text), breadcrumb, extra JSON-LD
export function courseSchemas(seo) {
  const o = seo.schemaOpts || {};
  const course = o.course === false ? null : courseSchema({ ...seo, name: o.courseName || seo.name, description: o.courseDesc || seo.description, image: o.courseImage || seo.image });
  if (course && o.workload) course.hasCourseInstance = { ...course.hasCourseInstance, courseWorkload: o.workload };
  const faq = o.faq === false ? null : faqSchema(seo.faqs);
  const video = o.video === false ? null : courseDemoVideoSchema(seo.demo, seo);
  if (video && o.videoName) video.name = o.videoName;
  if (video && o.videoDesc) video.description = o.videoDesc;
  const parts = String(seo.url || "").split("/").filter(Boolean);
  const crumb = o.breadcrumb && parts.length >= 3 ? {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL + "/" },
      { "@type": "ListItem", position: 2, name: `Class ${parts[1].replace(/\D/g, "")} courses`, item: `${SITE_URL}/nios-courses/${parts[1].replace(/^class/, "")}` },
      { "@type": "ListItem", position: 3, name: o.courseName || seo.name, item: SITE_URL + seo.url },
    ],
  } : null;
  return [course, faq, video, crumb, ...(o.custom || [])];
}
