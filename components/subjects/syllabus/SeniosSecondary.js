import React from "react";

// export default function SeniosSecondary() {
export default function SeniosSecondary({ headingTag = "h2" }) {
  const Heading = headingTag;
  return (
    <div className="senior-secondary-area">
      <div className="container">
        {/* <h2 className="secondary-main-h"> ... </h2> */}
        <Heading className={headingTag === "h1" ? "h2 secondary-main-h" : "secondary-main-h"}>
          <span className="section-title">For Senior Secondary (12th)</span>{" "}
        </Heading>

        <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
              <a href="/subject/summary-12th/summary-english">English (302) For Senior Secondary (12th)</a>
            </h2>
            <p className="subject-card-description">
              One of the primary benefits of learning English is that it is the
              standard language of international communication, the media and
              the internet and in various fields like computer coding,
              international business and higher education even for the ones who
              do not speak the same native language. Speaking and understanding
              English can let a person communicate more easily. Understanding
              the importance of English will help to reach the goals as it
              expands the job opportunities from the home country to around the
              world. SS Coaching has a trained and qualified English staff for
              educating students as per NIOS guidelines.
            </p>

            <div className="subject-card-buttons">
              <a
                href="/subject/syllabus-class-12th/syllabus-english-senior-secondary-nios-302"
                className="subject-btn"
              >
                View Syllabus
              </a>
              <a href="/subject/curriculum-12th/curriculum-english" className="subject-btn">
                View Curriculum
              </a>
            </div>
          </div>
        </section>

        <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
             <a href="/subject/summary-12th/summary-mathematics"> Mathematics (311) For Senior Secondary (12th)</a>
            </h2>
            <p className="subject-card-description">
              Mathematics has a big influence on our everyday lives. Mathematics
              makes our life orderly and prevent chaos. It is the science and
              study of quality, structure, order, relation, space and change.
              Mathematics is about pattern and structure. Qualities nurtured by
              mathematics are power of reasoning, logical analysis, calculations
              and deduction within these patterns and structures. People like
              its challenge, its clarity and the fact that you know whenever you
              are correct. Solving a problem bring in excitement and
              satisfaction. These factors can be found while studying in SS
              Coaching.
            </p>

            <div className="subject-card-buttons">
              <a
                href="/subject/syllabus-class-12th/syllabus-mathematics-senior-secondary-nios-311"
                className="subject-btn"
              >
                View Syllabus
              </a>
              <a
                href="/subject/curriculum-12th/curriculum-mathematics"
                className="subject-btn"
              >
                View Curriculum
              </a>
            </div>
          </div>
        </section>

        <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
              <a href="/subject/summary-12th/summary-physics"> Physics (312) For Senior Secondary (12th)</a>
            </h2>
            <p className="subject-card-description">
              The importance of Physics to society today is most easily
              represented by our reliance on technology. Many of the
              technologies that are continually transforming the world we live
              in, can be directly traced to find out the important physics
              research. It is the branch of science that deals with the
              fundamental constituents of the universe interaction. There are
              innumerable examples of research in physics. However, an
              individual planning to study physics should find relevance in it
              before opting for it.
            </p>

            <div className="subject-card-buttons">
              <a
                href="/subject/syllabus-class-12th/syllabus-physics-senior-secondary-nios-312"
                className="subject-btn"
              >
                View Syllabus
              </a>
              <a
                href="/subject/curriculum-12th/curriculum-physics"
                className="subject-btn"
              >
                View Curriculum
              </a>
            </div>
          </div>
        </section>

        <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
              <a href="/subject/summary-12th/summary-chemistry">Chemistry (313) For Senior Secondary (12th)</a>
            </h2>
            <p className="subject-card-description">
              Chemistry is imaged for being a complicated and boring science,
              but for the most part, that reputation is undeserved. Chemistry is
              the study of matter and its interactions with other matter and
              energy. Chemistry courses can benefit just about everyone. Most
              people who learn the basics of chemistry will be able to identify
              the combinations of chemicals, including those around their own
              house, are dangerous, and which ones can be safely fused.
            </p>

            <div className="subject-card-buttons">
              <a
                href="/subject/syllabus-class-12th/syllabus-chemistry-senior-secondary-nios-313"
                className="subject-btn"
              >
                View Syllabus
              </a>
              <a
                href="/subject/curriculum-12th/curriculum-chemistry"
                className="subject-btn"
              >
                View Curriculum
              </a>
            </div>
          </div>
        </section>

        <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
              <a href="/subject/summary-12th/summary-biology">Biology (314) For Senior Secondary XIIth(12th)</a>
            </h2>
            <p className="subject-card-description">
              The word biology is derived from the greek words /bios/ meaning
              /life/ and /logos/ meaning /study/ and is defined as the science
              of life and living organisms. An organism is a living entity
              consisting of one cell e.g. bacteria, or several cells e.g.
              animals, plants and fungi.ife is incredibly varied, yet based on
              common processes. Biologists – and students studying biology –
              seek evidence to explain the nature of living things, and to
              understand where and how life is evolving.
            </p>

            <div className="subject-card-buttons">
              <a
                href="/subject/syllabus-class-12th/syllabus-biology-senior-secondary-nios-314"
                className="subject-btn"
              >
                View Syllabus
              </a>
              <a
                href="/subject/curriculum-12th/curriculum-biology"
                className="subject-btn"
              >
                View Curriculum
              </a>
            </div>
          </div>
        </section>

        <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
             <a href="/subject/summary-12th/summary-history"> History (315) For Senior Secondary (12th)</a>
            </h2>
            <p className="subject-card-description">
              History is a systematic record of the actual events that took
              place in the past among a community or nation, sequenced according
              to the period of such events with the characters and causes that
              were instrumental of those events in the process of its past
              social activities, and a measure of quality - of the religious,
              cultural, and economic life. History creates value our life. We
              make better decisions after knowing what all have been done in the
              past. From negative to positive, we live in a better life when we
              know about history. History is an interesting subject to study as
              it helps to understand how events in the past made things the way
              they are today like languages, art, or sports. History is more
              than just a subject. It is the description of us as it makes us
              understand why and how we are here today.
            </p>

            <div className="subject-card-buttons">
              <a
                href="/subject/syllabus-class-12th/syllabus-history-senior-secondary-nios-315"
                className="subject-btn"
              >
                View Syllabus
              </a>
              <a
                href="/subject/curriculum-12th/curriculum-history"
                className="subject-btn"
              >
                View Curriculum
              </a>
            </div>
          </div>
        </section>

        <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
              <a href="/subject/summary-12th/summary-geography"> Geography (316) For Senior Secondary (12th)</a>
            </h2>
            <p className="subject-card-description">
              The word "geography" means Earth-description. The subject has its
              roots in Ancient Greece and was established as a modern academic
              discipline in the mid-1800s. The subject was then divided into
              Earth science, Physical Geography, social science, Human
              Geography. This is being considered again as an aim to see
              geography as a whole, in order to understand how humans use and
              shape the nature's gift.
            </p>

            <div className="subject-card-buttons">
              <a
                href="/subject/syllabus-class-12th/syllabus-geography-senior-secondary-316"
                className="subject-btn"
              >
                View Syllabus
              </a>
              <a
                href="/subject/curriculum-12th/curriculum-geography"
                className="subject-btn"
              >
                View Curriculum
              </a>
            </div>
          </div>
        </section>

        <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
             <a href="/subject/summary-12th/summary-political-science"> Political Science (317) For Senior Secondary (12th)</a>
            </h2>
            <p className="subject-card-description">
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
        </section>

        <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
              <a href="/subject/summary-12th/summary-economics">  Economics (318) For Senior Secondary (12th)</a>
            </h2>
            <p className="subject-card-description">
              Economics is a science that deals with the production,
              distribution, exchange and consumption of various goods and
              services within a particular country. Economics is at the heart of
              many issues and problems facing the world today, from poverty and
              unemployment to inflation, the challenge of sustaining economic
              growth and the interplay of government, business and financial
              institutions. Because of these important aspects Economics plays a
              very crucial role in the education structure of NIOS Board in SS
              Coaching.
            </p>

            <div className="subject-card-buttons">
              <a
                href="/subject/syllabus-class-12th/syllabus-economics-senior-secondary-nios-318"
                className="subject-btn"
              >
                View Syllabus
              </a>
              <a
                href="/subject/curriculum-12th/curriculum-economics"
                className="subject-btn"
              >
                View Curriculum
              </a>
            </div>
          </div>
        </section>

        <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
             <a href="/subject/summary-12th/summary-commerce">   Commerce (319) For Senior Secondary (12th) </a>
            </h2>
            <p className="subject-card-description">
              The study of commerce focuses on understanding the economic
              environment and on managing different types of business activity
              within that environment. It refers to the exchange of goods,
              services or something of value, between businesses or entities,
              hence providing an understanding of business concepts and theories
              will be valuable for any career path you may pursue. Breadth
              studies in commerce cover different disciplines offered by the
              Faculty of Business and Economics. Due to growing popularity of
              Commerce stream, it becomes important to know what subjects are
              generally studied in various Commerce based courses. These
              subjects are taught thoroughly in SS Coaching.
            </p>

            <div className="subject-card-buttons">
              <a
                href="/subject/syllabus-class-12th/syllabus-commerce-senior-secondary-nios-319"
                className="subject-btn"
              >
                View Syllabus
              </a>
              <a
                href="/subject/curriculum-12th/curriculum-commerce"
                className="subject-btn"
              >
                View Curriculum
              </a>
            </div>
          </div>
        </section>

        <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
              <a href="/subject/summary-12th/summary-accountancy"> Accountancy (320) For Senior Secondary (12th)</a>
            </h2>
            <p className="subject-card-description">
              Accountants help to ensure that firms run more efficiently,
              particularly from a financial perspective; Company's public
              records are kept precisely; and that taxes are paid accurately and
              on time. An accountant's job is to compile, analyze, and evaluate
              financial information. This includes the completion of entries
              into accounts, such as general ledger accounts used for
              documenting business transactions. Accounting is a dynamic and
              rapidly growing profession servicing all sectors of the economy
              from private and public sector to global enterprises.
            </p>

            <div className="subject-card-buttons">
              <a
                href="/subject/syllabus-class-12th/syllabus-accountancy-senior-secondary-nios-320"
                className="subject-btn"
              >
                View Syllabus
              </a>
              <a
                href="/subject/curriculum-12th/curriculum-accountancy"
                className="subject-btn"
              >
                View Curriculum
              </a>
            </div>
          </div>
        </section>

        <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
              <a href="/subject/summary-12th/summary-home-science"> Home Science (321) For Senior Secondary (12th)</a>
            </h2>
            <p className="subject-card-description">
              Home Science is a unique discipline with a blend of science and
              art. It is a scientific course of study which moulds a student
              with a variety of life skills. This is a recognised professional
              course and requires its students to have a intellectual and
              logical mind. SS Coaching offers Home Science with Computer
              Applications and Training Programme making the students
              full-fledged for furthur studies into admission in other colleges
              after passing from NIOS Board.
            </p>

            <div className="subject-card-buttons">
              <a
                href="/subject/syllabus-class-12th/syllabus-home-science-senior-secondary-nios-321"
                className="subject-btn"
              >
                View Syllabus
              </a>
              <a
                href="/subject/curriculum-12th/curriculum-home-science"
                className="subject-btn"
              >
                View Curriculum
              </a>
            </div>
          </div>
        </section>

        <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
              <a href="/subject/summary-12th/summary-psychology">Psychology (328) For Senior Secondary (12th)</a>
            </h2>
            <p className="subject-card-description">
              This course offers students an engaging introduction to the
              essential topics in psychology. The importance of methods and
              principles of research design is emphasized throughout psychology
              course and presented in a way that will enrich your study of
              individuals as thinking, feeling, and social beings. All of the
              learning activities feed the data to a Learning Dashboard which
              the SS Coaching instructor can use to analyze information
              regarding students’ mastery of the subject matter in terms of the
              learning capability.
            </p>

            <div className="subject-card-buttons">
              <a
                href="/subject/syllabus-class-12th/syllabus-psychology-senior-secondary-nios-328"
                className="subject-btn"
              >
                View Syllabus
              </a>
              <a
                href="/subject/curriculum-12th/curriculum-psychology"
                className="subject-btn"
              >
                View Curriculum
              </a>
            </div>
          </div>
        </section>

        <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
              <a href="/subject/summary-12th/summary-computer-science">Computer Science (330) For Senior Secondary (12th)</a>
            </h2>
            <p className="subject-card-description">
              Computer Science is the study of computers and computing
              arithmetical and logical problems. We need a science of computers
              because, unlike other machines, computer science allows infinite
              solutions to the same problem. The same machine can perform many
              different tasks and the same tasks can be done equally well by
              different computers. The programme uses electronic devices, such
              as computer software and networks to store, process, transmit,
              retrieve and manipulate information. SS Coaching has a flexible
              course structure, where students can choose to study a range of
              Next-Generation Technology.
            </p>

            <div className="subject-card-buttons">
              <a
                href="/subject/syllabus-class-12th/syllabus-computer-science-senior-secondary-nios-330"
                className="subject-btn"
              >
                View Syllabus
              </a>
              <a
                href="/subject/curriculum-12th/curriculum-computer-science"
                className="subject-btn"
              >
                View Curriculum
              </a>
            </div>
          </div>
        </section>

        <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
              <a href="/subject/summary-12th/summary-sociology"> Sociology (331) For Senior Secondary (12th)</a>
            </h2>
            <p className="subject-card-description">
              Sociology is the scientific study of society: its composition,
              organization, culture, and development. It also helps us
              understand social life, social change and all social causes and
              consequences of human behavior. Sociology combines scientific
              methods with humanistic perspectives and integrates the findings
              of economics, political science, psychology, and
              history.Sociologists stress the importance of systematically
              gathering and analyzing evidence about social life to enrich our
              understanding of the social processes that drive society and
              impact on everyday life. Sociology’s broad scope and a strong
              perspective on our world make it a highly popular subject with
              NIOS students.
            </p>

            <div className="subject-card-buttons">
              <a
                href="/subject/syllabus-class-12th/syllabus-sociology-senior-secondary-nios-331"
                className="subject-btn"
              >
                View Syllabus
              </a>
              <a
                href="/subject/curriculum-12th/curriculum-sociology"
                className="subject-btn"
              >
                View Curriculum
              </a>
            </div>
          </div>
        </section>

        <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
             <a href="/subject/summary-12th/summary-painting"> Painting (332) For Senior Secondary (12th)</a>
            </h2>
            <p className="subject-card-description">
              Painting course is designed to give expression to one’s visual
              thoughts on a canvas. To develop one’s drawing skills, one will go
              through various exercises aimed at improving their skills to
              represent nature’s designs on paper.This course in SS Coaching
              introduces students to a wide range of materials, techniques, and
              concepts involving traditional painting. This will guide students
              in bringing out the creative self in a better way.
            </p>

            <div className="subject-card-buttons">
              <a
                href="/subject/syllabus-class-12th/syllabus-painting-senior-secondary-nios-332"
                className="subject-btn"
              >
                View Syllabus
              </a>
              <a
                href="/subject/curriculum-12th/curriculum-painting"
                className="subject-btn"
              >
                View Curriculum
              </a>
            </div>
          </div>
        </section>

        <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
              <a href="/subject/summary-12th/summary-mass-communication"> Mass Communication (335) For Senior Secondary (12th)</a>
            </h2>
            <p className="subject-card-description">
              The world has witnessed a phenomenal and unprecedented explosion
              in communication technology and media. Mass Communication is not
              limited to journalism solely. Mass media is a modern reality which
              covers all aspects of human life, to a great extend. A
              professional course in mass communication opens opportunities for
              a career in films & TV, publishing, public relations, journalism,
              editing, direction, filmmaking, scriptwriting, production, etc.
            </p>

            <div className="subject-card-buttons">
              <a
                href="/subject/syllabus-class-12th/syllabus-mass-communication-senior-secondary-nios"
                className="subject-btn"
              >
                View Syllabus
              </a>
              <a
                href="/subject/curriculum-12th/curriculum-mass-communication"
                className="subject-btn"
              >
                View Curriculum
              </a>
            </div>
          </div>
        </section>


            <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
              <a href="/subject/summary-12th/summary-data-entry"> Data Entry Operations (336) For Senior Secondary XIIth(12th)</a>
            </h2>
            <p className="subject-card-description">
               Data entry is the transcription of data from one form into another. This course prepare students to accurately enter data, such as survey results or demographics, which can then be used to develop marketing, advertising and sales plans. After completion of training from SS Coaching, Students can use these skills to compile data, verify its accuracy and organize it.
            </p>

            <div className="subject-card-buttons">
              <a
                href="/subject/syllabus-class-12th/syllabus-data-entry-operations-senior-secondary-nios-336"
                className="subject-btn"
              >
                View Syllabus
              </a>
              <a
                href="/subject/curriculum-12th/curriculum-data-entry"
                className="subject-btn"
              >
                View Curriculum
              </a>
            </div>
          </div>
        </section>

        <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
             <a href="/subject/summary-12th/summary-environmental-science"> Environmental Science For Senior Secondary (12th)</a>
            </h2>
            <p className="subject-card-description">
              Environmental Science is an interdisciplinary approach to the
              study of the environment, incorporating its structure and
              functioning, and human interactions with the environment.You will
              develop important scientific tools and understand how scientists
              operate in broader social and political arenas.As this suggests,
              environmental science is a huge subject, and one of immediate
              relevance to many of modern society’s most pressing challenges.
            </p>

            <div className="subject-card-buttons">
              <a
                href="/subject/syllabus-class-12th/syllabus-environmental-science-senior-secondary-nios-333"
                className="subject-btn"
              >
                View Syllabus
              </a>
              <a
                href="/subject/curriculum-12th/curriculum-environmental-science"
                className="subject-btn"
              >
                View Curriculum
              </a>
            </div>
          </div>
        </section>

        <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
               <a href="/subject/summary-12th/summary-hindi"> Hindi (301) For Senior Secondary (12th)</a>
            </h2>
            <p className="subject-card-description">
              The National Institute of Open Schooling (NIOS) has been taking
              steps for progressive use of Hindi (as the official language) in
              order to improve the provisions of the official language as per
              guidelines issued from the Government of India. SS Coaching also
              understands the importance of Hindi as a National Language and
              hence pays good attention in the development of hindi language
              among students.
            </p>

            <div className="subject-card-buttons">
              <a
                href="/subject/syllabus-class-12th/syllabus-hindi-senior-secondary-nios-301"
                className="subject-btn"
              >
                View Syllabus
              </a>
              <a
                href="/subject/curriculum-12th/curriculum-hindi"
                className="subject-btn"
              >
                View Curriculum
              </a>
            </div>
          </div>
        </section>

        <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
             <a href="/subject/summary-12th/summary-urdu"> Urdu (306) For Senior Secondary (12th)</a>
            </h2>
            <p className="subject-card-description">
              Language is vital not only to communicate thoughts and ideas but
              it also develops information, friendship, cultural ties and
              economic relationship. As for Urdu is concerned, it is a most
              popular language spoken by millions of people across the world.
              Urdu language has a rich history of hundreds of years. Urdu is
              written from right to left just like Arabic and Persian. Urdu has
              39 basic letters and 13 extra characters, all together 52 and most
              of these letters are from Arabic and a small quantity form
              Persian. It has almost all the sounds available in any other
              language spoken in the world.
            </p>

            <div className="subject-card-buttons">
              <a
                href="/subject/syllabus-class-12th/syllabus-urdu-senior-secondary-nios-306"
                className="subject-btn"
              >
                View Syllabus
              </a>
              <a
                href="/subject/curriculum-12th/curriculum-urdu"
                className="subject-btn"
              >
                View Curriculum
              </a>
            </div>
          </div>
        </section>

        <section className="subject-card">
          <div className="subject-card-image">
            <img src="/assets/images/syllabus/img1.png" alt="English subject" />
          </div>

          <div className="subject-card-content">
            <h2 className="subject-card-title">
               <a href="/subject/summary-12th/summary-sanskrit">Sanskrit (309) For Senior Secondary (12th) </a>
            </h2>
            <p className="subject-card-description">
              There are many benefits of learning Sanskrit, it is the mother of
              all languages and is the powerful language of love, wisdom,
              knowledge and joy. It is not a difficult to learn Sanskrit when
              you have a good teacher, and well crafted study materials that are
              easy to follow and engaging. SS Coaching Lucknow makes Sanskrit
              classes very easy and interesting to understand. SS Coaching makes
              sure that there is no gap between the teachers and students
              capability of teaching and understanding.
            </p>

            <div className="subject-card-buttons">
              <a
                href="/subject/syllabus-class-12th/syllabus-sanskrit-senior-secondary-nios-309"
                className="subject-btn"
              >
                View Syllabus
              </a>
              <a
                href="/subject/curriculum-12th/curriculum-sanskrit"
                className="subject-btn"
              >
                View Curriculum
              </a>
            </div>
          </div>
        </section>

        <a href="tel:+91 9935035316" className="cta-button mt-5">
          For any help related to admission in NIOS please contact SS Coaching
          on our Mobile No. +91 9935035316
        </a>
      </div>

      {/* Keyword Cluster section removed per request
      <div className="footer-park">
        <div className="container">
          <p>
            NIOS syllabus for 12th, NIOS 12th syllabus, NIOS senior secondary
            12th syllabus, National institute of open schooling syllabus Lucknow
            , Senior secondary NIOS syllabus, NIOS Subject, nios subject list,
            nios 12th subject list, nios subject list className 12, nios
            syllabus 2025, nios 12th syllabus 2025, NIOS senior secondary 12th
            syllabus 2025,NIOS Syllabus 12th 2025, NIOS New Syllabus 2025, NIOS
            Syllabus 12th 2025,
          </p>
        </div>
      </div>
      */}
    </div>
  );
}
