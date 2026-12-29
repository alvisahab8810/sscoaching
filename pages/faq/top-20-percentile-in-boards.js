import Footer from "@/components/footer/Footer";
import BranchContactCanvas from "@/components/header/BranchContactCanvas";
import Header from "@/components/header/Header";
import Offcanvas from "@/components/header/Offcanvas";
import Head from "next/head";

export default function Top20PercentileIIT() {
  return (
    <>
      <Head>
        <title>Top 20 Percentile of Indian Boards for IIT</title>
        <meta
          name="description"
          content="What is the top 20 percentile of indian boards for IIT, normalization procedure of NIOS board, cut-off marks for top 20 percentile."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />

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
              What is the top 20 percentile of indian boards for IIT ?
            </h1>

            <h2>
              <span className="nios-125h-senior-highlight">
                1. What is normalization and the top 20 percentile of the NIOS board?
              </span>
            </h2>

            <p>
              Most NIOS Main aspirants are likely aware that the NIOS Main Rank List is prepared by combining NIOS Main scores and Normalized Marks of Class XII in the ratio of 60:40. However, very few understand what the normalization procedure actually is and how normalized scores for Class XII results are calculated. JEE Main Merit Ranks form the basis of admissions to undergraduate engineering courses at prestigious institutions across India, including 31 NITs, 18 IIITs, and 18 GFTIs.
            </p>


            <h3 className="nios-125h-senior-hero-title">
              2. The normalization process requires us to know the following
            </h3>

            <p><strong>Percentile Score -</strong></p>

            <p>
              A percentile score is the value below which a certain percentage of observations fall. For example, 20 percent is 20 percent of the rating below that score.
            </p>

            {/* Comparison Table 2019 */}
            <div className="spacer-area">
              <h3 className="nios-125h-senior-hero-title">
                Comparison of top 20 Percentile in IIT-JEE 2019 of the Three National boards
              </h3>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Sl. No.</th>
                      <th>Board</th>
                      <th>GE</th>
                      <th>OBC -NCL</th>
                      <th>SC</th>
                      <th>ST</th>
                      <th>PWD</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>1</td>
                      <td>(NIOS) National Institute Of Open Schooling</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>500</td>
                    </tr>
                    <tr>
                      <td>2</td>
                      <td>(CBSE) Central Board Of Secondary Education</td>
                      <td>418 (83.6%)</td>
                      <td>405 (81%)</td>
                      <td>382 (76.4%)</td>
                      <td>355 (71%)</td>
                      <td>355 (71%)</td>
                      <td>500</td>
                    </tr>
                    <tr>
                      <td>3</td>
                      <td>(ISC) Council For The Indian School Certificate Examinations</td>
                      <td>447 (89.4%)</td>
                      <td>436 (87.2%)</td>
                      <td>430 (86%)</td>
                      <td>394 (78.8%)</td>
                      <td>394 (78.8%)</td>
                      <td>500</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <br/>

            <p>
              To Improve Your Class 12th Percentage For IIT-JEE Please CALL at 9839065533
            </p>

            <p>nios iit percentile</p>

            {/* Cutoff 2019 */}
            <div className="spacer-area">
              <h3 className="nios-125h-senior-hero-title">
                Cut-off Marks for TOP 20 Percentile of all Boards for IIT in the Year 2019
              </h3>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Sl. No.</th>
                      <th>Board</th>
                      <th>GE</th>
                      <th>OBC -NCL</th>
                      <th>SC</th>
                      <th>ST</th>
                      <th>PWD</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>1</td>
                      <td>Andhra Pradesh Board Of Intermediate Education</td>
                      <td>462</td>
                      <td>458</td>
                      <td>443</td>
                      <td>440</td>
                      <td>440</td>
                      <td>500</td>
                    </tr>
                    <tr>
                      <td>2</td>
                      <td>Assam Higher Secondary Education Council</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>500</td>
                    </tr>
                    <tr>
                      <td>3</td>
                      <td>Bihar Intermediate Education Council (Bihar School Examination Board)</td>
                      <td>346</td>
                      <td>347</td>
                      <td>332</td>
                      <td>339</td>
                      <td>332</td>
                      <td>500</td>
                    </tr>
                    <tr>
                      <td>4</td>
                      <td>Central Board Of Secondary Education</td>
                      <td>418</td>
                      <td>405</td>
                      <td>382</td>
                      <td>355</td>
                      <td>355</td>
                      <td>500</td>
                    </tr>
                    <tr>
                      <td>5</td>
                      <td>
                        Chattisgarh Madhyamik Shiksha Mandal (Chattisgarh Board Of Secondary Education)
                      </td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>500</td>
                    </tr>
                    <tr>
                      <td>6</td>
                      <td>Council For The Indian School Certificate Examinations (Icse)</td>
                      <td>447</td>
                      <td>436</td>
                      <td>430</td>
                      <td>394</td>
                      <td>394</td>
                      <td>500</td>
                    </tr>
                    <tr>
                      <td>7</td>
                      <td>Goa Board Of Secondary And Higher Secondary Education</td>
                      <td>375</td>
                      <td>362</td>
                      <td>360</td>
                      <td>361</td>
                      <td>360</td>
                      <td>500</td>
                    </tr>
                    <tr>
                      <td>8</td>
                      <td>Gujarat Secondary Education Board</td>
                      <td>373</td>
                      <td>359</td>
                      <td>341</td>
                      <td>324</td>
                      <td>324</td>
                      <td>600</td>
                    </tr>

                                        <tr>
                      <td>9</td>
                      <td>Haryana Board Of Education</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>500</td>
                    </tr>

                    <tr>
                      <td>10</td>
                      <td>H P Board Of School Education</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>500</td>
                    </tr>
                    <tr>
                      <td></td>
                      <td></td>
                      <td>579</td>
                      <td>565</td>
                      <td>590</td>
                      <td>545</td>
                      <td>545</td>
                      <td>800</td>
                    </tr>

                    <tr>
                      <td>11</td>
                      <td>J & K State Board Of School Education</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>500</td>
                    </tr>

                    <tr>
                      <td>12</td>
                      <td>Jharkhand Academic Council</td>
                      <td>321</td>
                      <td>333</td>
                      <td>310</td>
                      <td>309</td>
                      <td>309</td>
                      <td>500</td>
                    </tr>

                    <tr>
                      <td>13</td>
                      <td>Karnataka Board Of Pre University Education</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>500</td>
                    </tr>

                    <tr>
                      <td>14</td>
                      <td>Kerala Board Of Public Examinations</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>1000</td>
                    </tr>

                    <tr>
                      <td>15</td>
                      <td>Madhya Pradesh Board Of Secondary Education</td>
                      <td>398</td>
                      <td>391</td>
                      <td>377</td>
                      <td>364</td>
                      <td>364</td>
                      <td>500</td>
                    </tr>

                    <tr>
                      <td>16</td>
                      <td>
                        Maharastra State Board Of Secondary And Higher Secondary Education
                      </td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>500</td>
                    </tr>
                    <tr>
                      <td></td>
                      <td></td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>600</td>
                    </tr>

                    <tr>
                      <td>17</td>
                      <td>Manipur Council Of Higher Secondary Education</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>500</td>
                    </tr>

                    <tr>
                      <td>18</td>
                      <td>Meghalaya Board Of Secondary Education</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>500</td>
                    </tr>

                    <tr>
                      <td>19</td>
                      <td>Mizoram Board Of School Education</td>
                      <td>358</td>
                      <td>465</td>
                      <td>367</td>
                      <td>348</td>
                      <td>348</td>
                      <td>500</td>
                    </tr>

                    <tr>
                      <td>20</td>
                      <td>Nagaland Board Of School Education</td>
                      <td>340</td>
                      <td>358</td>
                      <td>360</td>
                      <td>313</td>
                      <td>313</td>
                      <td>500</td>
                    </tr>

                    <tr>
                      <td>21</td>
                      <td>Odisha Council Of Higher Secondary Education</td>
                      <td>314</td>
                      <td>314</td>
                      <td>282</td>
                      <td>262</td>
                      <td>262</td>
                      <td>500</td>
                    </tr>

                    <tr>
                      <td>22</td>
                      <td>Punjab School Education Board</td>
                      <td>401</td>
                      <td>404</td>
                      <td>391</td>
                      <td>390</td>
                      <td>390</td>
                      <td>500</td>
                    </tr>

                    <tr>
                      <td>23</td>
                      <td>Rajasthan Board Of Secondary Education</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>500</td>
                    </tr>

                    <tr>
                      <td>24</td>
                      <td>Tamil Nadu Board Of Higher Secondary Education</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>1000</td>
                    </tr>

                    <tr>
                      <td>25</td>
                      <td>Tripura Board Of Secondary Education</td>
                      <td>372</td>
                      <td>NA</td>
                      <td>369</td>
                      <td>337</td>
                      <td>337</td>
                      <td>500</td>
                    </tr>

                    <tr>
                      <td>26</td>
                      <td>U P Board Of High School And Intermediate Education</td>
                      <td>334</td>
                      <td>326</td>
                      <td>315</td>
                      <td>314</td>
                      <td>314</td>
                      <td>500</td>
                    </tr>

                    <tr>
                      <td>27</td>
                      <td>Uttaranchal Shiksha Evam Pariksha Parishad</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>500</td>
                    </tr>

                    <tr>
                      <td>28</td>
                      <td>West Bengal Council Of Higher Secondary Education</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>500</td>
                    </tr>

                    <tr>
                      <td>29</td>
                      <td>National Institute Of Open Schooling</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>500</td>
                    </tr>

                    <tr>
                      <td>30</td>
                      <td>Jamia Milia Islamia, New Delhi</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>500</td>
                    </tr>

                    <tr>
                      <td>31</td>
                      <td>Aligarh Muslim University, Aligarh</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>NA</td>
                      <td>500</td>
                    </tr>

                  </tbody>
                </table>
              </div>
            </div>

            

                        {/* Cut-off 2018 Table */}
            <div className="spacer-area">
              <h3 className="nios-125h-senior-hero-title">
                Cut-off marks for top 20 Percentile of successful candidates in various categories as per the data provided by various Boards in Year 2018
              </h3>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>S.No.</th>
                      <th>Board Name</th>
                      <th>GE</th>
                      <th>OBC</th>
                      <th>SC</th>
                      <th>ST</th>
                      <th>Maximum Marks</th>
                    </tr>
                  </thead>
                  <tbody>

                    <tr><td>1</td><td>ANDHRA PRADESH</td><td>468</td><td>464</td><td>450</td><td>447</td><td>500</td></tr>
                    <tr><td>2</td><td>ASSAM</td><td>360</td><td>357</td><td>346</td><td>323</td><td>500</td></tr>
                    <tr><td>3</td><td>BIHAR</td><td>293</td><td>287</td><td>279</td><td>284</td><td>500</td></tr>
                    <tr><td>4</td><td>CBSE</td><td>432</td><td>424</td><td>410</td><td>390</td><td>500</td></tr>
                    <tr><td>5</td><td>CHATTISGARH</td><td>NA</td><td>NA</td><td>NA</td><td>NA</td><td>500</td></tr>
                    <tr><td>6</td><td>GOA</td><td>365</td><td>350</td><td>348</td><td>341</td><td>500</td></tr>
                    <tr><td>7</td><td>GUJARAT</td><td>342</td><td>321</td><td>308</td><td>284</td><td>600</td></tr>
                    <tr><td>8</td><td>HARYANA</td><td>NA</td><td>NA</td><td>NA</td><td>NA</td><td>500</td></tr>
                    <tr><td>9</td><td>HIMACHAL PRADESH</td><td>402</td><td>394</td><td>390</td><td>389</td><td>500</td></tr>
                    <tr><td>10</td><td>ISC</td><td>438</td><td>427</td><td>415</td><td>387</td><td>500</td></tr>
                    <tr><td>11</td><td>JAMMU & KASHMIR</td><td>386</td><td>408</td><td>309</td><td>272</td><td>500</td></tr>
                    <tr><td>12</td><td>JHARKHAND</td><td>321</td><td>332</td><td>310</td><td>306</td><td>500</td></tr>
                    <tr><td>13</td><td>KARNATAKA</td><td>NA</td><td>NA</td><td>NA</td><td>NA</td><td>500</td></tr>
                    <tr><td>14</td><td>KERALA</td><td>NA</td><td>NA</td><td>NA</td><td>NA</td><td>1000</td></tr>
                    <tr><td>15</td><td>MADHYA PRADESH</td><td>401</td><td>394</td><td>379</td><td>362</td><td>500</td></tr>
                    <tr><td>16</td><td>MAHARASHTRA</td><td>361</td><td>362</td><td>343</td><td>340</td><td>600</td></tr>
                    <tr><td>17</td><td>MANIPUR</td><td>304</td><td>320</td><td>309</td><td>295</td><td>500</td></tr>
                    <tr><td>18</td><td>MEGHALAYA</td><td>345</td><td>326</td><td>295</td><td>312</td><td>500</td></tr>
                    <tr><td>19</td><td>MIZORAM</td><td>364</td><td>301</td><td>337</td><td>346</td><td>500</td></tr>
                    <tr><td>20</td><td>NAGALAND</td><td>381</td><td>371</td><td>349</td><td>340</td><td>500</td></tr>
                    <tr><td>21</td><td>NATIONAL OPEN SCHOOL</td><td>337</td><td>321</td><td>318</td><td>326</td><td>500</td></tr>
                    <tr><td>22</td><td>ORISSA</td><td>NA</td><td>NA</td><td>NA</td><td>NA</td><td>600</td></tr>
                    <tr><td>23</td><td>PUNJAB</td><td>374.45</td><td>375.55</td><td>364.45</td><td>361.1</td><td>1000</td></tr>
                    <tr><td>24</td><td>RAJASTHAN</td><td>384</td><td>385</td><td>369</td><td>361</td><td>500</td></tr>
                    <tr><td>25</td><td>TAMIL NADU</td><td>NA</td><td>NA</td><td>NA</td><td>NA</td><td>1000</td></tr>
                    <tr><td>26</td><td>TRIPURA</td><td>343</td><td>NA</td><td>330</td><td>287</td><td>500</td></tr>
                    <tr><td>27</td><td>UTTAR PRADESH</td><td>338</td><td>325</td><td>314</td><td>313</td><td>500</td></tr>
                    <tr><td>28</td><td>UTTARAKHAND</td><td>NA</td><td>NA</td><td>NA</td><td>NA</td><td>500</td></tr>
                    <tr><td>29</td><td>West Bengal</td><td>NA</td><td>NA</td><td>NA</td><td>NA</td><td>500</td></tr>

                  </tbody>
                </table>
              </div>
            </div>

            {/* Normalization Procedure */}
            <div className="spacer-area">
              <h3 className="nios-125h-senior-hero-title">
                Normalization procedure for Class XII Board marks
              </h3>

              <p>
                Due to major changes in national exams, JEE Interface Group (JIG) decided in 2013 that 50% of the board should pass to equalize the percentage of different categories/exam bodies and load them into the whole Indian JEE - Major percentage. The remaining 50% will be optimized by equalizing the percentage of each group/reviewer.
              </p>

              <p>
                Accordingly, the detailed procedure for normalization of Board marks will be as follows:
              </p>

              <p>(A) Enter the total grades (A0) for each student in JEE-Main.</p>
              <p>(B) Compute the percentile (P) of each student on the basis of aggregate marks in his/her own board (B0) computed from the list of five subjects specified (each marked out of 100). The percentile is to be computed among all students of the board whose subject combinations meet the eligibility criteria of JEE-Main.</p>
              <p>(C) Identify the JEE-Main aggregate marker corresponding to the percentage (P) of the All India rank. Regard this as B1.</p>
              <p>(D) Also, determine the JEE- Main aggregate marks corresponding to percentile (P) among the set of aggregate scores obtained in the JEE- Main by the students of that board. Regard this as B2.</p>

              <p>
                The candidate's score on the board will be calculated:
              </p>

              <p><strong>Bfinal = 0.5 * (B1 + B2)</strong></p>

              <p>
                For CFTI admissions decided using a 60:40 ratio of JEE-Main performance and Board performance, composite scores will be calculated to mark the merit list:
              </p>

              <p><strong>C = 0.6 * A0 + 0.4 * Bfinal</strong></p>
            </div>

            {/* Five Subjects */}
            <div className="spacer-area">
              <h3 className="nios-125h-senior-hero-title">
                Five subjects to be used for normalization:
              </h3>

              <ul className="chapter-list">
                <li>1. Physics</li>
                <li>2. Mathematics</li>
                <li>3. Any one of the subjects Chemistry, Biology, Biotechnology and Computer Science</li>
                <li>4. One language</li>
                <li>5. Any subject other than the above four subject</li>
              </ul>
            </div>

            {/* Final Paragraph */}
            <div className="spacer-area">
              <p>
                SS Coaching helps students get complete information about NIOS board (National Institute of Open Schooling) with coaching classes that prepare students for clearing nios exams, syllabus and tuition for 10th & 12th students of NIOS Board by qualified staff and trainers who have a decades experience of nios curriculum. SS Coaching NIOS center Lucknow, also helps in form filling for admissions in each stream  (
              <a
                href="/nios-admission/admission-in-nios-stream-1"
                className="nios-125h-senior-highlight"
              >
                stream 1{" "}
              </a>
              ,{" "}
              <a
                href="/nios-admission/admission-in-nios-stream-2"
                className="nios-125h-senior-highlight"
              >
                stream 2{" "}
              </a>{" "}
              ,{" "}
              <a
                href="/nios-admission/admission-in-nios-stream-3&4"
                className="nios-125h-senior-highlight"
              >
                stream 3 & 4
              </a>
              )  of NIOS Board for 10th and 12th admission seekers. If you are seeking Nios Admission, SS Coaching NIOS center Lucknow can guide you with the admission process for all streams of NIOS Board.
              </p>
            </div>

          </div>
        </div>

        <Footer />
      </section>
    </>
  );
}



            
