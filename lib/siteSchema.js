// JSON-LD (schema.org) for the public site, in one place.
// Every block describes only what is really on the page, so Google can trust it.
import { PLAY_STORE_URL, APP_STORE_URL } from "@/lib/appLinks";

export const SITE_URL = "https://sscoaching.in";
export const ORG_ID = `${SITE_URL}/#organization`;
const LOGO = `${SITE_URL}/assets/images/logo.png`;
const EMAIL = "contact@sscoaching.in";

// Real SS Coaching profiles (footer links + app stores). Impostor pages are not listed.
const SAME_AS = [
  "https://www.facebook.com/SSCoachingLucknow",
  "https://www.instagram.com/sscoaching_lucknow/",
  "https://www.youtube.com/@SscoachingInlucknow",
  "https://x.com/SSCoachingTwit",
  PLAY_STORE_URL,
  APP_STORE_URL,
];

// Same timings for all three branches
const OPENING_HOURS = [{
  "@type": "OpeningHoursSpecification",
  dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  opens: "09:00",
  closes: "19:00",
}];

export const BRANCHES = {
  alambagh: {
    name: "SS Coaching — Alambagh",
    path: "/nios-coaching-alambagh-lucknow",
    street: "U.R Plaza, near Phoenix Mall, beside Acumen Hotel, Sector B, Bargawan, Alambagh",
    locality: "Lucknow",
    postalCode: "226005",
    phone: "+91-9935035316",
    image: "/assets/images/gallery/alambagh/gallery1.webp",
    map: "https://maps.google.com/?q=SS+Coaching+Alambagh+Lucknow",
  },
  hazratganj: {
    name: "SS Coaching — Hazratganj",
    path: "/nios-coaching-hazratganj-lucknow",
    street: "3rd Floor, Shri Chamber, Naza Computer Market, near Basant Cinema, Sushanpura, Nagar Nigam Market, Hazratganj",
    locality: "Lucknow",
    postalCode: "226001",
    phone: "+91-9839065533",
    image: "/assets/images/gallery/hazratganj/gallery1.webp",
    map: "https://maps.google.com/?q=SS+Coaching+Hazratganj+Lucknow",
  },
  indiranagar: {
    name: "SS Coaching — Indira Nagar",
    path: "/nios-coaching-indiranagar-lucknow",
    street: "Infront Babian Restaurant, S97, 3rd Floor Lekhraj Palace, above Rama Sarees, Bhoothnath Market, Indira Nagar",
    locality: "Lucknow",
    postalCode: "226016",
    phone: "+91-9792111121",
    image: "/assets/images/gallery/indiranagar/gallery1.webp",
    map: "https://maps.google.com/?q=SS+Coaching+Indiranagar+Lucknow",
  },
};

export function absUrl(p) {
  const s = String(p || "");
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  return `${SITE_URL}${s.startsWith("/") ? "" : "/"}${s}`;
}

/** JSON-LD must carry plain text, not markup. */
export function plainText(html, max = 0) {
  const t = String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/\s+/g, " ").trim();
  return max && t.length > max ? `${t.slice(0, max - 1).trim()}…` : t;
}

const founder = {
  "@type": "Person",
  "@id": `${SITE_URL}/about-us#founder`,
  name: "Sarvesh Sonkar",
  jobTitle: "Founder & Director",
  image: absUrl("/assets/images/home/personal.png"),
  url: `${SITE_URL}/about-us`,
  worksFor: { "@id": ORG_ID },
};

/** Site-wide: the institute itself */
export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "@id": ORG_ID,
    name: "SS Coaching",
    url: SITE_URL,
    logo: LOGO,
    image: LOGO,
    description: "SS Coaching, the oldest NIOS center in Lucknow since 2001, helps 10th and 12th students with NIOS admission, form filling and coaching.",
    foundingDate: "2001",
    email: EMAIL,
    telephone: BRANCHES.hazratganj.phone,
    address: { "@type": "PostalAddress", addressLocality: "Lucknow", addressRegion: "Uttar Pradesh", addressCountry: "IN" },
    areaServed: "Lucknow",
    founder: { "@id": founder["@id"], "@type": "Person", name: founder.name },
    contactPoint: Object.values(BRANCHES).map((b) => ({
      "@type": "ContactPoint",
      telephone: b.phone,
      contactType: "admissions",
      areaServed: "IN",
      availableLanguage: ["en", "hi"],
    })),
    department: Object.values(BRANCHES).map((b) => ({ "@id": `${absUrl(b.path)}#branch` })),
    sameAs: SAME_AS,
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "SS Coaching",
    url: SITE_URL,
    inLanguage: "en-IN",
    publisher: { "@id": ORG_ID },
  };
}

/** Branch page: LocalBusiness with address, phone, timings */
export function branchSchema(key) {
  const b = BRANCHES[key];
  if (!b) return null;
  const url = absUrl(b.path);
  return {
    "@context": "https://schema.org",
    "@type": ["EducationalOrganization", "LocalBusiness"],
    "@id": `${url}#branch`,
    name: b.name,
    url,
    image: absUrl(b.image),
    logo: LOGO,
    telephone: b.phone,
    email: EMAIL,
    address: {
      "@type": "PostalAddress",
      streetAddress: b.street,
      addressLocality: b.locality,
      addressRegion: "Uttar Pradesh",
      postalCode: b.postalCode,
      addressCountry: "IN",
    },
    hasMap: b.map,
    openingHoursSpecification: OPENING_HOURS,
    parentOrganization: { "@id": ORG_ID },
    sameAs: SAME_AS,
  };
}

/** FAQPage from the questions shown on the page: items = [{ q, a }] */
export function faqSchema(items) {
  const list = (items || [])
    .map((x) => ({ q: plainText(x.q ?? x.question), a: plainText(x.a ?? x.answer) }))
    .filter((x) => x.q && x.a);
  if (!list.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: list.map((x) => ({
      "@type": "Question",
      name: x.q,
      acceptedAnswer: { "@type": "Answer", text: x.a },
    })),
  };
}

/** Online course / package page */
export function courseSchema({ name, description, url, price, isFree, image }) {
  if (!name) return null;
  const amount = isFree ? 0 : Number(price) || 0;
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name,
    description: plainText(description, 500) || name,
    url: absUrl(url),
    ...(image ? { image: absUrl(image) } : {}),
    inLanguage: ["en", "hi"],
    provider: { "@type": "EducationalOrganization", "@id": ORG_ID, name: "SS Coaching", sameAs: SITE_URL },
    offers: {
      "@type": "Offer",
      category: amount ? "Paid" : "Free",
      price: amount,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: absUrl(url),
    },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "Online",
      courseWorkload: "PT2H",
    },
  };
}

/** The SS Coaching app on Android and iOS (shown on the home page app section) */
export function appSchemas() {
  const base = {
    "@context": "https://schema.org",
    "@type": "MobileApplication",
    name: "SS Coaching - NIOS Classes",
    applicationCategory: "EducationalApplication",
    offers: { "@type": "Offer", price: 0, priceCurrency: "INR" },
    publisher: { "@id": ORG_ID },
    image: LOGO,
  };
  return [
    { ...base, operatingSystem: "ANDROID", url: PLAY_STORE_URL, installUrl: PLAY_STORE_URL },
    { ...base, operatingSystem: "IOS", url: APP_STORE_URL, installUrl: APP_STORE_URL },
  ];
}

/** About-us: the founder */
export function founderSchema() {
  return { "@context": "https://schema.org", ...founder };
}

/** Blog post; videos = YouTube videos found in the post */
export function blogPostingSchema(blog, path) {
  if (!blog) return null;
  const url = absUrl(path);
  const published = blog.publishDate || blog.createdAt;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: plainText(blog.title, 110),
    description: plainText(blog.metaDescription || blog.shortDescription, 300),
    url,
    mainEntityOfPage: url,
    ...(blog.coverImage && !/^data:/i.test(blog.coverImage) ? { image: [absUrl(blog.coverImage)] } : {}),
    ...(published ? { datePublished: new Date(published).toISOString() } : {}),
    ...(blog.updatedAt ? { dateModified: new Date(blog.updatedAt).toISOString() } : {}),
    author: blog.authorName && !/^admin$/i.test(blog.authorName)
      ? { "@type": "Person", name: blog.authorName }
      : { "@type": "Organization", "@id": ORG_ID, name: "SS Coaching" },
    publisher: { "@type": "Organization", "@id": ORG_ID, name: "SS Coaching", logo: { "@type": "ImageObject", url: LOGO } },
    inLanguage: "en-IN",
  };
}

/** VideoObject for each YouTube video in some HTML */
export function youtubeVideoSchemas(html, { name, description, uploadDate }) {
  const ids = [...new Set([...String(html || "").matchAll(/(?:youtube\.com\/(?:embed\/|watch\?v=|live\/|shorts\/)|youtu\.be\/)([\w-]{11})/g)].map((m) => m[1]))];
  return ids.map((id, i) => ({
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: ids.length > 1 ? `${plainText(name)} (video ${i + 1})` : plainText(name),
    description: plainText(description, 300) || plainText(name),
    thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    embedUrl: `https://www.youtube.com/embed/${id}`,
    contentUrl: `https://www.youtube.com/watch?v=${id}`,
    ...(uploadDate ? { uploadDate: new Date(uploadDate).toISOString() } : {}),
    publisher: { "@id": ORG_ID },
  }));
}

/**
 * FAQ questions and answers written inside a blog post: the section under a
 * "FAQ" / "Frequently Asked Questions" heading, up to the next heading of the
 * same or higher level. A question is a sub-heading, or a bold paragraph that
 * ends with "?". Its answer is the text up to the next question.
 * Returns [] when fewer than 2 questions are found.
 */
export function blogFaqItems(html) {
  const src = String(html || "").replace(/data:image\/[a-z+]+;base64,[A-Za-z0-9+/=]+/gi, "");
  const blocks = [];
  const re = /<(h[1-6]|p|li)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi;
  let m;
  while ((m = re.exec(src))) {
    const tag = m[1].toLowerCase();
    blocks.push({ level: tag[0] === "h" ? +tag[1] : 0, inner: m[2], text: plainText(m[2]) });
  }
  const start = blocks.findIndex((b) => b.level && /\b(faqs?|frequently asked questions)\b/i.test(b.text));
  if (start < 0) return [];
  const top = blocks[start].level;
  const sec = [];
  for (let i = start + 1; i < blocks.length; i++) {
    if (blocks[i].level && blocks[i].level <= top) break;
    sec.push(blocks[i]);
  }

  const items = [];
  const push = (q, a) => { q = q.trim(); a = a.trim(); if (q && a) items.push({ question: q, answer: a }); };

  // A: questions as sub-headings
  if (sec.some((b) => b.level)) {
    let q = null, a = [];
    for (const b of sec) {
      if (b.level) { if (q) push(q, a.join(" ")); q = b.text; a = []; }
      else if (q && b.text) a.push(b.text);
    }
    if (q) push(q, a.join(" "));
  } else {
    // B: questions as bold paragraphs ending with "?"
    let q = null, a = [];
    for (const b of sec) {
      const bold = b.level === 0 && b.inner.trim().match(/^<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>([\s\S]*)$/i);
      const bq = bold ? plainText(bold[2]) : "";
      if (bq && /\?\s*$/.test(bq)) {
        if (q) push(q, a.join(" "));
        q = bq; a = [];
        const rest = plainText(bold[3]);
        if (rest) a.push(rest);
      } else if (q && b.text) a.push(b.text);
    }
    if (q) push(q, a.join(" "));
  }
  return items.length >= 2 ? items : [];
}

/** "14:56" or "1:02:10" -> "PT14M56S"; "" when not a valid time */
function isoDuration(t) {
  const p = String(t || "").trim().split(":").map((x) => (/^\d{1,2}$/.test(x) ? +x : NaN));
  if (p.length < 2 || p.length > 3 || p.some((x) => Number.isNaN(x)) || p.slice(1).some((x) => x > 59)) return "";
  const [h, mi, s] = p.length === 3 ? p : [0, ...p];
  return `PT${h ? `${h}H` : ""}${mi ? `${mi}M` : ""}${s || (!h && !mi) ? `${s}S` : ""}`;
}

/**
 * VideoObject for the free demo video on a public course page (the same lesson
 * the "Free Demo" player opens). YouTube or Bunny Stream; null otherwise.
 */
export function courseDemoVideoSchema(lesson, { name, description, url, uploadDate }) {
  if (!lesson) return null;
  const base = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: `${plainText(name)}: Free Demo Class`,
    description: plainText(description, 300) || `Free demo class of ${plainText(name)} by SS Coaching.`,
    ...(uploadDate ? { uploadDate: new Date(uploadDate).toISOString() } : {}),
    ...(isoDuration(lesson.duration) ? { duration: isoDuration(lesson.duration) } : {}),
    ...(url ? { url: absUrl(url) } : {}),
    publisher: { "@id": ORG_ID },
  };
  if (lesson.videoType === "youtube") {
    const id = (String(lesson.youtubeLink || "").match(/(?:youtube\.com\/(?:embed\/|watch\?v=|live\/|shorts\/)|youtu\.be\/)([\w-]{11})/) || [])[1];
    if (!id) return null;
    return { ...base, thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, embedUrl: `https://www.youtube.com/embed/${id}`, contentUrl: `https://www.youtube.com/watch?v=${id}` };
  }
  if (lesson.videoType === "bunny") {
    const m = String(lesson.videoUrl || "").match(/^(https:\/\/[^/]+\.b-cdn\.net\/[0-9a-f-]{36})\//i);
    if (!m) return null;
    return { ...base, thumbnailUrl: `${m[1]}/thumbnail.jpg`, contentUrl: lesson.videoUrl };
  }
  return null;
}
