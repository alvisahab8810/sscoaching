import Footer from "@/components/footer/Footer";
import BranchContactCanvas from "@/components/header/BranchContactCanvas";
import Header from "@/components/header/Header";
import Offcanvas from "@/components/header/Offcanvas";
import Head from "next/head";

export default function SyllabusPoliticalScienceSeniorNIOS() {
  return (
    <>
      <Head>
        <title>
          Political Science Course (317) summary for Senior Secondary-NIOS
        </title>
        <meta
          name="description"
          content="Political science subfields include political theory, political philosophy, political ideology, political economy, policy studies and analysis, comparative politics, international relations, and a host of related fields.Political Science Subject in NIOS, pass direct without tention, Well, we soon learned that political science is not about the real world"
        />
        {/* old keywords: scope of political science, political science in india, political science previous year questions, career in political science in india, online question bank of political science, about political science, political science coaching in lucknow, political science syllabus in inter, political science distance education, syllabus of 12th political science, board questions on political science, syllabus of political science, how to prepare for political science , political science syllabus, career in political science, political science notes, political science board exam notes, political science importance, political science and international relations, indian political science, political science topics, nios political science, political science class 12 nios, nios 12th class political science book, NIOS Political Science question paper 2022, 2023, NIOS Political Science sample paper 2024 */}
        <meta
          name="keywords"
          content="scope of political science, political science in india, political science previous year questions, career in political science in india, online question bank of political science, about political science, political science coaching in lucknow, political science syllabus in inter, political science distance education, syllabus of 12th political science"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <section className="home-page-area syllabus-nios1">
        <Header />
        <Offcanvas />
               <BranchContactCanvas/>
        

        <div className="syllabus-nios summary-pages">
          <div className="container">

            {/* ================= PAGE TITLE ================= */}
            <h1 className="nios-125h-senior-hero-title">
              <span className="nios-125h-senior-highlight">
                Political Science Subject (317)
              </span>{" "}
              in NIOS Senior Secondary 12th
            </h1>

            <hr />

            {/* ================= INTRO CONTENT ================= */}
            <p>
              Political science is the study of governments, public policies and
              political processes, systems, and political behavior. Political
              science subfields include political theory, political philosophy,
              political ideology, political economy, policy studies and
              analysis, comparative politics, international relations, and a
              host of related fields.Well, we soon learned that political
              science is not about the real world but only about those features
              of the world that can be studied by methods deemed to be
              scientific.
            </p>

            {/* ================= IMAGE PLACEHOLDER ================= */}
            <div className="image-placeholder-box">
              <img
                src="/assets/images/summary/12th/p-science.png"
                alt="Political Science Subject NIOS Class 12"
              />
            </div>
            <br />

            {/* ================= COURSE DETAILS ================= */}
            <p>
              Politics is the activity through which bodies preserve and amend
              the general rules under which they live. Treated as a field of
              social sciences, Political Science is the study of The
              Constitution which is the highest law of the land. It involves
              the study of governmental, non- governmental systems and
              operation procedures. The term ‘Politics’ is applied to a
              particular social phenomenon as well as a systematic study in all
              countries.The study of Political Science develops not only
              reasoning and analytical skills, but also communication skills,
              both oral and written. Furthermore, broadly Political Science
              majors acquire skills in data analysis and computer handling.
              Political scientists can enter the field as a research assistant
              by earning a Bachelor's Degree in Political Science or in any of
              the social sciences. But to acquire this knowledge a strong base
              is only provided by choosing it as one of the subjects in NIOS
              choice of curriculum in senior secondary (12th).
            </p>

            <p>
              Political scientists need excellent written and oral communication
              skills to collaborate on the research. They also need to have
              significant levels of intellectual creativity and liking as they
              have to constantly be over look out for new knowledge and
              findings. Others skills required include good analytical skills,
              self-confidence and an understanding of human psychology. An open
              mind and systematic work habits are important in all kinds of
              social science research.
            </p>

            <p>
              NIOS begins to teach political science in the form of civics as
              part of the social studies curriculum In senior secondary stream
              of open schooling. The bachelors degree in political science with
              a major or honours, and then the masters degree provides adequate
              coverage of political science. Political science is a very useful
              base for professional education in law, social work, teacher
              training, public relations and development.
            </p>

            <hr />
            <br />

      

        

            {/* ================= QUOTE ================= */}
            <blockquote className="quote-box">
              <h5>
                “It does not matter how slowly you go as long as you do not stop.”
              </h5>
              <h4>
                <span className="nios-125h-senior-highlight">
                  - Confucius
                </span>
              </h4>
            </blockquote>


                  {/* ================= FOOTER LINKS ================= */}
            <div className="ftr-links">
              <div className="subject-card-buttons">
                <a
                  href="/subject/syllabus-class-12th/syllabus-political-science-senior-secondary-nios-317"
                  className="subject-btn"
                >
                  View Syllabus
                </a>
                <a
                  href="/subject/curriculum-12th/curriculum-political-science"
                  className="subject-btn"
                >
                  View Curriculum
                </a>
              </div>
            </div>

          </div>
        </div>

        <Footer />
      </section>
    </>
  );
}
