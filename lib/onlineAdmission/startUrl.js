// Public URL of the admission start page for each class (the complete package),
// e.g. /nios-online-courses/class10th/complete-package.
// The old /nios-online-admission/start/10 and /12 redirect here (next.config.mjs).
// The test package keeps its old URL.
export const START_SLUGS = {
  10: { klass: "class10th", slug: "complete-package" },
  12: { klass: "class12th", slug: "complete-package" },
};

/** "/nios-online-courses/class12th/complete-package?track=science" */
export function startUrl(cls, query = "") {
  const s = START_SLUGS[String(cls)];
  const base = s ? `/nios-online-courses/${s.klass}/${s.slug}` : `/nios-online-admission/start/${cls}`;
  return query ? `${base}${query.startsWith("?") ? "" : "?"}${query}` : base;
}

/** "class10th" -> "10"; anything else -> "" */
export function clsFromKlass(klass) {
  const hit = Object.entries(START_SLUGS).find(([, v]) => v.klass === String(klass || ""));
  return hit ? hit[0] : "";
}
