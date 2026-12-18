// Public course detail (/nios-courses/course/<id>), opened from the course cards
// for visitors who are not signed in. Same detail view as the student dashboard;
// sign-in is asked only on Buy Now / Enroll.
import { useEffect } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Header from "@/components/header/Header";
import Offcanvas from "@/components/header/Offcanvas";
import BranchContactCanvas from "@/components/header/BranchContactCanvas";
import Footer from "@/components/footer/Footer";
import { CourseDetailPage } from "@/pages/student/dashboard";

export default function PublicCourse() {
  const router = useRouter();
  const { id } = router.query;

  // Already signed in: show it inside the dashboard, where Start Learning works
  useEffect(() => {
    if (id && localStorage.getItem("studentToken")) {
      router.replace(`/student/dashboard?tab=courses&detailId=${id}`);
    }
  }, [id, router]);

  const back = () => (window.history.length > 1 ? router.back() : router.push("/"));

  return (
    <>
      <Head>
        <title>NIOS Online Course | SS Coaching</title>
      </Head>
      <Header />
      <Offcanvas />
      <BranchContactCanvas />
      <main style={{ background: "#f6f7fb", padding: "24px 0 48px" }}>
        <div className="container">
          {id && (
            <CourseDetailPage
              courseId={id}
              onBack={back}
              onEnrolled={() => router.push(`/student/dashboard?tab=courses&detailId=${id}`)}
              onOpenPlayer={(cid) => router.push(`/student/dashboard?tab=courses&courseId=${cid}`)}
            />
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

// Rendered per request: the site header reads the path
export async function getServerSideProps() {
  return { props: {} };
}
