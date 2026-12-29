"use client";
import React, { useState } from "react";
import { AiOutlinePlus, AiOutlineClose } from "react-icons/ai";
import Head from "next/head";
import { jsonLd } from "@/components/JsonLd";
import { faqSchema } from "@/lib/siteSchema";

// FAQ schema: the same questions and answers as shown below (plain text). Change both together.
const SCHEMA_FAQS = [
  {
    "question": "What is NIOS Admission 2026?",
    "answer": "NIOS Admission 2026 is the enrollment process for students who want to complete their 10th or 12th education through the National Institute of Open Schooling (NIOS). It is a flexible and government-recognized board that allows students to study from home and appear for exams."
  },
  {
    "question": "What is the NIOS Admission 2026 last date?",
    "answer": "The last date for NIOS Admission 2026 depends on the admission block (Block 1 or Block 2). Students should apply early to avoid late fees and ensure smooth admission."
  },
  {
    "question": "Who can apply for NIOS 10th Admission 2026?",
    "answer": "Students who are at least 14 years old and have completed Class 8th or equivalent education can apply for NIOS 10th Admission 2026."
  },
  {
    "question": "Who can apply for NIOS 12th Admission 2026?",
    "answer": "Students who have passed Class 10th from a recognized board can apply for NIOS 12th Admission 2026."
  },
  {
    "question": "How to apply for NIOS Admission 2026 online?",
    "answer": "Students can apply online through the official NIOS website by filling the form, uploading documents, selecting subjects, and paying the admission fee."
  }
];

export default function Stream2Faqs() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="faq-section stream-1-faq">
      <Head>{jsonLd(faqSchema(SCHEMA_FAQS), "faq")}</Head>
      <div className="container">
        <div className="faq-container">

          <h2 className="faq-title">
            Frequently Asked Questions (NIOS Admission 2026)
          </h2>

          <div className="faq-list">

            {/* FAQ 1 */}
            <div className={`faq-item ${openIndex === 0 ? "expanded" : ""}`}>
              <div
                className="faq-question d-flex justify-content-between align-items-center"
                onClick={() => toggleFAQ(0)}
                style={{ cursor: "pointer" }}
              >
                <div className="faq-question-text fw-bold">
                   What is NIOS Admission 2026?
                </div>
                <div className="faq-icon">
                  {openIndex === 0 ? <AiOutlineClose size={26} /> : <AiOutlinePlus size={26} />}
                </div>
              </div>

              {/* was: openIndex === 0 && */ (
                <div hidden={openIndex !== 0} className="faq-answer mt-3">
                  <p>
                    NIOS Admission 2026 is the enrollment process for students who want to complete their 10th or 12th education through the National Institute of Open Schooling (NIOS).
                  </p>
                  <p>
                    It is a flexible and government-recognized board that allows students to study from home and appear for exams.
                  </p>
                </div>
              )}
            </div>

            {/* FAQ 2 */}
            <div className={`faq-item ${openIndex === 1 ? "expanded" : ""}`}>
              <div
                className="faq-question d-flex justify-content-between align-items-center"
                onClick={() => toggleFAQ(1)}
                style={{ cursor: "pointer" }}
              >
                <div className="faq-question-text fw-bold">
                   What is the NIOS Admission 2026 last date?
                </div>
                <div className="faq-icon">
                  {openIndex === 1 ? <AiOutlineClose size={26} /> : <AiOutlinePlus size={26} />}
                </div>
              </div>

              {/* was: openIndex === 1 && */ (
                <div hidden={openIndex !== 1} className="faq-answer mt-3">
                  <p>
                    The last date for NIOS Admission 2026 depends on the admission block (Block 1 or Block 2).
                  </p>
                  <p>
                    Students should apply early to avoid late fees and ensure smooth admission.
                  </p>
                </div>
              )}
            </div>

            {/* FAQ 3 */}
            <div className={`faq-item ${openIndex === 2 ? "expanded" : ""}`}>
              <div
                className="faq-question d-flex justify-content-between align-items-center"
                onClick={() => toggleFAQ(2)}
                style={{ cursor: "pointer" }}
              >
                <div className="faq-question-text fw-bold">
                   Who can apply for NIOS 10th Admission 2026?
                </div>
                <div className="faq-icon">
                  {openIndex === 2 ? <AiOutlineClose size={26} /> : <AiOutlinePlus size={26} />}
                </div>
              </div>

              {/* was: openIndex === 2 && */ (
                <div hidden={openIndex !== 2} className="faq-answer mt-3">
                  <p>
                    Students who are at least 14 years old and have completed Class 8th or equivalent education can apply for NIOS 10th Admission 2026.
                  </p>
                </div>
              )}
            </div>

            {/* FAQ 4 */}
            <div className={`faq-item ${openIndex === 3 ? "expanded" : ""}`}>
              <div
                className="faq-question d-flex justify-content-between align-items-center"
                onClick={() => toggleFAQ(3)}
                style={{ cursor: "pointer" }}
              >
                <div className="faq-question-text fw-bold">
                  Who can apply for NIOS 12th Admission 2026?
                </div>
                <div className="faq-icon">
                  {openIndex === 3 ? <AiOutlineClose size={26} /> : <AiOutlinePlus size={26} />}
                </div>
              </div>

              {/* was: openIndex === 3 && */ (
                <div hidden={openIndex !== 3} className="faq-answer mt-3">
                  <p>
                    Students who have passed Class 10th from a recognized board can apply for NIOS 12th Admission 2026.
                  </p>
                </div>
              )}
            </div>

            {/* FAQ 5 */}
            <div className={`faq-item ${openIndex === 4 ? "expanded" : ""}`}>
              <div
                className="faq-question d-flex justify-content-between align-items-center"
                onClick={() => toggleFAQ(4)}
                style={{ cursor: "pointer" }}
              >
                <div className="faq-question-text fw-bold">
                   How to apply for NIOS Admission 2026 online?
                </div>
                <div className="faq-icon">
                  {openIndex === 4 ? <AiOutlineClose size={26} /> : <AiOutlinePlus size={26} />}
                </div>
              </div>

              {/* was: openIndex === 4 && */ (
                <div hidden={openIndex !== 4} className="faq-answer mt-3">
                  <p>
                    Students can apply online through the official NIOS website by filling the form, uploading documents, selecting subjects, and paying the admission fee.
                  </p>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}