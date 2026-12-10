// Online admission team (main admin only): who gets new enquiries in the
// rotation, and each person's numbers. Separate from the sales team.
import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { toast } from "sonner";
import { FiCheckCircle, FiChevronRight, FiCreditCard, FiInbox, FiUsers } from "react-icons/fi";
import { withAdminAuth } from "@/lib/withAdminAuth";
import DeskShell, { DESK, useStats } from "@/components/OnlineAdmission/DeskShell";
import { api, rupee } from "@/components/OnlineAdmission/client";
import { Pill, Spinner, cx } from "@/components/OnlineAdmission/ui";
import a from "@/components/OnlineAdmission/App.module.css";
import d from "@/components/OnlineAdmission/Desk.module.css";

const COLS = [
  { key: "new", label: "New" },
  { key: "working", label: "Docs / verify" },
  { key: "payment", label: "Payment due" },
  { key: "done", label: "Admissions" },
  { key: "cancelled", label: "Cancelled" },
];

const initialsOf = (name) => (name || "?").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

function Switch({ on, disabled, onChange, children }) {
  return (
    <button type="button" role="switch" aria-checked={on} className={d.tSwitch} disabled={disabled}
      onClick={(e) => { e.stopPropagation(); onChange(!on); }}>
      <span className={d.tTrack} />
      {children}
    </button>
  );
}

export default function DeskTeam() {
  const router = useRouter();
  const { stats, error } = useStats();
  const [t, setT] = useState(null);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const [size, setSize] = useState("");

  useEffect(() => {
    if (stats?.is_admin) api("GET", "/staff/team").then((r) => { setT(r); setSize(String(r.rotation.batchSize)); }).catch(setErr);
  }, [stats?.is_admin]);

  const put = async (body, msg) => {
    setBusy(true);
    try {
      const r = await api("PUT", "/staff/team", body);
      setT(r);
      setSize(String(r.rotation.batchSize));
      if (msg) toast.success(msg);
    } catch (e) {
      toast.error(e.message);
      if (t) setSize(String(t.rotation.batchSize));
    }
    setBusy(false);
  };

  const saveSize = (n) => {
    const v = Math.min(500, Math.max(1, Math.round(Number(n)) || 1));
    setSize(String(v));
    if (v !== t.rotation.batchSize) put({ batch_size: v }, `Each person now gets ${v} enquiries in a row`);
  };

  const files = (who) => `${DESK}/applications?tab=all&who=${who}`;
  const notAdmin = stats && !stats.is_admin;
  const rot = t?.rotation;
  const inRot = t ? t.members.filter((m) => m.in_rotation && m.active) : [];
  const others = t ? t.members.filter((m) => !(m.in_rotation && m.active)) : [];
  const sum = (k) => (t ? t.members.reduce((n, m) => n + (m.numbers[k] || 0), 0) + (t.others?.[k] || 0) + (t.unassigned?.[k] || 0) : 0);
  const num = (v, cls) => <td className={cx(d.n, !v && d.tZero, cls)}>{v ? v.toLocaleString("en-IN") : "0"}</td>;

  const row = (m) => (
    <tr key={m.id} className={cx(d.click, !(m.in_rotation && m.active) && !m.numbers.total && d.tOff)} tabIndex={0}
      onClick={() => router.push(files(m.id))} onKeyDown={(e) => e.key === "Enter" && router.push(files(m.id))}>
      <td>
        <div className={d.who}>
          <span className={d.ini}>{initialsOf(m.name)}</span>
          <div style={{ minWidth: 0 }}>
            <b>{m.name}</b> {!m.active && <Pill tone="warn">Inactive</Pill>}
            {rot.current?.id === m.id && rot.enabled && <> <Pill tone="navy">Taking now</Pill></>}
            <div className={cx(a.small, a.muted)}>{[m.username, m.phone].filter(Boolean).join(" · ")}</div>
          </div>
        </div>
      </td>
      <td>
        <Switch on={m.in_rotation} disabled={busy || (!m.active && !m.in_rotation)}
          onChange={(on) => put({ member: m.id, in_rotation: on }, on ? `${m.name} now gets new enquiries` : `${m.name} removed from the rotation`)} />
      </td>
      {COLS.map((c) => <Fragment key={c.key}>{num(m.numbers[c.key], c.key === "done" && m.numbers.done ? d.tDone : null)}</Fragment>)}
      {num(m.numbers.fees ? rupee(m.numbers.fees) : 0)}
      <td style={{ width: 28 }}><FiChevronRight className={a.muted} /></td>
    </tr>
  );

  return (
    <DeskShell active="team" title="Admission team" sub="Who gets new online admission enquiries, and how each person is doing." isAdmin={stats?.is_admin} error={error || err}>
      {notAdmin ? <div className={a.empty}>Only the main admin can manage the team.</div> : !t ? <Spinner /> : (
        <>
          <div className={d.kpis}>
            {[
              { label: "In rotation", value: `${inRot.length} of ${t.members.length}`, sub: "Get new enquiries", icon: FiUsers },
              { label: "Unassigned enquiries", value: t.unassigned.new, sub: "Open them to assign", icon: FiInbox, href: `${DESK}/applications?tab=new&who=none`, hot: t.unassigned.new > 0 },
              { label: "Admissions done", value: sum("done"), sub: "Paid and later, whole team", icon: FiCheckCircle },
              { label: "Fees collected", value: rupee(sum("fees")), sub: "Package fees, whole team", icon: FiCreditCard },
            ].map((k) => {
              const inner = (
                <>
                  <span className={d.kpiIco}><k.icon size={16} /></span>
                  <span className={d.kpiTxt}><span className={d.kpiLbl}>{k.label}</span><b>{k.value}</b><small>{k.sub}</small></span>
                </>
              );
              return k.href
                ? <Link key={k.label} href={k.href} className={cx(d.kpi, k.hot && d.kpiHot)}>{inner}</Link>
                : <div key={k.label} className={d.kpi}>{inner}</div>;
            })}
          </div>

          <div className={d.tSet}>
            <div className={d.tSetCell}>
              <span className={d.tSetLbl}>Auto-assign</span>
              <Switch on={rot.enabled} disabled={busy}
                onChange={(on) => put({ enabled: on }, on ? "Rotation switched on" : "Rotation switched off")}>
                {rot.enabled ? "On" : "Off"} <small>{rot.enabled ? "new enquiries go in turn" : "new enquiries stay unassigned"}</small>
              </Switch>
            </div>
            <div className={d.tSetCell}>
              <span className={d.tSetLbl}>Enquiries per turn</span>
              <div className={d.tStep}>
                <button type="button" disabled={busy} onClick={() => saveSize(Number(size) - 1)} aria-label="Less">-</button>
                <input type="number" min={1} max={500} value={size} disabled={busy}
                  onChange={(e) => setSize(e.target.value)} onBlur={() => saveSize(size)}
                  onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
                <button type="button" disabled={busy} onClick={() => saveSize(Number(size) + 1)} aria-label="More">+</button>
              </div>
            </div>
            <div className={d.tSetCell}>
              <span className={d.tSetLbl}>Turn order</span>
              {!inRot.length ? (
                <span className={d.tEmpty}>Nobody yet. Switch on "Rotation" for the people who should get new enquiries.</span>
              ) : (
                <div className={d.tOrder}>
                  {inRot.map((m, i) => {
                    const on = rot.enabled && rot.current?.id === m.id;
                    return (
                      <span key={m.id} className={cx(d.tChip, on && d.tChipOn)}>
                        <i>{i + 1}</i>{m.name}
                        {on ? <em>{rot.current.count}/{rot.batchSize}</em> : rot.enabled && rot.next?.id === m.id ? <em>next</em> : null}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className={cx(d.lcard, d.tTable)}>
            {!t.members.length ? (
              <div className={d.lempty}>
                No sub-admin has the Online Admissions permission yet. Give it on the{" "}
                <Link href="/dashboard/admin/sub-admins">Sub-admins</Link> page, then add them to the rotation here.
              </div>
            ) : (
              <div className={d.ltable}>
                <table className={d.list}>
                  <thead>
                    <tr>
                      <th>Team member</th>
                      <th>Rotation</th>
                      {COLS.map((c) => <th key={c.key} className={d.n}>{c.label}</th>)}
                      <th className={d.n}>Fees</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {!!inRot.length && <tr className={d.tGroup}><td colSpan={COLS.length + 4}>Getting new enquiries ({inRot.length})</td></tr>}
                    {inRot.map(row)}
                    {!!others.length && <tr className={d.tGroup}><td colSpan={COLS.length + 4}>Not in rotation ({others.length})</td></tr>}
                    {others.map(row)}
                    <tr className={d.tGroup}><td colSpan={COLS.length + 4}>Not assigned</td></tr>
                    <tr className={d.click} tabIndex={0} onClick={() => router.push(files("none"))} onKeyDown={(e) => e.key === "Enter" && router.push(files("none"))}>
                      <td>
                        <div className={d.who}>
                          <span className={d.ini} style={{ background: "#f1f5f9", color: "#64748b" }}>-</span>
                          <div><b>Unassigned files</b><div className={cx(a.small, a.muted)}>Open a file to give it to someone</div></div>
                        </div>
                      </td>
                      <td />
                      {COLS.map((c) => <Fragment key={c.key}>{num(t.unassigned[c.key])}</Fragment>)}
                      {num(t.unassigned.fees ? rupee(t.unassigned.fees) : 0)}
                      <td style={{ width: 28 }}><FiChevronRight className={a.muted} /></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <p className={cx(a.small, a.muted)} style={{ marginTop: 10 }}>
            People in the rotation see only their own files. You see every file and can reassign one from its page.
            Click a row to open that person&apos;s files. Test files are not counted.
          </p>
        </>
      )}
    </DeskShell>
  );
}

export const getServerSideProps = withAdminAuth(async () => ({ props: {} }), { feature: "online-admissions" });
