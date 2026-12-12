// "Approved forms" tab of the desk: forms approved by the student, read only.
// A sub-admin sees only the files they handle; the main admin sees all.
import { withAdminAuth } from "@/lib/withAdminAuth";
import DeskShell, { useStats } from "@/components/OnlineAdmission/DeskShell";
import ApprovedList from "@/components/OnlineAdmission/ApprovedList";

export default function DeskApproved() {
  const { stats, error } = useStats();
  return (
    <DeskShell active="approved" title="Approved forms" sub="Forms filled by our team and approved by the student. View and print only."
      isAdmin={stats?.is_admin} error={error}>
      <ApprovedList showHeader={false} />
    </DeskShell>
  );
}

export const getServerSideProps = withAdminAuth(async () => ({ props: {} }), { feature: "online-admissions" });
