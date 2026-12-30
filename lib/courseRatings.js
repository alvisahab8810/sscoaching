import CourseReview from "@/models/CourseReview";

/**
 * Average rating and count of published reviews, per course id.
 * Returns { [courseId]: { avg: 4.6, count: 12 } }. Courses without reviews are left out.
 * Cached for a minute, so busy pages don't run the aggregate on every request.
 */
let cache = null;
let cacheAt = 0;
const TTL = 60 * 1000;

export async function getCourseRatings() {
  if (cache && Date.now() - cacheAt < TTL) return cache;
  const rows = await CourseReview.aggregate([
    { $match: { isPublished: true } },
    { $group: { _id: "$course", avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  cache = Object.fromEntries(rows.map((r) => [String(r._id), { avg: Math.round(r.avg * 10) / 10, count: r.count }]));
  cacheAt = Date.now();
  return cache;
}

/** Called after any admin change so the cards show the new numbers straight away. */
export function clearCourseRatings() {
  cache = null;
}
