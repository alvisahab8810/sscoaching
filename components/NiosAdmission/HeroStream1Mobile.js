import React from "react";

export default function HeroStream1Mobile() {
  return (
    <div className="herostream1-area desktop-none">
      <section className="hero-stream1-hero-section">
        <div className="container">
          <div className="hero-stream1-hero-content">
            <div className="hero-stream1-hero-text-group">
              {/* SEO: was <h1>, desktop hero mein H1 hai */}
              <h2 className="hero-stream1-hero-title">
                NIOS Admission in Lucknow | NIOS <br/> Admission for Block-1 Exams<br/>
                Open For 10th And 12th Students
              </h2>
              <p className="hero-stream1-hero-subtitle">
                NIOS Admission In Lucknow 2026-2027 Is Now Open For
                Stream-I Block-1 (10th And 12th Students). Last date to apply is
                30th September 2026.
              </p>
            </div>
            <a href="#contact" className="hero-stream1-apply-btn cta-btn">
              Apply Now
            </a>
          </div>
        </div>
      </section>

        <div className="chip-item">
              <img
                src="/assets/icons/arrow.svg"
                alt="SS Coacning pass 10th & 12th"
              ></img>
              Failed in 9th & 11th, get admission in 10th & 12th
            </div>
    </div>
  );
}
