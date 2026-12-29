// Domain configuration for the SS Coaching NIOS Complete Package (online admission).
// Ported unchanged from the approved prototype; shared by the API and the pages.
// Everything a non-developer may need to change lives here or in the admin Settings screen.

const PACKAGES = {
  '10': {
    id: '10', label: 'Class 10th', course: 'Secondary', price: 11600,
    tagline: 'Complete package',
  },
  '12': {
    id: '12', label: 'Class 12th', course: 'Senior Secondary', price: 12600,
    tagline: 'The complete NIOS package',
  },
};

const INCLUSIONS = [
  { key: 'admission', title: 'Admission & Examination fee', text: '' },
  { key: 'tma', title: 'TMA support', text: '' },
  { key: 'practical', title: 'Practical support', text: '' },
  { key: 'live', title: 'Live classes', text: '' },
  { key: 'recorded', title: 'Recorded classes', text: '' },
  { key: 'pdf', title: 'Study material in PDF', text: '' },
  { key: 'questions', title: 'Important question banks', text: '' },
  { key: 'papers', title: 'Previous question papers', text: '' },
  { key: 'doubts', title: 'Doubt clearing sessions', text: '' },
];

// Stream / block definitions, taken from SS Coaching's six physical enquiry slips
// (10th & 12th: Stream 1 Block 1, Stream 1 Block 2, Stream 2) and NIOS rules.
const STREAMS = {
  '1-1': {
    stream: '1', block: '1', label: 'Stream 1, Block 1',
    who: 'First-time admission (fresh learner)',
    window: 'Admission window: 16 March – 15 September',
    exam: 'March – April session',
    timeline: [
      ['TMA submission', 'December'],
      ['Practical file submission', 'February'],
      ['Practical exams', 'Mid March'],
      ['Theory exams', 'March – April'],
      ['Result', 'Last week of May'],
    ],
    tma: true, maxToc: 2,
  },
  '1-2': {
    stream: '1', block: '2', label: 'Stream 1, Block 2',
    who: 'First-time admission (fresh learner)',
    window: 'Admission window: 16 September – 15 March',
    exam: 'October – November session',
    timeline: [
      ['TMA submission', 'July'],
      ['Practical file submission', 'August'],
      ['Practical exams', 'Mid September'],
      ['Theory exams', 'October'],
      ['Result', 'Last week of December'],
    ],
    tma: true, maxToc: 2,
  },
  '2': {
    stream: '2', block: null, label: 'Stream 2',
    // who: 'Failed / compartment in 10th or 12th from a recognised board (appear directly in the exam, up to 4 subjects)',
    who: 'Failed / compartment in 10th or 12th from a recognised board (appear directly in the exam, up to 7 subjects)',
    window: 'Admission for the October – November exam',
    exam: 'October – November session',
    timeline: [
      ['Practical file submission', 'August'],
      ['Practical exams', 'Mid September'],
      ['Theory exams', 'October – November'],
      ['Result', 'Last week of December'],
    ],
    // tma: false, maxToc: 4, maxSubjects: 4,
    tma: false, maxToc: 2, maxSubjects: 7,
  },
  // Stream 3 / 4: On Demand Examination (ODES), no block
  '3': {
    stream: '3', block: null, label: 'Stream 3',
    who: 'On Demand Examination (ODES), Secondary (10th)',
    window: 'Admission open in all months except April, May, October and November',
    exam: 'On Demand Exam (ODES)',
    timeline: [],
    tma: false, maxToc: 2,
  },
  '4': {
    stream: '4', block: null, label: 'Stream 4',
    who: 'On Demand Examination (ODES), Senior Secondary (12th)',
    window: 'Admission open in all months except April, May, October and November',
    exam: 'On Demand Exam (ODES)',
    timeline: [],
    tma: false, maxToc: 2,
  },
};

// NIOS subject lists (source: NIOS Regional Centre Prayagraj — Secondary & Sr. Secondary pages).
const SUBJECTS = {
  '10': [
    // group A = languages
    ...[[201, 'Hindi'], [202, 'English'], [203, 'Bengali'], [204, 'Marathi'], [205, 'Telugu'], [206, 'Urdu'],
      [207, 'Gujarati'], [208, 'Kannada'], [209, 'Sanskrit'], [210, 'Punjabi'], [228, 'Assamese'], [231, 'Nepali'],
      [232, 'Malayalam'], [233, 'Odia'], [235, 'Arabic'], [236, 'Persian'], [237, 'Tamil'], [238, 'Sindhi']]
      .map(([code, name]) => ({ code, name, group: 'A', practical: false })),
    ...[[211, 'Mathematics', 1], [212, 'Science and Technology', 1], [213, 'Social Science', 0], [214, 'Economics', 0],
      [215, 'Business Studies', 0], [216, 'Home Science', 1], [222, 'Psychology', 0], [223, 'Indian Culture & Heritage', 0],
      [224, 'Accountancy', 0], [225, 'Painting', 1], [229, 'Data Entry Operations', 1], [242, 'Hindustani Music', 1],
      [243, 'Carnatic Sangeet', 1], [245, 'Veda Adhyayan (Sanskrit medium)', 0], [246, 'Sanskrit Vyakaran (Sanskrit medium)', 0],
      [247, 'Bharatiya Darshan (Sanskrit medium)', 0], [248, 'Sanskrit Sahitya (Sanskrit medium)', 0]]
      .map(([code, name, p]) => ({ code, name, group: 'B', practical: !!p })),
  ],
  '12': [
    ...[[301, 'Hindi'], [302, 'English'], [303, 'Bengali'], [304, 'Tamil'], [305, 'Odia'], [306, 'Urdu'], [307, 'Gujarati'],
      [309, 'Sanskrit'], [310, 'Punjabi'], [341, 'Arabic'], [342, 'Persian'], [343, 'Malayalam']]
      .map(([code, name]) => ({ code, name, group: 'A', practical: false })),
    ...[[311, 'Mathematics', 'B', 0], [321, 'Home Science', 'B', 1], [328, 'Psychology', 'B', 0], [316, 'Geography', 'B', 1],
      [318, 'Economics', 'B', 0], [319, 'Business Studies', 'B', 0], [332, 'Painting', 'B', 1], [336, 'Data Entry Operations', 'B', 1],
      [345, 'Veda Adhyayan (Sanskrit medium)', 'B', 0], [346, 'Sanskrit Vyakaran (Sanskrit medium)', 'B', 0],
      [347, 'Bharatiya Darshan (Sanskrit medium)', 'B', 0], [348, 'Sanskrit Sahitya (Sanskrit medium)', 'B', 0],
      [312, 'Physics', 'C', 1], [315, 'History', 'C', 0], [333, 'Environmental Science', 'C', 1], [339, 'Library & Information Science', 'C', 1],
      [313, 'Chemistry', 'D', 1], [317, 'Political Science', 'D', 0], [335, 'Mass Communication', 'D', 1], [374, 'Military Studies', 'D', 0],
      [314, 'Biology', 'E', 1], [320, 'Accountancy', 'E', 0], [338, 'Introduction to Law', 'E', 0], [375, 'Military History', 'E', 0],
      [330, 'Computer Science', 'F', 1], [331, 'Sociology', 'F', 0], [337, 'Tourism', 'F', 0], [373, 'Physical Education & Yog', 'F', 1]]
      .map(([code, name, group, p]) => ({ code, name, group, practical: !!p })),
  ],
};
const SCIENCE_CODES = [212, 312, 313, 314];

// Documents, per SS Coaching's enquiry slips. `when` decides if the slot is shown.
const DOCUMENTS = [
  { type: 'photo', section: 'Basic', label: 'Passport-size photograph', hint: 'Recent colour photo, light background (JPG/PNG). SS slips ask for 4 prints with name & date at the centre.', required: () => true, accept: 'image' },
  { type: 'signature', section: 'Basic', label: "Student's signature", hint: 'Sign on white paper with a black/blue pen and photograph it', required: () => true, accept: 'image' },
  { type: 'aadhaar', label: 'Aadhaar card (front & back)', hint: 'Clear scan or photo; PDF allowed', required: () => true, accept: 'any' },
  { type: 'class8_or_birth', label: '10th pass marksheet & certificate', hint: '', required: (a) => a.class === '10' && ['1', '3', '4'].includes(a.stream), show: (a) => a.class === '10' && ['1', '3', '4'].includes(a.stream), accept: 'any' },
  { type: 'class10_marksheet', label: '10th pass marksheet & certificate', hint: 'Required for Class 12th', required: (a) => a.class === '12', show: (a) => a.class === '12', accept: 'any' },
  { type: 'failed_admit_card', label: 'Admit card of the failed exam', hint: `Admit card of the Class ${'{class}'} exam you appeared in`, required: (a) => a.stream === '2', show: (a) => a.stream === '2' || a.toc_wanted, accept: 'any' },
  { type: 'failed_marksheet', label: 'Failed marksheet (TOC)', hint: 'Submit the ORIGINAL failed marksheet if TOC is required. Upload a scan or DigiLocker copy now', required: (a) => a.stream === '2' || !!a.toc_wanted, show: (a) => a.stream === '2' || a.toc_wanted, accept: 'any' },
  { type: 'category_cert', label: 'Caste / category certificate', hint: 'Only if you selected SC or ST', required: () => false, show: (a) => ['SC', 'ST'].includes(a.category), accept: 'any' },
  { type: 'disability_cert', label: 'Disability certificate', hint: 'From a government hospital, only if applicable', required: () => false, show: (a) => a.disability === 'yes', accept: 'any' },
];

// Photo, signature and Aadhaar are uploaded directly; everything else can be a DigiLocker copy.
const NO_DIGILOCKER = ['photo', 'signature', 'aadhaar'];

function docSlots(app) {
  const ctx = { class: app.class, stream: app.stream, toc_wanted: !!(app.form && app.form.toc_wanted),
    category: app.form && app.form.category, disability: app.form && app.form.disability };
  return DOCUMENTS.filter(d => !d.show || d.show(ctx)).map(d => ({
    type: d.type, label: d.label, hint: d.hint.replace('{class}', app.class + 'th'), required: d.required(ctx), accept: d.accept,
    digilocker: !NO_DIGILOCKER.includes(d.type),
  }));
}

// ---------- step-wise flow (flow: 'v2') ----------
// 1. The student sends basic details (status lead). 2. The team calls, fills the
// form and picks the documents to ask for (docs_requested). 3. The student
// uploads them and the team verifies each one (submitted / changes_requested).
// 4. Payment opens (verified), the Pro course unlocks on payment.

// Class 12 students choose Science or Commerce; it decides the Pro batch they get.
const TRACKS = { science: 'Science', commerce: 'Commerce' };

// Documents the team can ask for. Any other document can be added by name.
const DOC_CATALOG = [
  { type: 'photo', section: 'Basic', label: 'Passport-size photograph', hint: 'Recent colour photo with a light background', accept: 'image' },
  { type: 'signature', section: 'Basic', label: "Student's signature", hint: 'Sign on white paper with a black or blue pen and take a photo', accept: 'image' },
  { type: 'aadhaar', section: 'Basic', label: 'Aadhaar card (front and back)', hint: 'Clear photo or scan; PDF allowed', accept: 'any' },
  // Asked for when the correspondence address is not the same as the permanent address
  { type: 'corr_address_proof', section: 'Basic', label: 'Correspondence address proof', hint: 'For the correspondence address, e.g. electricity bill, rent agreement or bank passbook', accept: 'any' },
  // section: heading the item sits under in the staff checklist
  { type: 'class10_marksheet', section: '10th', label: '10th marksheet original (without lamination)', hint: '', accept: 'any' },
  { type: 'class10_marksheet_digi', section: '10th', label: '10th marksheet (DigiLocker copy)', hint: 'PDF downloaded from DigiLocker', accept: 'any' },
  { type: 'class10_certificate', section: '10th', label: '10th passing certificate', hint: '', accept: 'any' },
  { type: 'class10_admit_card', section: '10th', label: '10th admit card', hint: '', accept: 'any' },
  { type: 'class12_marksheet', section: '12th', label: '12th marksheet original (without lamination)', hint: '', accept: 'any' },
  { type: 'class12_marksheet_digi', section: '12th', label: '12th marksheet (DigiLocker copy)', hint: 'PDF downloaded from DigiLocker', accept: 'any' },
  { type: 'class12_certificate', section: '12th', label: '12th passing certificate', hint: '', accept: 'any' },
  { type: 'class12_admit_card', section: '12th', label: '12th admit card', hint: '', accept: 'any' },
  { type: 'class8_or_birth', section: 'Before 10th', label: 'Class 8th / 9th marksheet or birth certificate', hint: '', accept: 'any' },
  // {class} becomes 10th or 12th, by the file's class
  // TOC: one item. The student uploads a scan / DigiLocker copy, or chooses to give the original at the centre
  { type: 'failed_marksheet', section: 'Failed exam / TOC', label: 'Failed marksheet ({class})', hint: 'Scan or DigiLocker copy. With TOC the student may instead give the original at the study centre within 7 days of the payment (else a late fine of Rs 1070)', accept: 'any' },
  // TOC: the original is given at the study centre, not uploaded (no upload slot)
  // Old files only (no longer offered in the documents list)
  { type: 'failed_marksheet_original', legacy: true, label: 'Original failed marksheet ({class}), at the study centre', hint: 'For TOC. Not uploaded: give the original at the centre within 7 days of payment, or a late fine of Rs 1070 applies', accept: 'any', physical: true },
  { type: 'failed_admit_card', section: 'Failed exam / TOC', label: 'Admit card of the failed exam ({class})', hint: '', accept: 'any' },
  { type: 'category_cert', section: 'Other', label: 'Caste / category certificate', hint: 'Only for SC or ST', accept: 'any' },
  { type: 'disability_cert', section: 'Other', label: 'Disability certificate', hint: 'From a government hospital', accept: 'any' },
];

/** A catalog entry with {class} filled in for the file's class. */
const catalogDoc = (c, cls) => ({ ...c, label: c.label.replace('{class}', cls + 'th'), hint: c.hint.replace('{class}', cls + 'th') });

/** Slots of the documents the team asked for (v2 files). */
function requestedSlots(app) {
  // "Original at the centre" is offered only when TOC is on (or Stream 2)
  const tocOn = app.stream === '2' || !!app.form?.toc_wanted;
  const original = tocOn && app.form?.toc_marksheet === 'original';
  return (app.requested_docs || []).filter((d) => d && d.type && !d.physical).map((d) => ({
    type: d.type, label: d.label || d.type, hint: d.hint || '', required: true,
    accept: d.accept === 'image' ? 'image' : 'any', digilocker: !NO_DIGILOCKER.includes(d.type),
    // TOC marksheet: the student may give the original at the centre instead of uploading
    ...(d.type === 'failed_marksheet' && tocOn ? { toc_choice: true, original, required: !original } : {}),
  }));
}

/** Document slots of any file: the requested list for v2 files, the old rules otherwise. */
const appSlots = (app) => (app.flow === 'v2' ? requestedSlots(app) : docSlots(app));

// TOC: the original failed marksheet must reach the study centre within
// TOC_DAYS of the payment, otherwise the team asks for a late fine.
const TOC_FINE = 1070;
const TOC_DAYS = 7;
function tocOriginal(app) {
  const req = app.requested_docs || [];
  const viaChoice = (app.stream === '2' || !!app.form?.toc_wanted) && app.form?.toc_marksheet === 'original' && req.some((d) => d && d.type === 'failed_marksheet');
  if (!viaChoice && !req.some((d) => d && d.type === 'failed_marksheet_original')) return null;
  const f = app.form || {};
  const due = app.paid_at ? new Date(new Date(app.paid_at).getTime() + TOC_DAYS * 86400e3) : null;
  const received_at = f.toc_original_received_at || null;
  return {
    due, received_at, received_by: f.toc_original_received_by || null,
    late: !received_at && !!due && Date.now() > due.getTime(),
    fine: f.toc_fine || null, fine_amount: TOC_FINE, days: TOC_DAYS,
  };
}

/** Name of the Pro batch the student gets after payment. */
function proCourseLabel(app) {
  if (app.class === '10') return 'Yash Pro Batch (Class 10th)';
  return `Tarang Pro Batch${TRACKS[app.track] ? ` (${TRACKS[app.track]})` : ''} (Class 12th)`;
}

// Admission status machine. Payment is unlocked ONLY in `verified`.
const STATUSES = [
  { key: 'draft', label: 'Draft', student: 'Send your basic details to start' },
  { key: 'lead', label: 'New enquiry', student: 'We received your details. Our team will call you soon' },
  { key: 'docs_requested', label: 'Documents requested', student: 'Upload the documents our team asked for' },
  { key: 'submitted', label: 'Under verification', student: 'Our consultant is checking your details and documents' },
  { key: 'changes_requested', label: 'Changes requested', student: 'Please fix the items marked below and resubmit' },
  { key: 'verified', label: 'Verified, payment due', student: 'Documents verified. Your payment link is now active' },
  { key: 'paid', label: 'Paid, form filling', student: 'Payment received. Your consultant is preparing your NIOS form' },
  { key: 'form_in_progress', label: 'NIOS form in progress', student: 'Your consultant is filling your NIOS admission form' },
  { key: 'submitted_to_nios', label: 'Submitted to NIOS', student: 'Form submitted to NIOS. Waiting for your enrollment number' },
  { key: 'enrolled', label: 'Enrolled', student: 'You are enrolled with NIOS. Your admission is complete' },
  { key: 'exam_fee_paid', label: 'Exam fee submitted', student: 'Exam fee submitted. Keep preparing — we are with you till your exam' },
  { key: 'cancelled', label: 'Cancelled', student: 'This application was cancelled' },
];

const TRANSITIONS = {
  draft: ['submitted', 'lead', 'cancelled'],
  lead: ['docs_requested', 'cancelled'],
  docs_requested: ['submitted', 'cancelled'],
  submitted: ['verified', 'changes_requested', 'docs_requested', 'cancelled'],
  changes_requested: ['submitted', 'docs_requested', 'cancelled'],
  verified: ['paid', 'changes_requested', 'docs_requested', 'cancelled'],
  // After payment the enrollment number can be saved straight away; the NIOS
  // centre / checklist steps stay available for the team.
  paid: ['form_in_progress', 'enrolled'],
  form_in_progress: ['submitted_to_nios', 'paid', 'enrolled'],
  submitted_to_nios: ['enrolled', 'form_in_progress'],
  enrolled: ['exam_fee_paid'],
  exam_fee_paid: [],
  cancelled: [],
};

function currentBlock(date = new Date()) {
  // NIOS Stream 1: Block 1 = 16 Mar – 15 Sep, Block 2 = 16 Sep – 15 Mar
  const m = date.getMonth() + 1, d = date.getDate();
  const md = m * 100 + d;
  return (md >= 316 && md <= 915) ? '1' : '2';
}

// What the consultant ticks off while filling the NIOS SDMIS form. "Mark form
// submitted to NIOS" stays locked until every item is done.
const CHECKLIST = [
  { key: 'eligibility', label: 'Eligibility, stream & block re-checked against NIOS rules' },
  { key: 'registered', label: 'Registered on SDMIS with the student’s mobile (OTP taken from student)' },
  { key: 'personal', label: 'Personal details entered exactly as on Aadhaar' },
  { key: 'address_centre', label: 'Address entered and allotted study centre (AI code) selected' },
  { key: 'subjects', label: 'Subjects, medium and TOC details entered' },
  { key: 'uploads', label: 'Photo, signature and documents uploaded on SDMIS' },
  { key: 'preview', label: 'Preview cross-checked field by field with the student file' },
  { key: 'fee', label: 'NIOS admission fee paid (included in package)' },
];

const STATUS_BY_KEY = Object.fromEntries(STATUSES.map(s => [s.key, s]));
// const streamInfo = (a) => STREAMS[a.stream === '2' ? '2' : `1-${a.block}`] || null;
const streamInfo = (a) => STREAMS[['2', '3', '4'].includes(a.stream) ? a.stream : `1-${a.block}`] || null;
const EDITABLE = ['draft', 'changes_requested'];

export { TRACKS, DOC_CATALOG, catalogDoc, requestedSlots, appSlots, proCourseLabel, TOC_FINE, TOC_DAYS, tocOriginal };
export { CHECKLIST, STATUS_BY_KEY, streamInfo, EDITABLE, PACKAGES, INCLUSIONS, STREAMS, SUBJECTS, SCIENCE_CODES, DOCUMENTS, docSlots, STATUSES, TRANSITIONS, currentBlock };
