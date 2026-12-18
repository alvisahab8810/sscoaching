// Content for the NIOS complete-package online admission feature.
// Kept in one place so the public pages and the admin desk show the same numbers.

export const PACKAGES = {
  "12": { label: "Class 12th", price: 12600, tagline: "The complete NIOS package", level: "Senior Secondary" },
  "10": { label: "Class 10th", price: 11600, tagline: "Complete package", level: "Secondary" },
};

export const INCLUSIONS = [
  { key: "admission", title: "Admission & Examination fee", text: "" },
  { key: "tma", title: "TMA support", text: "" },
  { key: "practical", title: "Practical support", text: "" },
  { key: "live", title: "Live classes", text: "" },
  { key: "recorded", title: "Recorded classes", text: "" },
  { key: "pdf", title: "Study material in PDF", text: "" },
  { key: "questions", title: "Important question banks", text: "" },
  { key: "papers", title: "Previous question papers", text: "" },
  { key: "doubts", title: "Doubt clearing sessions", text: "" },
];

export const JOURNEY = [
  ["Send your basic details", "Log in with your mobile number and tell us your name and your parents' names"],
  ["Our team calls you and fills your form", "Then we tell you which documents to upload"],
  ["Upload documents, we verify them", "Every document is checked before anything goes to NIOS"],
  ["Pay once the payment link opens", "Your Pro batch course unlocks as soon as you pay"],
  // Old steps, replaced by the step-wise flow above:
  // ["Fill one form and upload documents", "Choose your stream and block, pick subjects, add Aadhaar and marksheets"],
  // ["Consultant verifies everything", "Every detail and document is checked before anything goes to NIOS"],
  // ["Pay once the payment link opens", "The link appears in your profile only after verification"],
  // Hidden on request; uncomment to show again.
  // ["We fill and submit your NIOS form", "At the nearest NIOS study centre that can take your admission"],
  ["Enrollment number in your profile", "As soon as NIOS confirms your admission"],
  ["We submit your exam fee", "And stay with you until your exam"],
];

export const rupee = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
