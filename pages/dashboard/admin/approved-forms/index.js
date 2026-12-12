// Approved forms (read only): admission forms the student has approved,
// with who filled and sent each one, and when. Sub-admins see the same list
// in the "Approved forms" tab of Online admissions (their own files only).
import { withAdminAuth } from "@/lib/withAdminAuth";
import ApprovedShell from "@/components/OnlineAdmission/ApprovedShell";
import ApprovedList from "@/components/OnlineAdmission/ApprovedList";

export default function ApprovedForms() {
  return (
    <ApprovedShell title="Approved forms">
      <ApprovedList />
    </ApprovedShell>
  );
}

export const getServerSideProps = withAdminAuth(async () => ({ props: {} }), { feature: "online-admissions" });
