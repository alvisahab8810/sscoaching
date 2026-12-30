// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   reactStrictMode: true,
// };

// export default nextConfig;



import path from "path";
import { fileURLToPath } from "url";

// .mjs ESM config me __dirname available nahi hota — yahan derive kar rahe hain.
const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  webpack: (config) => {
    config.resolve.alias["@"] = path.resolve(__dirname);
    return config;
  },

  // /robots.txt from the dashboard (pages/api/robots-txt.js, falls back to public/robots.txt).
  // beforeFiles: runs before the public folder, so it wins over public/robots.txt
  async rewrites() {
    return {
      beforeFiles: [{ source: "/robots.txt", destination: "/api/robots-txt" }],
      afterFiles: [],
      fallback: [],
    };
  },

  async redirects() {
    return [
      {
        source: "/nios-hall-ticket-for-class-10th-12th",
        destination: "/nios-hall-ticket",
        permanent: true,
      },
      // Admission start page moved to course-style URLs (lib/onlineAdmission/startUrl.js); /start/test stays
      { source: "/nios-online-admission/start/10", destination: "/nios-online-courses/class10th/complete-package", permanent: true },
      { source: "/nios-online-admission/start/12", destination: "/nios-online-courses/class12th/complete-package", permanent: true },
      // Duplicate FAQ pages (same content as the originals) -> original page
      { source: "/faq/nios-alternative-education", destination: "/faq/open-basic-education-obe-nios", permanent: true },
      { source: "/faq/nios-minimum-age-senior-secondary", destination: "/faq/correction-in-admission-record", permanent: true },
    ];
  },
};

export default nextConfig;