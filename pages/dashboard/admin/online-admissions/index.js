import Link from "next/link";
import { useEffect, useState } from "react";
import {
  FiAward, FiCheckCircle, FiCheckSquare, FiCreditCard, FiEdit3, FiFileText, FiHash, FiMapPin, FiPhone, FiShield, FiUser,
  FiInbox, FiUpload, FiChevronRight,
} from "react-icons/fi";
import { withAdminAuth } from "@/lib/withAdminAuth";
import { getCachedAdminSession, fetchAdminSession } from "@/lib/adminSession";
import DeskShell, { DESK, useStats } from "@/components/OnlineAdmission/DeskShell";
import { QUEUE_TABS, countOf } from "@/components/OnlineAdmission/queue";
import { rupee, dateOnly } from "@/components/OnlineAdmission/client";
import { Spinner, cx } from "@/components/OnlineAdmission/ui";
import d from "@/components/OnlineAdmission/Desk.module.css";

const QUEUE_ICONS = { new: FiInbox, docs: FiUpload, verify: FiCheckSquare, changes: FiEdit3, payment: FiCreditCard, nios: FiFileText, enrol: FiHash, examfee: FiAward, done: FiAward };

// One line under each stage in the work queue
const STAGE_HINT = {
  new: "Call the student, fill the form, ask for documents",
  docs: "The student is uploading the documents",
  verify: "Check and approve each document",
  changes: "Waiting for the student to fix and resend",
  payment: "Student approves the form, then pays",
  nios: "Paid. Allot the centre and fill the NIOS form",
  enrol: "Submitted to NIOS, waiting for the enrollment no.",
  done: "Enrolled. Nothing more to do",
};

const RULES = [
  "New enquiry: call the student, fill the form, choose the documents and share the file link.",
  "Payment opens after every document is approved and the student approves the form.",
  "Mark the NIOS form submitted only after a centre is allotted and the checklist is complete.",
  "Internal notes are never shown to the student.",
];

function Stat({ href, icon: Icon, label, value, sub, hot }) {
  const body = (
    <>
      <div className={d.statTop}>
        <span className={d.statLbl}>{label}</span>
        <span className={d.statIco}><Icon size={17} /></span>
      </div>
      <b>{value}</b>
      {sub && <span className={d.statSub}>{sub}</span>}
    </>
  );
  return href
    ? <Link href={href} className={cx(d.stat, hot && d.hot)}>{body}</Link>
    : <div className={d.stat}>{body}</div>;
}

export default function OnlineAdmissionsDesk() {
  const [session, setSession] = useState(() => getCachedAdminSession());
  const { stats, error } = useStats();

  useEffect(() => {
    if (!session) fetchAdminSession().then((data) => data && setSession(data));
  }, [session]);

  const firstName = (session?.name || session?.username || "").split(" ")[0];

  return (
    <DeskShell
      active="overview"
      title={firstName ? `Hello, ${firstName}` : "Online admissions"}
      sub="NIOS complete package admissions. Work the queue from left to right."
      isAdmin={stats?.is_admin}
      error={error}
    >
      {!stats ? <Spinner /> : (
        <>
          {(() => {
            const c = (k) => countOf(stats.by_status, QUEUE_TABS.find((t) => t.key === k)?.status || []);
            const action = c("new") + c("verify") + c("changes");
            const kpis = [
              { label: "Needs your action", value: action, sub: "New, to verify, changes", icon: FiInbox, href: `${DESK}/applications?tab=${c("new") ? "new" : "verify"}`, hot: action > 0 },
              { label: "Open files with you", value: stats.mine, sub: "Assigned to you", icon: FiUser, href: `${DESK}/applications?tab=all&mine=1` },
              { label: "Awaiting payment", value: c("payment"), sub: "Verified, not paid yet", icon: FiCreditCard, href: `${DESK}/applications?tab=payment` },
              { label: "Fees received", value: rupee(stats.revenue), sub: "Package fees, all time", icon: FiCheckCircle },
            ];
            return (
              <div className={d.kpis}>
                {kpis.map((k) => {
                  const inner = (
                    <>
                      <span className={d.kpiIco}><k.icon size={16} /></span>
                      <span className={d.kpiTxt}>
                        <span className={d.kpiLbl}>{k.label}</span>
                        <b>{k.value}</b>
                        <small>{k.sub}</small>
                      </span>
                    </>
                  );
                  return k.href
                    ? <Link key={k.label} href={k.href} className={cx(d.kpi, k.hot && d.kpiHot)}>{inner}</Link>
                    : <div key={k.label} className={d.kpi}>{inner}</div>;
                })}
              </div>
            );
          })()}

          <div className={d.ovSplit}>
            <div className={d.ovCard}>
              <div className={d.ovHead}>
                <h3>Work queue</h3>
                <span>Stages in order. Click one to open its files</span>
              </div>
              <div>
                {QUEUE_TABS.slice(0, 8).map((t, i) => {
                  const n = countOf(stats.by_status, t.status);
                  const hot = ["new", "verify", "changes"].includes(t.key) && n > 0;
                  const Icon = QUEUE_ICONS[t.key];
                  return (
                    <Link key={t.key} href={`${DESK}/applications?tab=${t.key}`} className={cx(d.qRow, hot && d.qHot)}>
                      <span className={d.qNo}>{i + 1}</span>
                      <span className={d.qIco}><Icon size={15} /></span>
                      <span className={d.qTxt}>
                        <b>{t.label}</b>
                        <small>{STAGE_HINT[t.key]}</small>
                      </span>
                      {hot && <span className={d.badge}>Needs action</span>}
                      <span className={cx(d.qCount, !n && d.qZero)}>{n}</span>
                      <FiChevronRight className={d.qArrow} size={16} />
                    </Link>
                  );
                })}
              </div>
            </div>
            <div className={d.ovCard}>
              <div className={d.ovHead}><h3>Desk rules</h3></div>
              <ol className={d.ovRules}>
                {RULES.map((r) => <li key={r}>{r}</li>)}
              </ol>
            </div>
          </div>
        </>
      )}
    </DeskShell>
  );
}

export const getServerSideProps = withAdminAuth(async () => ({ props: {} }), { feature: "online-admissions" });
