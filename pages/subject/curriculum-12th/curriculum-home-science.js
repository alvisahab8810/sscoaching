import Footer from "@/components/footer/Footer";
import BranchContactCanvas from "@/components/header/BranchContactCanvas";
import Header from "@/components/header/Header";
import Offcanvas from "@/components/header/Offcanvas";
import Head from "next/head";

export default function SyllabusHomeScienceSeniorNIOS() {
  return (
    <>
      <Head>
        <title>
          Home Science (321) Senior Secondary (12th) Curriculum NIOS | SS Coaching
        </title>
        {/* old description: SS Coaching NIOS Center in Lucknow, Provides form filling for admission in NIOS Board (National Institute of Open Schooling) as well as NIOS Coaching Classes, Syllabus and Tuition for 10th (secondary) & 12th (senior secondary) Students. Contact us for all inquiries related to NIOS Board in Lucknow */}
        <meta
          name="description"
          content="NIOS Senior Secondary (12th) Home Science (321) curriculum: modules, practicals and marks scheme, with study guidance and coaching from SS Coaching, Lucknow."
        />
        {/* old keywords: NIOS exam centre registration, NIOS Study Centre Contact Number, nios head office contact number, nios regional centre list, nios contact number, NIOS Study Centre List, NIOS Coaching in Lucknow, NIOS admission Lucknow, */}
        <meta
          name="keywords"
          content="NIOS exam centre registration, NIOS Study Centre Contact Number, nios head office contact number, nios regional centre list, nios contact number, NIOS Study Centre List, NIOS Coaching in Lucknow, NIOS admission Lucknow"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <section className="home-page-area syllabus-nios1">
        <Header />
        <Offcanvas />
               <BranchContactCanvas/>
        

        <div className="syllabus-nios">
          <div className="container">
            {/* ================= PAGE TITLE ================= */}
            <h1 className="nios-125h-senior-hero-title">
              Curriculum Home Science Senior Secondary NIOS
            </h1>

            <h2>
              <span className="nios-125h-senior-highlight">
                HOME SCIENCE (321)
              </span>
            </h2>

            {/* ================= RATIONALE ================= */}
            <h3 className="nios-125h-senior-hero-title">1. RATIONALE</h3>

            <p>
              Home Science is a subject which promotes understanding of each of
              the home with necessary scientific basis and provides essential
              knowledge to face the changing ways of life. An attempt has been
              made to develop a course by adopting an integrated approach
              towards the application of science, technology and humanities in
              areas like resource management.
            </p>

            <p>
              Keeping in mind the fact that the Senior Secondary stage could be
              the terminal point of study for most learners, this course not
              only better equips them to deal with problems on the home front
              but also offers information on advanced vocational streams for
              those who decide to pursue a career.
            </p>

            {/* ================= OBJECTIVES ================= */}
            <h3 className="nios-125h-senior-hero-title">2. OBJECTIVES</h3>

            <ul className="chapter-list">
              <li>
                Develop a scientific approach through application of science
                and technology in everyday living.
              </li>
              <li>
                Promote awareness of ill-effects of environmental degradation
                on human lives.
              </li>
              <li>
                Explain principles and techniques to handle problems in middle
                childhood and adolescence.
              </li>
              <li>Impart advanced knowledge of textiles.</li>
              <li>Explain the need and basis of therapeutic nutrition.</li>
            </ul>

            {/* ================= DISTRIBUTION OF MARKS ================= */}
            <h3 className="nios-125h-senior-hero-title">
              3. DISTRIBUTION OF MARKS
            </h3>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Module</th>
                    <th>Marks</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Resource Management</td>
                    <td>16</td>
                  </tr>
                  <tr>
                    <td>Development in Middle Childhood</td>
                    <td>16</td>
                  </tr>
                  <tr>
                    <td>Fabric Science</td>
                    <td>16</td>
                  </tr>
                  <tr>
                    <td>Food and Nutrition</td>
                    <td>16</td>
                  </tr>
                  <tr>
                    <td>Optional Module</td>
                    <td>16</td>
                  </tr>
                  <tr>
                    <td><strong>Theory</strong></td>
                    <td><strong>80</strong></td>
                  </tr>
                  <tr>
                    <td>Practical</td>
                    <td>20</td>
                  </tr>
                  <tr>
                    <td><strong>Total</strong></td>
                    <td><strong>100</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>

            <br />

            {/* ================= COURSE DESCRIPTION ================= */}
            <h3 className="nios-125h-senior-hero-title">
              4. COURSE DESCRIPTION
            </h3>

            <p>
              The course has been divided into two parts: the CORE modules and
              some OPTIONAL modules. The core modules comprise four in number
              and impart knowledge and information essential for all learners.
              These are compulsory for all students. There are three optional
              modules out of which the students have to choose and study any
              one module.
            </p>

            {/* ================= CORE MODULES ================= */}
            <h3 className="nios-125h-senior-hero-title">CORE MODULES</h3>

            {/* ================= 4.1 ================= */}
            <h4>4.1 RESOURCE MANAGEMENT</h4>

            <p>
              This module is designed to familiarize the learner with the
              concept of conservation of energy, maintaining ethics at work,
              developing skills in money management, and effective use of
              space and time to maximize output.
            </p>

            <h5>4.1.1 Scope of Home Science</h5>
            <ul className="chapter-list">
              <li>Need</li>
              <li>Scope</li>
              <li>Employment opportunities</li>
            </ul>

            <h5>4.1.2 Consumer Education</h5>
            <ul className="chapter-list">
              <li>Definition</li>
              <li>Problems faced</li>
              <li>Consumer Protection Act</li>
              <li>Consumer redressal</li>
            </ul>

            <h5>4.1.3 Work Ethics</h5>
            <ul className="chapter-list">
              <li>Meaning and importance</li>
              <li>Competence and work ethics</li>
            </ul>

            <h5>4.1.4 Income Management</h5>
            <ul className="chapter-list">
              <li>Definition</li>
              <li>Recording income and expenditure</li>
              <li>Supplementing income</li>
            </ul>

            <h5>4.1.5 Savings and Investment</h5>
            <ul className="chapter-list">
              <li>Importance and methods of saving</li>
              <li>Agencies of investment</li>
              <li>Financing agencies</li>
            </ul>

            <h5>4.1.6 Work Organisation</h5>
            <ul className="chapter-list">
              <li>Meaning and need</li>
              <li>Principles of work simplification</li>
              <li>Time and energy management</li>
            </ul>

            <h5>4.1.7 Space Organisation</h5>
            <ul className="chapter-list">
              <li>Meaning and need</li>
              <li>Space of work simplification</li>
              <li>Space organization and aesthetics</li>
            </ul>

            <h5>4.1.8 Energy and Conservation</h5>
            <ul className="chapter-list">
              <li>Meaning and need</li>
              <li>Areas where energy can be conserved – home and workplace</li>
              <li>Non-conventional sources of energy</li>
            </ul>

            <h5>4.1.9 Environment Management</h5>
            <ul className="chapter-list">
              <li>Environmental degradation and effects on man</li>
              <li>Creating an eco-friendly environment</li>
            </ul>




            {/* ================= 4.2 ================= */}
<h4>4.2 DEVELOPMENT IN MIDDLE CHILDHOOD</h4>

<p>
  This module gives information about the growth and development of children
  and adolescents and the factors influencing the same. It also sensitizes
  the student to the situation of the child in India.
</p>

<h5>4.2.1 Growth and Development in Middle Childhood</h5>
<ul className="chapter-list">
  <li>
    Characteristics of physical, motor, socio-emotional, cognitive and language
    development
  </li>
  <li>Role of peers</li>
  <li>Socialization at school</li>
</ul>

<h5>4.2.2 Adolescence</h5>
<ul className="chapter-list">
  <li>
    Characteristics of physical, motor, socio-emotional, cognitive and language
    development
  </li>
  <li>Self concept</li>
  <li>Developmental tasks</li>
  <li>Sex education at school</li>
  <li>Problems faced by adolescents</li>
</ul>

<h5>4.2.3 Special Issues in Child Development</h5>
<ul className="chapter-list">
  <li>Position and role of girl child</li>
  <li>Juvenile delinquency</li>
  <li>Child labour</li>
  <li>Major physical disabilities</li>
  <li>Socio-economic disadvantaged children</li>
</ul>

<hr />

{/* ================= 4.3 ================= */}
<h4>4.3 FABRIC SCIENCE</h4>

<p>
  This module aims at familiarizing the reader with the basic properties of
  fibers, yarns and fabrics available in the market, selection of fabrics for
  various end uses, and creation of designs through weaves, finishes, colours
  and dyes. It also provides essential information on care and maintenance of
  clothes.
</p>

<h5>4.3.1 Introduction to Fabric Science</h5>
<ul className="chapter-list">
  <li>Definition and scope</li>
  <li>Fibre – definition and classification</li>
  <li>Properties of fibers</li>
</ul>

<h5>4.3.2 Yarns</h5>
<ul className="chapter-list">
  <li>Definition and terminology</li>
  <li>Yarn processing</li>
  <li>Yarn types</li>
  <li>Textured yarns</li>
</ul>

<h5>4.3.3 Fabric Construction</h5>
<ul className="chapter-list">
  <li>Meaning</li>
  <li>Techniques of fabric construction</li>
  <li>Weaving – process and designing</li>
  <li>Knitting</li>
  <li>Weaving vs knitting</li>
</ul>

<h5>4.3.4 Textile Finishes</h5>
<ul className="chapter-list">
  <li>
    Definition, importance and classification of finishes – routine and special
  </li>
  <li>Finishing with colour</li>
  <li>Printing, tie and dye, batik</li>
</ul>

<h5>4.3.5 Selection of Textiles and Clothing</h5>
<ul className="chapter-list">
  <li>Labels and marketing</li>
  <li>Malpractices</li>
  <li>Judging quality of textile products</li>
  <li>Selection of fabrics for different end uses</li>
  <li>Selection of clothing for different age groups</li>
</ul>

<h5>4.3.6 Care and Maintenance</h5>
<ul className="chapter-list">
  <li>Need</li>
  <li>General principles</li>
  <li>Storage of clothes</li>
</ul>

<hr />

{/* ================= 4.4 ================= */}
<h4>4.4 FOOD AND NUTRITION</h4>

<p>
  This module gives useful information about foods, their functions, nutrients
  and their requirements. It equips learners to plan adequate meals and modify
  diets to suit common disease conditions.
</p>

<h5>4.4.1 You and Your Food</h5>
<ul className="chapter-list">
  <li>Definition of food</li>
  <li>Functions of food</li>
  <li>Food groups</li>
</ul>

<h5>4.4.2 Nutrition</h5>
<ul className="chapter-list">
  <li>Definition</li>
  <li>Nutrients – functions and sources</li>
  <li>
    Nutrient requirements – RDI based on household measures and food groups
  </li>
</ul>

<h5>4.4.3 Adequate Meals</h5>
<ul className="chapter-list">
  <li>Balanced diet</li>
  <li>Need for meal planning</li>
  <li>Factors affecting meal planning</li>
  <li>Meals for various age groups</li>
  <li>Modification of family meals</li>
  <li>Hygienic food handling</li>
</ul>

<h5>4.4.4 Nutritional Status and Health</h5>
<ul className="chapter-list">
  <li>Malnutrition</li>
  <li>Assessing nutritional status</li>
  <li>Height and weight</li>
  <li>Diet and nutrient intake</li>
  <li>
    Deficiency disorders – anemia, PEM, vitamin A deficiency and iodine
    deficiency
  </li>
  <li>
    Ongoing governmental and non-governmental nutrition programmes
  </li>
</ul>

<h5>4.4.5 Nutritional Care of Sick in Family</h5>
<ul className="chapter-list">
  <li>Need for special care</li>
  <li>Diet modification</li>
  <li>
    Diet in common diseases – diarrhea, constipation, fever, jaundice, high
    blood pressure and diabetes
  </li>
  <li>
    Diet in nutrition-related problems – PEM, anemia, vitamin A deficiency and
    obesity
  </li>
</ul>

<h5>4.4.6 Purchase and Storage of Food</h5>
<ul className="chapter-list">
  <li>Selection of food</li>
  <li>Food spoilage</li>
  <li>Methods of storage</li>
</ul>

<h5>4.4.7 Food Preservation</h5>
<ul className="chapter-list">
  <li>General principles of preservation</li>
  <li>Preservation at home</li>
</ul>

<hr />

{/* ================= 4.5 ================= */}
<h4>4.5 A. COMMUNITY NUTRITION</h4>

<h5>Rationale</h5>
<p>
  The future of a country depends on the state of health of its population. One has to understand the significance of good health of a community with reference to national development. This module will bring awareness of the common nutritional problems facing India and at the same time describe the various methods used to assess the ongoing nutritional programmes in the community. The modules will give sufficient knowledge on planning and conduction nutrition education programmes in a community.
</p>

<h5>4.5.1 Nutritional Status – Its Assessment</h5>
<ul className="chapter-list">
  <li>Methods of assessment</li>
  <li>Anthropometry</li>
  <li>Clinical methods</li>
  <li>Diet survey</li>
</ul>

<h5>4.5.2 Nutrition Education Methods</h5>

<h5>4.5.3 Major Nutrition Problems in India</h5>
<ul className="chapter-list">
  <li>
    Extent of nutrition problems – energy deficiency, PEM, anemia, vitamin A,
    B and iodine deficiency, fluoride toxicity and obesity
  </li>
  <li>Government programmes and policies</li>
</ul>


<h4>4.4 B. HOME HASED CARE FOR UNDER FIVES</h4>

<h5>RATIONALE</h5>
<p>
  This module will provide the essential knowledge for providing services to the
  under fives short periods, from the home itself. It will enable the reader to
  work efficiently at a day care centre / blawadi / home tutorial programme. It
  is also partly aimed at developing parenting skills in the young readers.
</p>

<h5>4.5.1 MEANING, NEEDS, OBJECTIVES</h5>
<ul className="chapter-list">
  <li>meaning of home based care</li>
  <li>need-working parents / nuclear families</li>
  <li>
    objectives – safe Physical environment / stimulating activities / learning
    opportunities / preparation for school.
  </li>
</ul>

<h5>4.5.2 REQUIREMENTS / ESSENTIALS</h5>
<ul className="chapter-list">
  <li>organizing and preparing available space</li>
  <li>equipment</li>
  <li>play materials</li>
  <li>safety / first aid</li>
</ul>

<h5>4.5.3 ORGANIZING ACTIVITIES</h5>
<ul className="chapter-list">
  <li>creative activities</li>
  <li>
    preparing and using learning materials - materials from environment
  </li>
</ul>

<h5>4.5.4 NUTRITIOUS MEALS</h5>
<ul className="chapter-list">
  <li>creating nutritious snacks</li>
  <li>developing proper eating habits</li>
</ul>

<h5>4.5.5 ACCOUNTS</h5>
<ul className="chapter-list">
  <li>setting up and starting the service</li>
  <li>records / costing / account knowledge</li>
</ul>

<hr />

<h4>4.5 C. LAUNDRY SERVICE</h4>

<h5>RATIONALE</h5>
<p>
  This module will equip the readers with the skill to launder various type of
  fabrics and use the appropriate procedures as required. Learners will be in a
  position to provide professional services and set up their own units if
  required.
</p>

<h5>4.5.1 FABRICS AND LAUNDRY</h5>
<ul className="chapter-list">
  <li>
    properties related to care and maintenance of – cotton, silk , wool,
    synthetics.
  </li>
</ul>

<h5>4.5.2 CLEAN EARS AND LAUNDRY AUXILIARIES</h5>
<ul className="chapter-list">
  <li>
    characteristics, function and uses of soaps, detergent, blues, starchiest.
  </li>
</ul>

<h5>4.5.3 STAIN REMOVAL</h5>
<ul className="chapter-list">
  <li>identifying stains</li>
  <li>methods of removal</li>
</ul>

<h5>4.5.4 WASHING AND FINISHING</h5>
<ul className="chapter-list">
  <li>washing of cotton, silk, wool, synthetics</li>
  <li>
    special treatment given to heavy, light, delicate fabrics
  </li>
  <li>dirty articles</li>
</ul>

<h5>4.5.5 CLOTH MAINTENANCE</h5>
<ul className="chapter-list">
  <li>ironing</li>
  <li>pressing</li>
  <li>folding</li>
  <li>
    for collection, washing, drying, ironing and holding
  </li>
</ul>

<h5>4.5.6 SETTING UP A UNIT</h5>
<ul className="chapter-list">
  <li>setting up and starting the service</li>
</ul>

<hr />

<h3 className="nios-125h-senior-hero-title">
  LIST OF PRACTICALS
</h3>

<ul className="chapter-list">
  <li>
    To prepare a label depicting each of the following marks of
    standardization: i) ISI ii) FPO iii) agmark.
  </li>
  <li>
    To fill various forms at a bank: i) cheques ii) pay in slip iii)
    withdrawal form.
  </li>
  <li>
    To study the resource use pattern of various family members at your home.
  </li>
  <li>
    To list habits of members of your family and neighbors which degrade the
    environment and suggest ways to conserve it.
  </li>
  <li>
    To identify the discriminations against a girl child (if any) in your
    family and find justifications for the same.
  </li>
  <li>
    To identify a child labourer in your locality and develop a profile of the
    child.
  </li>
  <li>
    To identify a child with special needs and study the family’s efforts in
    his/her achieving independence.
  </li>
  <li>
    To develop a questionnaire to study a family’s efforts in helping an
    adolescent achieve the developmental tasks.
  </li>
  <li>
    To identify various types of fibers using: i) burning test ii) visual
    inspection.
  </li>
  <li>
    To find out the thread count of different types of fabrics.
  </li>
  <li>
    To tie and dye a cotton fabric using various methods of typing.
  </li>
  <li>
    To remove the following stains from white cotton fabrics: i) curry ii)
    blood iii) mud iv) ink v) tea/coffee.
  </li>
  <li>
    To prepare simple dishes using the following methods of food enrichment i)
    combination ii) fermentation iii) germination.
  </li>
  <li>
    To study the nutritional intake and its effect on the nutritional status of
    a family by maintaining a food dairy.
  </li>
  <li>
    To study the programme at a play center to determine the center’s role in:
    i) socio-emotional development ii) physically motor development iii)
    cognitive development.
  </li>
  <li>
    To develop a plan to set up a laundry unit to provide door-to-door service
    in: i) rural area ii) area with government flats iii) posh society.
  </li>
</ul>





            <a
              href="tel:9935035316"
              className="cta-button cta-button1"
            >
              For admission guidance in NIOS Home Science, contact SS Coaching
              on +91 9935035316
            </a>
          </div>
        </div>

        <Footer />
      </section>
    </>
  );
}
