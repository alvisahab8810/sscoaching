import Footer from "@/components/footer/Footer";
import BranchContactCanvas from "@/components/header/BranchContactCanvas";
import Header from "@/components/header/Header";
import Offcanvas from "@/components/header/Offcanvas";
import Head from "next/head";
import Link from "next/link";

export default function SyllabusSanskritSecondaryNIOS() {
  return (
    <>
      <Head>
        <title>Syllabus Of Sanskrit (209) In NIOS for Secondary Education</title>
        <meta
          name="description"
          content="Sanskrit Course for 10th class Secondary Education NIOS Board. Get all the details about the Sanskrit subject of 10th standard from the NIOS board."
        />
        {/* old keywords: NIOS syllabus for senior secondary, Sanskrit question paper of NIOS, NIOS sanskrit syllabus, Distance sanskrit education, Open schooling, Open institute of open schooling, NIOS sanskrit board syllabus, Open school of learning, Sanskrit language courses, NIOS sanskrit courses offered, Vocational sanskrit courses, Sanskrit senior class notes, NIOS institute, Short term sanskrit courses in lucknow, Institute of open schooling, NIOS sample paper, Open national school, Open school lucknow, Open school result 10th class, NIOS contact, NIOS sample papers, NIOS vocational courses, NIOS sanskrit question paper. */}
        <meta
          name="keywords"
          content="NIOS syllabus for senior secondary, Sanskrit question paper of NIOS, NIOS sanskrit syllabus, Distance sanskrit education, Open schooling, Open institute of open schooling, NIOS sanskrit board syllabus, Open school of learning, Sanskrit language courses, NIOS sanskrit courses offered"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <section className="home-page-area syllabus-nios1">
        <Header />
        <Offcanvas />
               <BranchContactCanvas/>
        

        <div className="syllabus-nios">
          <div className="container">

          

            {/* Page Heading */}
            <h1 className="nios-125h-senior-hero-title">
              Syllabus Sanskrit Secondary NIOS
            </h1>

            {/* Book 1 */}
            <div className="spacer-area">
              <h3 className="nios-125h-senior-hero-title">Book 1</h3>
              <ul className="chapter-list">
                <li>पाठ 1. सुभाषितानि (172 KB)</li>
                <li>पाठ 2. प्रेरणा (143 KB)</li>
                <li>पाठ 3. राष्ट्रं रक्षामः (136 KB)</li>
                <li>पाठ 4. कस्तुरी च मृगः? (127 KB)</li>
                <li>पाठ 5. प्राणाय शरणम् (165 KB)</li>
                <li>पाठ 6. वृद्धोपदेशः विनयस्य (141 KB)</li>
                <li>पाठ 7. अयोध्या प्रत्यागमनम् (163 KB)</li>
                <li>पाठ 8. तिरुक्कुरलस्य लोचनम् (131 KB)</li>
                <li>पाठ 9. भारतीयसंस्कृतिः (175 KB)</li>
                <li>पाठ 10. श्रमफलम् (151 KB)</li>
                <li>पाठ 11. सन्तोषः परमं सुखम् (125 KB)</li>
                <li>प्रारम्भिक पाठः (117 KB)</li>
                <li>पाठ्यक्रमः (32 KB)</li>
                <li>अनुक्रमणिका – पुस्तक-1 (22 KB)</li>
                <li>फीडबैक फॉर्म (19 KB)</li>
              </ul>
            </div>

            {/* Book 2 */}
            <div className="spacer-area">
              <h3 className="nios-125h-senior-hero-title">Book 2</h3>
              <ul className="chapter-list">
                <li>पाठ 12. पत्र – व्यावहारिक संवाद (114 KB)</li>
                <li>पाठ 13. कर्तव्याणि हि साधूनाम् (118 KB)</li>
                <li>पाठ 14. शरीरमाद्यं खलु धर्मसाधनम् (81 KB)</li>
                <li>पाठ 15. ईशः कः अस्ति (87 KB)</li>
                <li>पाठ 16. गीतासारः (84 KB)</li>
                <li>पाठ 17. स्वच्छतायाः महत्वम् (91 KB)</li>
                <li>पाठ 18. कर्तव्यनिष्ठा (79 KB)</li>
                <li>पाठ 19. राष्ट्रे धर्मस्य स्थानम् (119 KB)</li>
                <li>पाठ 20. संस्काराः (95 KB)</li>
                <li>पाठ 21. तेजसा हि व्रतं साध्यते (88 KB)</li>
                <li>पाठ 22. पर्यावरणम् (73 KB)</li>
                <li>प्रारम्भिक पाठः (116 KB)</li>
                <li>पाठ्यक्रमः (32 KB)</li>
                <li>अनुक्रमणिका II & III (पुस्तक-2) (29 KB)</li>
                <li>प्रश्न-पत्र संरचना (11 KB)</li>
                <li>आदर्श प्रश्न-पत्र (104 KB)</li>
              </ul>
            </div>

          </div>
        </div>

        <Footer />
      </section>
    </>
  );
}
