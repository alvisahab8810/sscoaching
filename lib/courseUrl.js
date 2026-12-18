// Readable course URLs: /nios-online-courses/class10th/yash-pro-batch
// The slug comes from the course title (the "– NIOS Class 10th April 2027" part and
// a trailing "Class 12th" are dropped), the class folder from the course batch.
// Nothing is stored: renaming a course changes its URL; the id still works as slug.
// "complete-package" is taken by the admission start page (lib/onlineAdmission/startUrl.js).

export function courseSlug(title) {
  return String(title || "")
    .split(/\s[–—]\s/)[0]                       // drop "– NIOS Class 10th April 2027"
    .replace(/\bclass\s*\d{1,2}(th)?\b/gi, "")   // "Chemistry Class 12th" -> "Chemistry"
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** "Class 10" -> "class10th"; "" when the course has no class 10 / 12 */
export function courseClassSeg(course) {
  const m = String(course?.batch || course?.className || "").match(/\b(10|12)\b/);
  return m ? `class${m[1]}th` : "";
}

/** Public URL of a course; falls back to the id URL when it has no class or title */
export function courseUrl(course) {
  const seg = courseClassSeg(course);
  const slug = courseSlug(course?.title);
  if (!seg || !slug || slug === "complete-package") return `/nios-courses/course/${course?._id}`;
  return `/nios-online-courses/${seg}/${slug}`;
}
