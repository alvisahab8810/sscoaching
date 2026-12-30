// Text of the new course landing page (components/courseLanding/CourseLanding.js), per course URL.
// Only courses listed here get the new page; every other course keeps the old detail view.
// Numbers (price, lessons, PDFs, chapters, demo videos, next class) come from the course record.
// Leave a value empty ("" or []) to hide that part of the page. Never fill in made-up names,
// reviews or counts: rating, reviews and teachers must be real.

export const SITE = {
  // Google Business Profile: rating as shown on Google, and the review count (number)
  googleRating: "4.8",
  googleReviewCount: "", // e.g. "1,250"; empty hides the count
  googleReviewsUrl: "https://g.page/r/CYr1JTrpB5sZEBM",
  whatsapp: "919839065533",
  phone: "09839065533",
  branches: [
    { name: "Hazratganj", address: "Shree Chamber, Naza Market" },
    { name: "Indira Nagar", address: "Bhootnath Market" },
    { name: "Alambagh", address: "U.R. Plaza, near Phoenix Mall" },
  ],
  disclaimer:
    "SS Coaching is a private coaching institute in Lucknow. It is not affiliated with NIOS and is not an NIOS study centre. Exam dates and fees are set by NIOS: always check nios.ac.in.",
};

// Same teachers as the home page "Meet Our Teachers" (components/home/ExploreCareers.js)
const TEACHERS = [
  // { name: "Sarvesh Kumar Sonkar", role: "Founder · NIOS guidance since 2001", photo: "/assets/images/home/personal.png" },
  { name: "Mohit Rastogi Sir", role: "Mathematics, Science, Data Entry", photo: "/assets/images/teacher/4.webp" },
  { name: "Nishtha Ma'am", role: "Social Science, English, Painting", photo: "/assets/images/teacher/5.webp" },
  { name: "Baqar Zaidi Sir", role: "English, Accountancy, Business Studies", photo: "/assets/images/teacher/2.webp" },
  { name: "Abhishek Tandon Sir", role: "Accountancy, Business Studies, Data Entry", photo: "/assets/images/teacher/1.webp" },
  { name: "Girish Shukla Sir", role: "Chemistry, Biology, Painting", photo: "/assets/images/teacher/3.webp" },
  // Add real teachers here: { name, role: "Maths · 8 years teaching NIOS", photo, video }
];

// Copied unedited from Google (screenshots shared 2026-12-30); "date" is as Google showed it that day
const GOOGLE_REVIEWS = [
  { name: "Mohammad Faisal", source: "Google", date: "5 months ago", stars: 5, text: "Liked the teaching pattern online classes makes it easier to focus on study, highly recommend SS Coaching Bhoothnath Market Lucknow." },
  { name: "Arsalan Khan", source: "Google", date: "4 months ago", stars: 5, text: "SS Coaching is an excellent institute with knowledgeable and supportive faculty. The teaching is clear, effective, and genuinely engaging. The staff is extremely cooperative, and the overall environment is both disciplined and motivating. Highly recommended for anyone seeking quality education and proper guidance...." },
  { name: "Aahna Shahi", source: "Google", date: "7 months ago", stars: 5, text: "I had a really good experience with SS Coaching for NIOS Board preparation. The teachers are supportive. The environment is friendly and motivating. I would definitely recommend SS Coaching to students looking for good support for NIOS studies." },
  { name: "Adarsh Verma", source: "Google", date: "4 months ago", stars: 5, text: "SS Coaching really helped me throughout the process. The process was quick and smooth, and the staff was very helpful and supportive. Overall, I had a really good experience and would definitely recommend SS Coaching." },
  { name: "Zuber Ahmad", source: "Google", date: "7 months ago", stars: 5, text: "SS Coaching NIOS Indiranagar has flexible batch timings to suit every student's needs, very positive and clean classroom environment must recommend." },
  { name: "Ishika Kashyap", source: "Google", date: "6 months ago", stars: 5, text: "SS Coaching is a trustworthy and student- friendly Institute that genuinely works for the benefit of learners nios admission office indira nagar lucknow." },
  { name: "ABHI", source: "Google", date: "5 months ago", stars: 5, text: "Highly recommended to all students who wants appear in nios exams very smooth admission SS Coaching Bhoothnath Market Lucknow." },
  { name: "Sana Shaikh", source: "Google", date: "3 weeks ago", stars: 5, text: "Great experience , supportive staff and excellent learning environment in ss coaching hazratganj" },
  { name: "Virendra kumar Yadav", source: "Google", date: "5 days ago", stars: 5, text: "IT'S THE BEST NIOS COACHING .WITH DEDICATED TEACHERS" },
  { name: "Ayan Khan", source: "Google", date: "4 weeks ago", stars: 5, text: "SS Coaching provides regular practice for NIOS coaching in Lucknow." },
];

const YASH_PRO = {
  short: "Yash Pro",
  classLabel: "Class 10",
  breadcrumb: { label: "Class 10 courses", href: "/nios-courses/10th" },
  examLabel: "April 2027",
  examDate: "2027-04-01", // used for "about N months away"
  chips: ["NIOS Class 10 · April 2027 exam", "Live + recorded classes", "Hinglish", "All 4 subjects"],
  title: "Yash Pro Batch: pass your NIOS Class 10 exam with live classes and a teacher on call",
  lead:
    "Live Hinglish classes for English, Maths, Science and Social Science, every recording in the app, TMA guidance and doubt support until your April 2027 exam. Built for students who failed a board exam or are restarting after a gap.",
  trust: ["1 lakh+ students guided since 2001", "3 branches in Lucknow"],
  validTill: "April 2027 exam",
  includes: [
    ["Live classes", "in every subject, recordings saved"],
    ["1:1 doubt support", ", 48 hours a week"],
    ["TMA guidance", "for all 4 subjects"],
    ["Books, notes and PDFs", "in the app"],
    ["Question banks and past papers", ""],
    ["Online and offline tests", "with results"],
    ["Progress dashboard", "for you and your parents"],
    ["Unlimited replays", "until your exam"],
  ],
  card: {
    perSubjectNote: true,
    summary: "All 4 subjects · access till the April 2027 exam · watch on the SS Coaching app",
    notes: [
      "Pay by UPI, card or net banking · secured by Razorpay",
      "Instant access: login details by SMS after payment",
      "No refund after purchase, so watch the free classes first",
    ],
  },
  forYou: [
    { title: "Failed Class 10 in CBSE or a state board", text: "You took NIOS Stream 2 and want to clear it in April 2027 without losing another year." },
    { title: "Restarting after a gap", text: "You left school, now you are back, and you need a teacher to take you through every chapter again." },
    { title: "Working or busy at home", text: "Join live when you can and watch the recording when you cannot. Every class stays in the app." },
    { title: "Failed an NIOS subject before", text: "Use the question banks, past papers and doubt support to fix the subject that held you back." },
  ],
  // { link: <plan key> } becomes a link to that plan, {price:<plan key>} its live price
  notFit: [
    "you still need NIOS admission (see the ",
    { link: "complete", text: "Complete Package" },
    ") or you only want recorded classes (see the ",
    { link: "recorded", text: "Yash Batch" },
    ", {price:recorded}).",
  ],
  plans: {
    title: "Compare the Class 10 plans",
    columns: [
      { key: "recorded", name: "Yash Batch", url: "/nios-online-courses/class10th/yash-batch", sub: "recorded", cta: "View Yash Batch" },
      { key: "self", name: "Yash Pro", sub: "live + recorded", badge: "Most chosen", cta: "Join Yash Pro" },
      { key: "complete", name: "Complete Package", url: "/nios-online-courses/class10th/complete-package", sub: "with admission", cta: "View Complete Package", packageClass: "10" },
    ],
    rows: [
      ["Recorded lectures, all 4 subjects", "Yes", "Yes", "Yes"],
      ["Live classes", "No", "Yes", "Yes"],
      ["1:1 doubt support", "No", "48 hrs a week", "Doubt sessions"],
      ["PDFs, question banks, past papers", "Yes", "Yes", "Yes"],
      // ["TMA and practical guidance", "Practical solutions", "Yes", "Yes"],
      ["TMA and practical guidance", "TMA + practical solutions", "Yes", "Yes"], // the recorded batch has TMA solution PDFs too
      ["Tests and progress dashboard", "No", "Yes", "Yes"],
      ["NIOS admission and exam fee help", "No", "No", "Yes"],
    ],
  },
  steps: [
    ["Pay in 2 minutes", "Mobile number, OTP, UPI. No password to make."],
    ["Open the app", "Log in with the same number. Your batch is already there."],
    ["Welcome call", "A counsellor sets your study plan and timetable."],
    ["Learn and ask", "Live classes, replays, tests and 1:1 doubt support."],
    ["Revise for April", "Important questions and past papers before the exam."],
  ],
  // Order of the free class cards and syllabus tabs; names as in the course record
  subjectOrder: ["Mathematics", "Science", "Social Science", "English"],
  subjectShort: { Mathematics: "Maths" },
  syllabusPdf: "", // link to the syllabus and timetable PDF; empty hides the link
  teachers: TEACHERS,
  // Real Google reviews only, copied unedited: { name, source: "Google", date, text }
  // reviews: [],
  reviewsTitle: "What students say on Google",
  reviews: GOOGLE_REVIEWS,
  // Student story videos, shared with written consent: { title, url, poster }
  storyVideos: [],
  centreTitle: "Online, with a real centre behind it",
  centreText: "SS Coaching has guided NIOS students in Lucknow since 2001. If you get stuck, you can call us or visit any of our 3 branches.",
  parents: {
    title: "For parents",
    text: "See classes attended, test scores and pending TMAs on the progress dashboard. A counsellor calls you after the first week.",
  },
  faqTitle: "Questions students ask before joining",
  faqs: [
    {
      question: "Who is this batch for?",
      answer: "Students appearing for the NIOS Class 10 exam in April 2027, in Stream 1 or Stream 2, who want live classes and doubt support in all 4 subjects.",
    },
    {
      question: "Does this include NIOS admission or the exam fee?",
      answer: "No. Yash Pro is classes and study material only. If you still need NIOS admission, take the Complete Package, which includes admission and exam fee help.",
    },
    {
      question: "What if I miss a live class?",
      answer: "Every live class is recorded and saved in the SS Coaching app. You can watch it any time, as many times as you like, until your exam.",
    },
    {
      question: "How do I ask doubts, and how fast is the reply?",
      answer: "Yash Pro gives 1:1 doubt support for 48 hours a week. Ask in the doubt sessions in the app, or call or visit any of our 3 Lucknow branches.",
    },
    {
      question: "What is the difference between Yash and Yash Pro?",
      answer: "Yash Batch has recorded lectures, PDFs, question banks and practical solutions. Yash Pro adds live classes, 1:1 doubt support, TMA guidance, tests and the progress dashboard.",
    },
    {
      question: "Can I buy only one subject?",
      answer: "Yes. Each Class 10 subject is also sold on its own. See the Class 10 courses page for single-subject courses.",
    },
    {
      question: "How do I get access after paying?",
      answer: "Access starts as soon as the payment goes through. Log in to the SS Coaching app or website with the same mobile number and the batch is in your courses.",
    },
    {
      question: "Can I get a refund?",
      answer: "No. There is no refund after purchase, so please watch the free classes in every subject before you join.",
    },
  ],
  finalCta: "Start today, and finish every subject with time left to revise.",
};

// Tarang Pro Batch (Science), Class 12. Content from the design shared on 2026-12-30.
const TARANG_PRO_SCIENCE = {
  short: "Tarang Pro",
  classLabel: "Class 12",
  breadcrumb: { label: "Class 12 courses", href: "/nios-courses/12th" },
  examLabel: "April 2027",
  examDate: "2027-04-01",
  chips: ["NIOS Class 12 Science · April 2027 exam", "Live + recorded classes", "Hinglish", "All 5 subjects"],
  title: "Tarang Pro Science: pass NIOS Class 12 with live classes and a teacher on call",
  lead:
    "Live Hinglish classes for Physics, Chemistry, Biology, Maths and English, every recording in the app, TMA and practical guidance and doubt support until your April 2027 exam. Built for students who failed 12th Science, are restarting after a gap, or need their 12th to move on to NEET, JEE or college.",
  trust: ["1 lakh+ students guided since 2001", "3 branches in Lucknow"],
  validTill: "April 2027 exam",
  includes: [
    ["Live classes", "in every subject, recordings saved"],
    ["1:1 doubt support", ", 48 hours a week"],
    ["TMA and practical guidance", "for all 5 subjects"],
    ["Books, notes and PDFs", "in the app"],
    ["Question banks and past papers", ""],
    ["Online and offline tests", "with results"],
    ["Progress dashboard", "for you and your parents"],
    ["Unlimited replays", "until your exam"],
  ],
  card: {
    perSubjectNote: true,
    summary: "All 5 subjects · access till the April 2027 exam · watch on the SS Coaching app",
    notes: [
      "Pay by UPI, card or net banking · secured by Razorpay",
      "Instant access: login details by SMS after payment",
      "No refund after purchase, so watch the free classes first",
    ],
  },
  forYou: [
    { title: "Failed 12th in CBSE or a state board", text: "You took NIOS Stream 2 and want to clear 12th in April 2027 without losing another year." },
    { title: "Restarting after a gap", text: "You left school, now you are back, and you need a teacher to take you through every chapter again." },
    { title: "Preparing for NEET or JEE", text: "You need a 12th Science pass while you prepare. Join live or watch recordings around your coaching hours." },
    { title: "Failed an NIOS subject before", text: "Use the question banks, past papers and doubt support to fix the subject that held you back." },
  ],
  notFit: [
    "your 5 subjects are not Physics, Chemistry, Biology, Maths and English (buy single subjects instead), you still need NIOS admission (see the ",
    { link: "complete", text: "Complete Package" },
    "), or you only want recorded classes (see the ",
    { link: "recorded", text: "Tarang Batch" },
    ", {price:recorded}).",
  ],
  plans: {
    title: "Compare the Class 12 Science plans",
    columns: [
      { key: "recorded", name: "Tarang Batch", url: "/nios-online-courses/class12th/tarang-batch-science", sub: "recorded", cta: "View Tarang Batch" },
      { key: "self", name: "Tarang Pro", sub: "live + recorded", badge: "Most chosen", cta: "Join Tarang Pro" },
      { key: "complete", name: "Complete Package", url: "/nios-online-courses/class12th/complete-package", sub: "with admission", cta: "View Complete Package", packageClass: "12" },
    ],
    rows: [
      ["Recorded lectures, all 5 subjects", "Yes", "Yes", "Yes"],
      ["Live classes", "No", "Yes", "Yes"],
      ["1:1 doubt support", "No", "48 hrs a week", "Doubt sessions"],
      ["PDFs, question banks, past papers", "Yes", "Yes", "Yes"],
      // ["TMA and practical guidance", "Practical solutions", "Yes", "Yes"],
      ["TMA and practical guidance", "TMA + practical solutions", "Yes", "Yes"], // the recorded batch has TMA solution PDFs too
      ["Tests and progress dashboard", "No", "Yes", "Yes"],
      ["NIOS admission and exam fee help", "No", "No", "Yes"],
    ],
  },
  steps: YASH_PRO.steps,
  subjectOrder: ["Physics", "Chemistry", "Biology", "English", "Mathematics"],
  subjectShort: { Mathematics: "Maths" },
  syllabusPdf: "",
  teachers: TEACHERS,
  reviewsTitle: "What students say on Google",
  reviews: GOOGLE_REVIEWS,
  storyVideos: [],
  centreTitle: YASH_PRO.centreTitle,
  centreText: YASH_PRO.centreText,
  parents: YASH_PRO.parents,
  faqTitle: "Questions students ask before joining",
  faqs: [
    {
      question: "Who is this batch for?",
      answer: "Students appearing for the NIOS Class 12 exam in April 2027 with Physics, Chemistry, Biology, Maths and English, in Stream 1 or Stream 2, who want live classes and doubt support in every subject.",
    },
    {
      question: "Does this include NIOS admission or the exam fee?",
      answer: "No. Tarang Pro is classes and study material only. If you still need NIOS admission, take the Complete Package, which includes admission and exam fee help.",
    },
    {
      question: "What if I miss a live class?",
      answer: "Every live class is recorded and saved in the SS Coaching app. You can watch it any time, as many times as you like, until your exam.",
    },
    {
      question: "How do I ask doubts, and how fast is the reply?",
      answer: "Tarang Pro gives 1:1 doubt support for 48 hours a week. Ask in the doubt sessions in the app, or call or visit any of our 3 Lucknow branches.",
    },
    {
      question: "What is the difference between Tarang and Tarang Pro?",
      answer: "Tarang Batch has recorded lectures, PDFs, question banks and practical solutions. Tarang Pro adds live classes, 1:1 doubt support, TMA and practical guidance, tests and the progress dashboard.",
    },
    {
      question: "My 5 subjects are different. Can I buy single subjects?",
      answer: "Yes. Each Class 12 subject is also sold on its own. See the Class 12 courses page and pick the subjects you are taking.",
    },
    {
      question: "Can I go for NEET or JEE after NIOS 12th?",
      answer: "Yes. A NIOS Class 12 pass with the right subjects (Physics, Chemistry and Biology for NEET; Physics, Chemistry and Maths for JEE) is accepted. Always check the eligibility rules in that year's NTA information bulletin.",
    },
    {
      question: "How are practicals done for Physics, Chemistry and Biology?",
      answer: "NIOS holds the practical exam for these subjects separately from the theory exam. Tarang Pro covers the experiments and the practical record in class, so you know what to do on the day.",
    },
    {
      question: "Can I get a refund?",
      answer: "No. There is no refund after purchase, so please watch the free classes in every subject before you join.",
    },
  ],
  finalCta: "Start today, and finish every subject with time left to revise.",
};

// Tarang Pro Batch (Commerce), Class 12. Same layout as Tarang Pro Science, commerce subjects.
const TARANG_PRO_COMMERCE = {
  ...TARANG_PRO_SCIENCE,
  chips: ["NIOS Class 12 Commerce · April 2027 exam", "Live + recorded classes", "Hinglish", "All 5 subjects"],
  title: "Tarang Pro Commerce: pass NIOS Class 12 with live classes and a teacher on call",
  lead:
    "Live Hinglish classes for Accountancy, Business Studies, Economics, English and Maths, every recording in the app, TMA guidance and doubt support until your April 2027 exam. Built for students who failed 12th Commerce, are restarting after a gap, or need their 12th to move on to BCom, BBA or CA.",
  includes: [
    ["Live classes", "in every subject, recordings saved"],
    ["1:1 doubt support", ", 48 hours a week"],
    ["TMA guidance", "for all 5 subjects"],
    ["Books, notes and PDFs", "in the app"],
    ["Question banks and past papers", ""],
    ["Online and offline tests", "with results"],
    ["Progress dashboard", "for you and your parents"],
    ["Unlimited replays", "until your exam"],
  ],
  forYou: [
    { title: "Failed 12th in CBSE or a state board", text: "You took NIOS Stream 2 and want to clear 12th Commerce in April 2027 without losing another year." },
    { title: "Restarting after a gap", text: "You left school, now you are back, and you need a teacher to take you through every chapter again." },
    { title: "Planning BCom, BBA or CA", text: "You need a 12th Commerce pass to move on. Join live or watch the recordings around your other classes or work." },
    { title: "Failed an NIOS subject before", text: "Use the question banks, past papers and doubt support to fix the subject that held you back." },
  ],
  notFit: [
    "your 5 subjects are not Accountancy, Business Studies, Economics, English and Maths (buy single subjects instead), you still need NIOS admission (see the ",
    { link: "complete", text: "Complete Package" },
    "), or you only want recorded classes (see the ",
    { link: "recorded", text: "Tarang Batch" },
    ", {price:recorded}).",
  ],
  plans: {
    title: "Compare the Class 12 Commerce plans",
    columns: [
      { key: "recorded", name: "Tarang Batch", url: "/nios-online-courses/class12th/tarang-batch-commerce", sub: "recorded", cta: "View Tarang Batch" },
      { key: "self", name: "Tarang Pro", sub: "live + recorded", badge: "Most chosen", cta: "Join Tarang Pro" },
      { key: "complete", name: "Complete Package", url: "/nios-online-courses/class12th/complete-package", sub: "with admission", cta: "View Complete Package", packageClass: "12" },
    ],
    rows: [
      ["Recorded lectures, all 5 subjects", "Yes", "Yes", "Yes"],
      ["Live classes", "No", "Yes", "Yes"],
      ["1:1 doubt support", "No", "48 hrs a week", "Doubt sessions"],
      ["PDFs, question banks, past papers", "Yes", "Yes", "Yes"],
      // ["TMA guidance", "No", "Yes", "Yes"],
      ["TMA guidance", "TMA solutions", "Yes", "Yes"],
      ["Tests and progress dashboard", "No", "Yes", "Yes"],
      ["NIOS admission and exam fee help", "No", "No", "Yes"],
    ],
  },
  subjectOrder: ["Accountancy", "Business Studies", "Economics", "English", "Mathematics"],
  subjectShort: { Mathematics: "Maths", "Business Studies": "Business" },
  faqs: [
    {
      question: "Who is this batch for?",
      answer: "Students appearing for the NIOS Class 12 exam in April 2027 with Accountancy, Business Studies, Economics, English and Maths, in Stream 1 or Stream 2, who want live classes and doubt support in every subject.",
    },
    TARANG_PRO_SCIENCE.faqs[1],
    TARANG_PRO_SCIENCE.faqs[2],
    TARANG_PRO_SCIENCE.faqs[3],
    {
      question: "What is the difference between Tarang and Tarang Pro?",
      answer: "Tarang Batch has recorded lectures, PDFs and question banks. Tarang Pro adds live classes, 1:1 doubt support, TMA guidance, tests and the progress dashboard.",
    },
    TARANG_PRO_SCIENCE.faqs[5],
    {
      question: "Can I do BCom, BBA or CA after NIOS 12th?",
      answer: "Yes. NIOS is a national board, and a NIOS Class 12 pass is accepted for college admission and CA Foundation registration like any other board. Always check the rules of the college or of ICAI for that year.",
    },
    TARANG_PRO_SCIENCE.faqs[8],
  ],
};

export const LANDINGS = {
  "/nios-online-courses/class10th/yash-pro-batch": YASH_PRO,
  "/nios-online-courses/class12th/tarang-pro-batch-science": TARANG_PRO_SCIENCE,
  "/nios-online-courses/class12th/tarang-pro-batch-commerce": TARANG_PRO_COMMERCE,
};

export const landingFor = (url) => LANDINGS[url] || null;

/* ───────────────────────── Every other course ─────────────────────────
   Recorded batches, single subjects, TMA and question banks get the same page, with text
   built from the course record. Only claims the course description already makes are used:
   recorded = no live classes, no doubt support, no tests. */

const BASE = "/nios-online-courses";
const EXAM = { examLabel: "April 2027", examDate: "2027-04-01", validTill: "April 2027 exam" };
const TRUST = ["1 lakh+ students guided since 2001", "3 branches in Lucknow"];
const COMMERCE_SUBJECTS = ["Accountancy", "Business Studies", "Economics"];
const PAY_NOTES = ["Pay by UPI, card or net banking · secured by Razorpay", "Instant access: login details by SMS after payment"];
const nameOf = (title) => String(title || "").split(/\s[–—]\s/)[0].replace(/\s+/g, " ").trim();
const noClass = (t) => t.replace(/\s*class\s*1[02](th)?\s*$/i, "").trim();
const join = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}` : a[0] || "");
const short = (n) => (n === "Mathematics" ? "Maths" : n);

// "TMA - PHYSICS ( Class 12 )", "Science And Technology TMA" -> "Physics", "Science and Technology"
const tmaName = (t) => {
  const n = String(t || "").replace(/^\s*tma\s*-\s*/i, "").replace(/\(\s*class\s*\d+\s*\)/i, "").replace(/\s+tma\s*$/i, "").replace(/_/g, " ").replace(/\s+/g, " ").trim();
  const w = n.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()).replace(/\b(And|Of)\b/g, (x) => x.toLowerCase());
  return w === "Mathematic" ? "Mathematics" : w;
};

const COMMON_FAQ = {
  admission: (what) => ({
    question: "Does this include NIOS admission or the exam fee?",
    answer: `No. ${what} is study material only. If you still need NIOS admission, take the Complete Package, which includes admission and exam fee help.`,
  }),
  access: {
    question: "How do I get access after paying?",
    answer: "Access starts as soon as the payment goes through. Log in to the SS Coaching app or website with the same mobile number and the course is in your courses.",
  },
  refund: (free) => ({
    question: "Can I get a refund?",
    answer: `No. There is no refund after purchase${free ? ", so please watch the free class before you join" : ""}.`,
  }),
};

const RECORDED_STEPS = (pdfText) => [
  ["Pay in 2 minutes", "Mobile number, OTP, UPI. No password to make."],
  ["Open the app", "Log in with the same number. Your course is already there."],
  ["Study at your pace", "Watch the lectures any time, as many times as you like."],
  ["Practise", pdfText],
  ["Revise for April", "Go back to any chapter before the exam."],
];
const PDF_STEPS = (use) => [
  ["Pay in 2 minutes", "Mobile number, OTP, UPI. No password to make."],
  ["Open the app", "Log in with the same number. The PDFs are in your course."],
  ["Use them", use],
  ["Revise for April", "Open them any time until the exam."],
];

/**
 * Page text for a course that has no hand written page in LANDINGS.
 * @param c     the course (title courseType subject bundledSubjects), lean
 * @param url   its URL (lib/courseUrl.js)
 * @param list  all published courses with their URL in `url`
 * @param data  what loadLanding read (subjects, totals, tmaTitles)
 */
export function buildLanding(c, url, list, data) {
  const m = String(url || "").match(/^\/nios-online-courses\/class(10|12)th\/([^/]+)$/);
  if (!m || m[2] === "complete-package") return null;
  const cls = m[1];
  const slug = m[2];
  const classLabel = `Class ${cls}`;
  const breadcrumb = { label: `Class ${cls} courses`, href: `/nios-courses/${cls}th` };
  const complete = { key: "complete", name: "Complete Package", url: `${BASE}/class${cls}th/complete-package`, sub: "with admission", cta: "View Complete Package", packageClass: cls };
  const has = (u) => list.some((x) => x.url === u);
  const base = { classLabel, breadcrumb, ...EXAM, trust: TRUST, live: false, teachers: TEACHERS, reviewsTitle: "What students say on Google", reviews: GOOGLE_REVIEWS, storyVideos: [], centreTitle: YASH_PRO.centreTitle, centreText: "SS Coaching has guided NIOS students in Lucknow since 2001. If you get stuck, you can call us or visit any of our 3 branches.", parents: { title: "For parents", text: "Want to know which course fits your child? Ask for a call back and a counsellor will explain the options." }, faqTitle: "Questions students ask before joining", syllabusPdf: "", subjectShort: { Mathematics: "Maths" } };
  const hasDemo = (data?.subjects || []).some((s) => s.demo);
  const notes = [...PAY_NOTES, hasDemo ? "No refund after purchase, so watch the free class first" : "No refund after purchase"];
  const isBundle = (c.bundledSubjects || []).length > 0 || c.courseType === "bundle";
  // NIOS subject codes from the question bank titles ("NIOS Question Bank - Physics 312")
  const codeOf = (subject) => {
    const q = list.find((x) => x.url?.startsWith(`${BASE}/class${cls}th/nios-question-bank`) && x.subject === subject);
    return q ? (String(q.title).match(/(\d{3})\s*$/) || [])[1] || "" : "";
  };

  /* ── recorded batch (Yash Batch, Tarang Batch) ── */
  if (isBundle) {
    const stream = /commerce/.test(slug) ? "Commerce" : /science/.test(slug) ? "Science" : "";
    const subs = (data?.subjects || []).map((s) => s.name);
    const n = subs.length || (c.bundledSubjects || []).length;
    const name = nameOf(c.title).replace(/\s*\(([^)]+)\)\s*/, " $1").trim(); // "Tarang Batch Commerce"
    const shortName = name.replace(/\s+(Science|Commerce)$/i, "");
    const proUrl = url.replace(/-batch/, "-pro-batch");
    const proShort = `${shortName.replace(/\s*Batch$/i, "")} Pro`;
    const practical = stream !== "Commerce"; // the description lists practical solutions for Yash and Tarang Science
    const tma = (data?.totals?.tma || 0) > 0; // TMA solution PDFs in the course materials
    const tmaCell = tma ? (practical ? "TMA + practical solutions" : "TMA solutions") : practical ? "Practical solutions" : "No";
    const what = `NIOS Class ${cls}${stream ? " " + stream : ""}`;
    return {
      ...base,
      short: shortName,
      chips: [`${what} · April 2027 exam`, "Recorded classes", "Hinglish", `All ${n} subjects`],
      title: `${name}: recorded ${what} lectures for all ${n} subjects, at your own pace`,
      lead: `Recorded Hinglish lectures for ${join(subs.map(short))}, chapter-wise PDFs and question banks in the SS Coaching app, until your April 2027 exam. No fixed class timings: study when you have time.`,
      includes: [
        ["Recorded lectures", `in all ${n} subjects, full syllabus`],
        ["Hinglish teaching", ", easy to follow"],
        ["Unlimited replays", "until your exam"],
        ["Chapter-wise PDFs", "in the SS Coaching app"],
        ["Question banks", "with important questions and past papers"],
        ...(tma ? [["TMA solution PDFs", `for ${data.totals.tma} subjects`]] : []),
        ...(practical ? [["Practical solutions", "included"]] : []),
        ["No fixed class timings", ", study at your own pace"],
      ],
      card: { perSubjectNote: true, summary: `All ${n} subjects · access till the April 2027 exam · watch on the SS Coaching app`, notes },
      forYou: [
        { title: `Failed Class ${cls} in CBSE or a state board`, text: `You took NIOS Stream 2 and want to clear it in April 2027 without losing another year.` },
        { title: "Restarting after a gap", text: "You left school, now you are back, and you want every chapter explained again from the start." },
        { title: "Working or busy at home", text: "There are no fixed class timings. Watch the lectures whenever you have time, as often as you need." },
        { title: "Happy to study on your own", text: "You only need good lectures, notes and practice questions, not live classes." },
      ],
      notFit: [
        `you want live classes and 1:1 doubt support (see `,
        { link: "pro", text: proShort },
        ", {price:pro}), or you still need NIOS admission (see the ",
        { link: "complete", text: "Complete Package" },
        ").",
      ],
      plans: has(proUrl) ? {
        title: `Compare the Class ${cls}${stream ? " " + stream : ""} plans`,
        columns: [
          { key: "self", name: shortName, sub: "recorded", cta: `Join ${shortName}` },
          { key: "pro", name: proShort, url: proUrl, sub: "live + recorded", badge: "Most chosen", cta: `View ${proShort}` },
          complete,
        ],
        rows: [
          [`Recorded lectures, all ${n} subjects`, "Yes", "Yes", "Yes"],
          ["Live classes", "No", "Yes", "Yes"],
          ["1:1 doubt support", "No", "48 hrs a week", "Doubt sessions"],
          ["PDFs, question banks, past papers", "Yes", "Yes", "Yes"],
          // [practical ? "TMA and practical guidance" : "TMA guidance", practical ? "Practical solutions" : "No", "Yes", "Yes"],
          [practical ? "TMA and practical guidance" : "TMA guidance", tmaCell, "Yes", "Yes"],
          ["Tests and progress dashboard", "No", "Yes", "Yes"],
          ["NIOS admission and exam fee help", "No", "No", "Yes"],
        ],
      } : null,
      steps: RECORDED_STEPS("Read the chapter PDFs and solve the question banks."),
      subjectOrder: subs,
      demoTitle: "Watch a free class in every subject",
      faqs: [
        { question: "Who is this batch for?", answer: `Students appearing for the ${what} exam in April 2027 with ${join(subs)}, who want recorded lectures and study material for every subject.` },
        { question: "Are there live classes?", answer: `No. ${shortName} is recorded lectures only, with no fixed class timings. If you want live classes, 1:1 doubt support and tests, take ${proShort}.` },
        { question: "How long can I watch the lectures?", answer: "Until the April 2027 exam, as many times as you like, on the SS Coaching app or website." },
        COMMON_FAQ.admission(shortName),
        { question: "Can I buy only one subject?", answer: `Yes. Each Class ${cls} subject is also sold on its own. See the Class ${cls} courses page for single-subject courses.` },
        COMMON_FAQ.access,
        COMMON_FAQ.refund(hasDemo),
      ],
      finalCta: "Start today, and finish every subject with time left to revise.",
    };
  }

  /* ── TMA solutions ── */
  if (/^tma/.test(slug)) {
    const stream = /commerce/.test(slug) ? "Commerce" : /science/.test(slug) ? "Science" : "";
    const subs = (data?.tmaTitles || []).map(tmaName).filter(Boolean);
    const what = `NIOS Class ${cls}${stream ? " " + stream : ""}`;
    const shortName = `TMA ${classLabel}${stream ? " " + stream : ""}`;
    const pro = cls === "10" ? `${BASE}/class10th/yash-pro-batch` : `${BASE}/class12th/tarang-pro-batch-${stream === "Commerce" ? "commerce" : "science"}`;
    return {
      ...base,
      short: shortName,
      chips: [`${what} · April 2027 exam`, "TMA solution PDFs", subs.length ? `${subs.length} subjects` : "All subjects"],
      title: `${what} TMA solutions: every subject, written to the NIOS marking scheme`,
      lead: `Subject-wise TMA solution PDFs by SS Coaching's teachers, written to the NIOS word limit and marking scheme, with TMA submission guidance. Open them any time in the SS Coaching app.`,
      includes: [
        ["Subject-wise TMA solution PDFs", subs.length ? `for ${subs.length} subjects` : ""],
        ["Answers as per the NIOS word limit", "and marking scheme"],
        ["TMA submission guidance", "included"],
        ["View any time", "in the SS Coaching app"],
      ],
      card: { perSubjectNote: false, summary: "TMA solution PDFs · access till the April 2027 exam · on the SS Coaching app", notes },
      forYou: [
        { title: "Your TMA is due", text: "You need to write and submit your TMA and want correct answers to work from." },
        { title: "First time with NIOS TMA", text: "You are not sure how to write TMA answers or how long they should be." },
        { title: "Want full internal marks", text: "TMA marks are added to your result, so a well written TMA is easy marks." },
        { title: "Studying on your own", text: "You prepare by yourself and only need help with the TMA." },
      ],
      notFit: has(pro) ? ["you want classes for every subject with TMA guidance in class (see ", { href: pro, text: cls === "10" ? "Yash Pro" : "Tarang Pro" }, ")."] : [],
      plans: null,
      steps: PDF_STEPS("Read the solution for each subject, then write the TMA in your own words and handwriting."),
      subjectOrder: [],
      faqs: [
        ...(subs.length ? [{ question: "Which subjects are included?", answer: `${join(subs)}.` }] : []),
        { question: "Do I still have to write the TMA myself?", answer: "Yes. NIOS wants the TMA in your own handwriting. Use the solutions to see what to write, then write it yourself and submit it the way your study centre asks." },
        { question: "How much do TMA marks count?", answer: "In NIOS, TMA marks count for 20% of the theory marks of each subject, so they are worth doing well." },
        COMMON_FAQ.admission(shortName),
        COMMON_FAQ.access,
        COMMON_FAQ.refund(false),
      ],
      finalCta: "Get your TMA done early, and keep your time for exam revision.",
    };
  }

  /* ── question bank ── */
  if (/question-bank/.test(slug)) {
    const subject = c.subject || "";
    const code = (String(c.title).match(/(\d{3})\s*$/) || [])[1] || "";
    const subUrl = list.find((x) => x.url?.startsWith(`${BASE}/class${cls}th/`) && x.subject === subject && !/question-bank|\/tma/.test(x.url) && !(x.bundledSubjects || []).length)?.url;
    const what = `NIOS Class ${cls} ${subject}${code ? ` (${code})` : ""}`;
    const shortName = `${short(subject)} Question Bank`;
    return {
      ...base,
      short: shortName,
      chips: [`NIOS Class ${cls} · April 2027 exam`, "Question bank PDF", subject + (code ? ` · ${code}` : "")],
      title: `${what} Question Bank: important questions with answers and past papers`,
      lead: `Chapter-wise important questions with answers for ${what}, with previous year questions to practise the real exam pattern. Answers are written to the NIOS word limit and marking scheme. Open it any time in the SS Coaching app.`,
      includes: [
        ["Chapter-wise important questions", "with answers"],
        ["Previous year questions", "to practise the exam pattern"],
        ["Answers as per the NIOS word limit", "and marking scheme"],
        ["Quick revision", "before the board exam"],
        ["View any time", "in the SS Coaching app"],
      ],
      card: { perSubjectNote: false, summary: `${subject} question bank PDF · access till the April 2027 exam · on the SS Coaching app`, notes },
      forYou: [
        { title: "Revising before the exam", text: "You have studied the chapters and want the questions that matter, with answers." },
        { title: "Want to know the exam pattern", text: "Past year questions show you what NIOS asks and how answers should look." },
        { title: `Failed ${subject} before`, text: "Practise the important questions chapter by chapter so the same paper does not stop you again." },
        { title: "Studying on your own", text: "You prepare by yourself and want a reliable set of questions to practise." },
      ],
      notFit: subUrl ? ["you need the chapters taught from the start (see the ", { href: subUrl, text: `${subject} course` }, " with video lectures)."] : [],
      plans: null,
      steps: PDF_STEPS("Go chapter by chapter: try each question, then check the answer."),
      subjectOrder: [],
      faqs: [
        { question: "Is this a full course?", answer: `No. It is a question bank: important questions with answers and past year questions.${subUrl ? ` For video lectures on every chapter, take the ${subject} course.` : ""}` },
        { question: "Are previous year questions included?", answer: "Yes. Past year questions are included so you can practise the real exam pattern." },
        COMMON_FAQ.admission(shortName),
        COMMON_FAQ.access,
        COMMON_FAQ.refund(false),
      ],
      finalCta: "Practise the questions that matter, with time left to revise.",
    };
  }

  /* ── single subject ── */
  const subject = c.subject || "";
  const title = noClass(nameOf(c.title)) || subject;
  const code = codeOf(subject);
  const stream = cls === "12" ? (COMMERCE_SUBJECTS.includes(subject) ? "commerce" : "science") : "";
  const batchUrl = cls === "10" ? `${BASE}/class10th/yash-batch` : `${BASE}/class12th/tarang-batch-${stream}`;
  const proUrl = batchUrl.replace(/-batch/, "-pro-batch");
  const batchName = cls === "10" ? "Yash Batch" : "Tarang Batch";
  const proName = cls === "10" ? "Yash Pro" : "Tarang Pro";
  const qbUrl = list.find((x) => x.url?.startsWith(`${BASE}/class${cls}th/nios-question-bank`) && x.subject === subject)?.url;
  const what = `NIOS Class ${cls} ${title}${code ? ` (${code})` : ""}`;
  const shortName = `${short(title)} ${classLabel}`;
  const n = data?.subjects?.[0]?.chapters?.length || 0;
  const plans = has(batchUrl) && has(proUrl) ? {
    title: `${title} alone, or all subjects`,
    columns: [
      { key: "self", name: short(title), sub: "this subject", cta: `Join ${short(title)}` },
      { key: "batch", name: batchName, url: batchUrl, sub: "all subjects, recorded", cta: `View ${batchName}` },
      { key: "pro", name: proName, url: proUrl, sub: "all subjects, live + recorded", badge: "Most chosen", cta: `View ${proName}` },
    ],
    rows: [
      ["Recorded lectures", `${short(title)} only`, "All subjects", "All subjects"],
      ["PDF study material", "Yes", "Yes", "Yes"],
      ["Question banks and past papers", "No", "Yes", "Yes"],
      ["Live classes", "No", "No", "Yes"],
      ["1:1 doubt support", "No", "No", "48 hrs a week"],
      ["Tests and progress dashboard", "No", "No", "Yes"],
    ],
  } : null;
  return {
    ...base,
    short: shortName,
    chips: [`NIOS Class ${cls} · April 2027 exam`, "Recorded classes", "Hinglish", n ? `${n} chapters` : title],
    title: `${what}: the full syllabus in recorded Hinglish lectures`,
    lead: `Recorded lectures for every chapter of ${what} by SS Coaching's teachers, with PDF study material in the SS Coaching app, until your April 2027 exam. Take only the subject you need.`,
    includes: [
      ["Recorded lectures", n ? `for all ${n} chapters` : "for the full syllabus"],
      ["Hinglish teaching", ", easy to follow"],
      ["Unlimited replays", "until your exam"],
      ["PDF study material", "in the SS Coaching app"],
      ["No fixed class timings", ", study at your own pace"],
    ],
    card: { perSubjectNote: false, summary: `${title} · access till the April 2027 exam · watch on the SS Coaching app`, notes },
    forYou: [
      { title: `You only need ${title}`, text: "You are taking this subject in NIOS and want lectures for it alone, not a full batch." },
      { title: `Failed ${title} before`, text: "Go through every chapter again from the start before the April 2027 exam." },
      { title: "Studying the rest on your own", text: "You are fine in your other subjects and want help with this one." },
      { title: "Working or busy at home", text: "There are no fixed class timings. Watch the lectures whenever you have time." },
    ],
    notFit: [
      "you want all your subjects together (see ",
      { link: "batch", text: batchName },
      ", {price:batch}) or live classes with doubt support (see ",
      { link: "pro", text: proName },
      ", {price:pro}).",
    ],
    plans,
    steps: RECORDED_STEPS("Read the PDF notes for each chapter after the lecture."),
    subjectOrder: [subject],
    demoTitle: "Watch a free class",
    faqs: [
      { question: "Does it cover the full syllabus?", answer: `Yes. It has recorded lectures for every chapter of ${what}. The syllabus section above lists each chapter and its lectures.` },
      { question: "Are there live classes?", answer: `No. This course is recorded lectures only. For live classes and 1:1 doubt support in all subjects, take ${proName}.` },
      { question: "Can I take all my subjects together?", answer: `Yes. ${batchName} has recorded lectures for all subjects, and ${proName} adds live classes and doubt support.` },
      ...(qbUrl ? [{ question: "Is the question bank included?", answer: `No. The ${title} question bank is sold separately. ${batchName} and ${proName} include question banks.` }] : []),
      COMMON_FAQ.admission("This course"),
      COMMON_FAQ.access,
      COMMON_FAQ.refund(hasDemo),
    ],
    finalCta: `Start today, and finish ${title} with time left to revise.`,
  };
}
