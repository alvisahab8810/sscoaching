// /sitemap.xml — all site pages + all published blogs + all courses, in one file.
// Site pages come from public/sitemap-pages.xml (the old static public/sitemap.xml,
// renamed because a public file and a page cannot share the /sitemap.xml path).
// Blogs and courses are read from the DB (lib/sitemapData.js).
import { SITE_URL, getStaticPages, getBlogPages, getCoursePages } from "@/lib/sitemapData";

const escapeXml = (str = "") =>
  String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export default function Sitemap() {
  // getServerSideProps writes the response; this never renders.
  return null;
}

export async function getServerSideProps({ res }) {
  const [blogs, courses] = await Promise.all([getBlogPages(), getCoursePages()]);
  const rows = [
    ...getStaticPages(),
    ...courses.map((c) => ({ ...c, changefreq: "weekly", priority: "0.80" })),
    ...blogs.map((b) => ({ ...b, changefreq: "weekly", priority: "0.70" })),
  ];

  const seen = new Set();
  const urls = [];
  for (const r of rows) {
    if (seen.has(r.path)) continue;
    seen.add(r.path);
    urls.push(
      [
        "  <url>",
        `    <loc>${escapeXml(SITE_URL + r.path)}</loc>`,
        r.lastmod ? `    <lastmod>${escapeXml(r.lastmod)}</lastmod>` : "",
        r.changefreq ? `    <changefreq>${escapeXml(r.changefreq)}</changefreq>` : "",
        r.priority ? `    <priority>${escapeXml(r.priority)}</priority>` : "",
        "  </url>",
      ].filter(Boolean).join("\n")
    );
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
  ].join("\n");

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate");
  res.write(xml);
  res.end();
  return { props: {} };
}
