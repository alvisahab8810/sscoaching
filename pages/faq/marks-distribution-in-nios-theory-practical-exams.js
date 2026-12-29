import Footer from "@/components/footer/Footer";
import BranchContactCanvas from "@/components/header/BranchContactCanvas";
import Header from "@/components/header/Header";
import Offcanvas from "@/components/header/Offcanvas";
import Head from "next/head";

export default function NIOSMarksDistribution() {
  return (
    <>
      <Head>
        <title>
          Distribution of Marks in Theory and Practicals of NIOS Exams | Exam
          Pattern
        </title>
        <meta
          name="description"
          content="Distribution of Marks in Theory and Practicals of NIOS Exams for 10th & 12th. Complete NIOS exam pattern and marks distribution details."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />

        {/* old: FAQ schema with 30 questions that are not shown on this page (hidden FAQ schema is treated as spam)
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{
    __html: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Is NIOS valid for government jobs?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes, NIOS certificates are recognized by the Government of India and are valid for government jobs, higher education, and competitive exams."
          }
        },
        {
          "@type": "Question",
          "name": "Is the NIOS certificate valid for higher education and college admission in India?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes, the NIOS board is recognized by the Government of India. Students who complete their education through NIOS can apply for higher education courses, college admissions, competitive exams, and government or private sector jobs. Many universities and colleges accept NIOS certificates for admission."
          }
        },
        {
          "@type": "Question",
          "name": "Is NIOS easier than regular school?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "NIOS provides flexible learning and multiple exam opportunities, which makes it easier for many students to complete their education at their own pace."
          }
        },
        {
          "@type": "Question",
          "name": "Can I prepare for competitive exams like JEE, NEET, or CLAT along with NIOS?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes, NIOS allows students to manage their time effectively, making it easier to prepare for competitive exams like JEE, NEET, CLAT, and more alongside their board studies."
          }
        },
        {
          "@type": "Question",
          "name": "Who can apply for NIOS admission in Lucknow?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Students who want to complete their 10th or 12th education, including school dropouts, working students, students who failed board exams, and learners looking for a flexible education system can apply for NIOS admission in Lucknow."
          }
        },
        {
          "@type": "Question",
          "name": "How long does NIOS admission take?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The admission process is usually completed within a few days once all documents are submitted and the online form is approved."
          }
        },
        {
          "@type": "Question",
          "name": "How can I apply for NIOS admission in Lucknow?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "You can apply by visiting SS Coaching or contacting their team. They guide you through registration, document submission, and subject selection to make the process simple and smooth."
          }
        },
        {
          "@type": "Question",
          "name": "What is the process for NIOS admission in Lucknow?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The NIOS admission process in Lucknow includes course selection, online registration, document submission, and coaching support for exam preparation."
          }
        },
        {
          "@type": "Question",
          "name": "Can failed students complete 10th or 12th through NIOS coaching in Lucknow?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes, students who failed in board exams can join NIOS coaching for failed students in Lucknow and complete their secondary or senior secondary education."
          }
        },
        {
          "@type": "Question",
          "name": "Where can I find a trusted NIOS center in Lucknow?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "SS Coaching provides complete support for students who want to complete their Class 10th or 12th through NIOS. With expert guidance and a supportive environment, students can easily continue their education. They have branches in Hazratganj, Indira Nagar, and Alambagh."
          }
        },
        {
          "@type": "Question",
          "name": "Is SS Coaching the NIOS head office in Lucknow?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "SS Coaching is not the official NIOS office. However, they provide complete admission guidance and coaching support for NIOS students in Lucknow."
          }
        },
        {
          "@type": "Question",
          "name": "Which areas in Lucknow does SS Coaching cover?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "SS Coaching has branches in Hazratganj, Indira Nagar, and Alambagh, making it easy for students across Lucknow to access their NIOS coaching and admission services."
          }
        },
        {
          "@type": "Question",
          "name": "Which is the best NIOS coaching in Hazratganj Lucknow for 10th and 12th students?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "SS Coaching is considered one of the most trusted institutes for NIOS coaching in Hazratganj Lucknow for 10th and 12th students. The institute provides experienced teachers, structured study material, and proper exam preparation guidance, helping students perform confidently in NIOS board examinations."
          }
        },
        {
          "@type": "Question",
          "name": "Which is the best NIOS coaching in Indra Nagar Lucknow for 10th and 12th students?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "SS Coaching is widely known as one of the best institutes for NIOS coaching in Indra Nagar Lucknow, providing expert faculty, structured classes, and complete exam preparation support for 10th and 12th students."
          }
        },
        {
          "@type": "Question",
          "name": "Which is the best NIOS coaching in Alambagh Lucknow for 10th and 12th students?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "SS Coaching is considered one of the best options for NIOS coaching in Alambagh Lucknow for 10th and 12th students, offering expert faculty and complete exam preparation guidance."
          }
        },
        {
          "@type": "Question",
          "name": "Which is the best NIOS institute in Lucknow for admission and coaching?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Students looking for the best NIOS institute in Lucknow for admission and coaching often choose SS Coaching because of its experienced teachers, supportive environment, and proven academic results."
          }
        },
        {
          "@type": "Question",
          "name": "Is there a NIOS study center in Alambagh Lucknow for board exam preparation?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes, SS Coaching operates as a trusted NIOS study center in Alambagh Lucknow for 10th and 12th exam preparation with experienced teachers and structured classes."
          }
        },
        {
          "@type": "Question",
          "name": "Why should students choose a NIOS coaching center in Lucknow?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Joining a NIOS coaching center in Lucknow helps students receive professional academic guidance and structured preparation. Coaching institutes provide regular classes, doubt-clearing sessions, and exam practice that help students understand the syllabus more effectively and improve their chances of passing the NIOS exams successfully."
          }
        },
        {
          "@type": "Question",
          "name": "What subjects are available in NIOS coaching for 10th and 12th in Lucknow?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Students joining NIOS coaching for 10th and 12th in Lucknow can choose from a variety of subjects including English, Hindi, Mathematics, Science, Social Science, Business Studies, Economics, and other optional subjects depending on their course and career goals."
          }
        },
        {
          "@type": "Question",
          "name": "How long does it take to complete NIOS 10th or 12th in Lucknow?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The duration depends on the student's learning pace and examination schedule. NIOS offers flexible learning options, and many students complete their 10th or 12th within the same academic year depending on their preparation and exam availability."
          }
        },
        {
          "@type": "Question",
          "name": "What is the fee for NIOS coaching and admission in Lucknow?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The fee for NIOS coaching and admission in Lucknow depends on the course, number of subjects, and exam stream selected by the student. Please contact SS Coaching directly for the latest fee details."
          }
        },
        {
          "@type": "Question",
          "name": "Is NIOS coaching available for 10th class students in Lucknow?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes, SS Coaching provides NIOS coaching for 10th class students in Lucknow, including subject-wise teaching, study materials, and exam preparation strategies."
          }
        },
        {
          "@type": "Question",
          "name": "Where can I find NIOS coaching for 12th in Indra Nagar Lucknow?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Students can join SS Coaching for NIOS coaching for 12th in Indra Nagar Lucknow, where experienced teachers guide them through the NIOS syllabus and examination pattern."
          }
        },
        {
          "@type": "Question",
          "name": "Can I take coaching with NIOS admission?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes, many institutes provide NIOS coaching and admission support in Lucknow to help students prepare better for their exams while completing the admission process simultaneously."
          }
        },
        {
          "@type": "Question",
          "name": "Is coaching necessary for NIOS students?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "While NIOS is a flexible system, proper coaching helps students understand the syllabus better, stay consistent, and perform well in exams with confidence."
          }
        },
        {
          "@type": "Question",
          "name": "How can I take NIOS admission in Hazratganj Lucknow for 10th or 12th?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Students who want NIOS admission in Hazratganj Lucknow for 10th or 12th can visit SS Coaching for complete guidance. The institute helps students with the entire admission process including subject selection, document verification, online registration, and exam preparation."
          }
        },
        {
          "@type": "Question",
          "name": "How can I take NIOS admission in Indra Nagar Lucknow with coaching support?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Students can easily complete NIOS admission in Indra Nagar Lucknow with coaching guidance by visiting SS Coaching, where experts help with registration, subject selection, and document verification."
          }
        },
        {
          "@type": "Question",
          "name": "How can I get NIOS admission in Alambagh Lucknow with coaching support?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Students can take NIOS admission in Alambagh Lucknow with coaching support by visiting SS Coaching, where teachers guide them through the registration process, subject selection, and exam preparation."
          }
        },
        {
          "@type": "Question",
          "name": "Who should join NIOS coaching in Lucknow?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Students who could not complete their studies through regular schooling should join NIOS coaching in Lucknow. This includes students who failed in board exams, school dropouts, working students, or learners looking for a flexible education system that allows them to complete education at their own pace."
          }
        },
        {
          "@type": "Question",
          "name": "Is NIOS coaching available for both 10th and 12th classes in Lucknow?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes, SS Coaching provides NIOS coaching for both 10th and 12th classes in Lucknow with subject-wise teaching and exam preparation support."
          }
        }
      ]
    })
  }}
/> */}
      </Head>

      <section className="home-page-area syllabus-nios1">
        <Header />
        <Offcanvas />
        <BranchContactCanvas />

        <div className="syllabus-nios">
          <div className="container">
            <h1 className="nios-125h-senior-hero-title">
              Distribution of Marks in Theory and Practicals of NIOS Exams |
              Exam Pattern
            </h1>

            <p>
              The National Institute of Open Schooling (NIOS) continues to
              uphold its standardized exam pattern introduced in 2025. Each
              subject in both the 10th and 12th classes carries a total of 100
              marks, encompassing theory, internal assessments, and practical
              evaluations. Students are allotted a 3-hour timeframe to complete
              the entire paper.
            </p>

            <h4>Also Check:</h4>

            <ul className="chapter-list">
              <li>
                <a
                  href="/nios-datesheet"
                  className="nios-125h-senior-highlight"
                >
                  Check NIOS Dates Now{" "}
                </a>
              </li>
              <li>
                <a
                  href="/nios-hall-ticket-for-class-10th-12th"
                  className="nios-125h-senior-highlight"
                >
                  {" "}
                  Check Hall Ticket Tips{" "}
                </a>
              </li>
            </ul>

            <div className="spacer-area">
              <p>
                Under the updated NIOS test structure, there remain seven
                subjects, with 5 being mandatory and 2 being elective. This
                structure ensures a comprehensive assessment of students'
                knowledge and skills across various domains.
              </p>

              <p>
                For guidance and coaching tailored to NIOS exams and admissions,
                students can rely on "SS Coaching," a renowned coaching
                institute specializing in NIOS admissions and coaching. Their
                expertise and personalized approach help students navigate the
                complexities of NIOS examinations with confidence.
              </p>

              <p>
                Below is the distribution of marks in various subjects for
                secondary (10th) and senior secondary (12th) in Group A and
                Group B. Most subjects carry a full 100 marks, while others are
                divided into separate theory and practical marks. Subjects are
                given different ratios of practical and theory marks so that
                students can obtain an overall command of that particular
                subject, which can only be achieved by a proper distribution of
                exam marks for theory and practical components.
              </p>
            </div>

            {/* ================= SECONDARY LEVEL ================= */}

            <h2 className="nios-125h-senior-hero-title">SECONDARY LEVEL (X)</h2>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Theory /Practical</th>
                    <th>Number of Papers</th>
                    <th>Maximum Marks</th>
                    <th>Duration (Hours)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td colSpan="4">
                      <strong>Group (A)</strong>
                    </td>
                  </tr>

                  <tr>
                    <td>(201) Hindi - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(202) English - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(206) Urdu - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(209) Sanskrit - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(203) Bengali - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(204) Marathi - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(205) Telugu - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(207) Gujarati - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(208) Kannada - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(210) Punjabi - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(228) Assamese - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(231) Nepali - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(232) Malayalam - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(233) Oriya - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(235) Arabic - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(236) Persian - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(237) Tamil - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>

                  <tr>
                    <td colSpan="4">
                      <strong>Group (B)</strong>
                    </td>
                  </tr>

                  <tr>
                    <td>(211) Mathematics* - Theory</td>
                    <td>1</td>
                    <td>85</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(211) Mathematics* - Practical</td>
                    <td>1</td>
                    <td>15</td>
                    <td>2½</td>
                  </tr>

                  <tr>
                    <td>(212) Science and Technology* - Theory</td>
                    <td>1</td>
                    <td>85</td>
                    <td>2½</td>
                  </tr>
                  <tr>
                    <td>(212) Science and Technology* - Practical</td>
                    <td>1</td>
                    <td>15</td>
                    <td>3</td>
                  </tr>

                  <tr>
                    <td>(213) Social Science - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(214) Economics - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(215) Business Studies - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>

                  <tr>
                    <td>(216) Home Science* - Theory</td>
                    <td>1</td>
                    <td>85</td>
                    <td>2½</td>
                  </tr>
                  <tr>
                    <td>(216) Home Science* - Practical</td>
                    <td>1</td>
                    <td>15</td>
                    <td>3</td>
                  </tr>

                  <tr>
                    <td>(222) Psychology - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(223) Indian Culture and Heritage - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>

                  <tr>
                    <td>(225) Painting* - Theory</td>
                    <td>1</td>
                    <td>30</td>
                    <td>1½</td>
                  </tr>
                  <tr>
                    <td>(225) Painting* - Practical</td>
                    <td>1</td>
                    <td>70</td>
                    <td>3</td>
                  </tr>

                  <tr>
                    <td>(229) Data Entry Operations* - Theory</td>
                    <td>1</td>
                    <td>40</td>
                    <td>2</td>
                  </tr>
                  <tr>
                    <td>(229) Data Entry Operations* - Practical</td>
                    <td>1</td>
                    <td>60</td>
                    <td>2</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <br />
            <p>
              <b>
                {" "}
                Note: The Learners are however advised to select the subjects as
                per their future plan of study and work.
                <br />
                Subjects with * have a theory as well as practical works.
              </b>
            </p>

            {/* ================= SENIOR SECONDARY ================= */}

            <h2 className="nios-125h-senior-hero-title">
              SENIOR SECONDARY LEVEL (XII)
            </h2>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Theory /Practical</th>
                    <th>Number Of Papers</th>
                    <th>Maximum Marks</th>
                    <th>Duration (Hours)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td colSpan="4">
                      <strong>Group (A)</strong>
                    </td>
                  </tr>

                  <tr>
                    <td>(301) Hindi - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(302) English - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(303) Bengali - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(304) Tamil - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(306) Urdu - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(309) Sanskrit - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>

                  <tr>
                    <td colSpan="4">
                      <strong>Group (B)</strong>
                    </td>
                  </tr>

                  <tr>
                    <td>(311) Mathematics - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>

                  <tr>
                    <td>(312) Physics* - Theory</td>
                    <td>1</td>
                    <td>80</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(312) Physics* - Practical</td>
                    <td>1</td>
                    <td>20</td>
                    <td>3</td>
                  </tr>

                  <tr>
                    <td>(313) Chemistry* - Theory</td>
                    <td>1</td>
                    <td>80</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(313) Chemistry* - Practical</td>
                    <td>1</td>
                    <td>20</td>
                    <td>3</td>
                  </tr>

                  <tr>
                    <td>(314) Biology * - Theory</td>
                    <td>1</td>
                    <td>80</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(314) Biology * - Practical</td>
                    <td>1</td>
                    <td>20</td>
                    <td>3</td>
                  </tr>

                  <tr>
                    <td>(315) History - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>

                  <tr>
                    <td>(316) Geography* - Theory</td>
                    <td>1</td>
                    <td>80</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(316) Geography* - Practical</td>
                    <td>1</td>
                    <td>20</td>
                    <td>3</td>
                  </tr>

                  <tr>
                    <td>(317) Political Science - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(318) Economics - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(319) Business Studies - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(320) Accountancy - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>

                  <tr>
                    <td>(321) Home Science* - Theory</td>
                    <td>1</td>
                    <td>80</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(321) Home Science* - Practical</td>
                    <td>1</td>
                    <td>20</td>
                    <td>3</td>
                  </tr>

                  <tr>
                    <td>(328) Psychology - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>

                  <tr>
                    <td>(330) Computer Science* - Theory</td>
                    <td>1</td>
                    <td>60</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(330) Computer Science* - Practical</td>
                    <td>1</td>
                    <td>40</td>
                    <td>2</td>
                  </tr>

                  <tr>
                    <td>(331) Sociology - Theory</td>
                    <td>1</td>
                    <td>100</td>
                    <td>3</td>
                  </tr>

                  <tr>
                    <td>(332) Painting* - Theory</td>
                    <td>1</td>
                    <td>30</td>
                    <td>1½</td>
                  </tr>
                  <tr>
                    <td>(332) Painting* - Practical</td>
                    <td>1</td>
                    <td>70</td>
                    <td>6</td>
                  </tr>

                  <tr>
                    <td>(333) Environmental Science* - Theory</td>
                    <td>1</td>
                    <td>80</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(333) Environmental Science* - Practical</td>
                    <td>1</td>
                    <td>20</td>
                    <td>3</td>
                  </tr>

                  <tr>
                    <td>(335) Mass Communication* - Theory</td>
                    <td>1</td>
                    <td>80</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <td>(335) Mass Communication* - Practical</td>
                    <td>1</td>
                    <td>20</td>
                    <td>3</td>
                  </tr>

                  <tr>
                    <td>(336) Data Entry Operations* - Theory</td>
                    <td>1</td>
                    <td>40</td>
                    <td>2</td>
                  </tr>
                  <tr>
                    <td>(336) Data Entry Operations* - Practical</td>
                    <td>1</td>
                    <td>60</td>
                    <td>2</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <br />
            <p>
              <b>
                {" "}
                Note: The Learners are however advised to select the subjects as
                per their future plan of study and work.
                <br />
                Subjects with * have a theory as well as practical works.
              </b>
            </p>

            <h3 className="nios-125h-senior-hero-title">
              Exam Pattern and Marks Distribution Tips and Advice for NIOS
              Students from SS Coaching
            </h3>

            <p>
              As students gear up for NIOS exams, SS Coaching offers valuable
              tips and guidance for exam pattern to enhance preparation:
            </p>

            <ul className="chapter-list">
              <li>
                Understand the NIOS Exam Pattern: Familiarize yourself with the
                NIOS exam pattern, crucial for strategic preparation. Access the
                pattern details conveniently from the official NIOS website.
              </li>
              <li>
                Craft a Study Plan: Design a realistic study schedule and stick
                to it diligently. Allocate sufficient time to each subject,
                ensuring comprehensive coverage for achieving commendable marks.
              </li>
              <li>
                Practice with NIOS Sample Papers: Utilize the wealth of
                subject-specific sample papers available on the official NIOS
                website. These papers serve as invaluable tools for
                familiarizing oneself with the exam structure and question
                types, enabling effective practice sessions.
              </li>
              <li>
                Consolidate with Notes: Optimize your revision strategy by
                creating concise notes summarizing key concepts and information
                from the NIOS syllabus. These notes facilitate swift and
                efficient revision, ensuring the retention of essential details.
              </li>
              <li>
                Utilize NIOS-Published Books: Navigate the abundance of study
                materials with ease by referring to NIOS's preparation resources
                for each subject. For additional practice, students can
                supplement their studies with NCERT books, ensuring
                comprehensive coverage and thorough preparation.
              </li>
            </ul>

            <p>
              With these insightful tips from SS Coaching, NIOS students can
              embark on their preparation journey with confidence and
              efficiency, paving the way for academic success.
            </p>

            <p>
              SS Coaching NIOS center Lucknow, helps students get complete
              information about NIOS board (National Institute of Open
              Schooling) with coaching classes that prepare students for
              clearing nios exams 2025, syllabus and tuition for 10th & 12th
              students of NIOS Board by qualified staff and trainers who have a
              decades experience of nios curriculum. SS Coaching NIOS center
              Lucknow, also helps in form filling for admissions in each stream
              (
              <a
                href="/nios-admission/admission-in-nios-stream-1"
                className="nios-125h-senior-highlight"
              >
                stream 1{" "}
              </a>
              , <a
                href="/nios-admission/admission-in-nios-stream-2"
                className="nios-125h-senior-highlight"
              >
                stream 2 </a> , <a
                href="/nios-admission/admission-in-nios-stream-3&4"
                className="nios-125h-senior-highlight"
              >stream 3 & 4</a>) of NIOS Board for 10th and 12th
              admission seekers. If you are seeking Nios Admission 2025, SS
              Coaching NIOS center Lucknow can guide you with the admission
              process for all streams of NIOS Board.
            </p>
          </div>
        </div>

        <Footer />
      </section>
    </>
  );
}
