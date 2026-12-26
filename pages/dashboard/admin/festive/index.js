import { useEffect, useState } from "react";
import Head from "next/head";
import { toast } from "sonner";
import { withAdminAuth } from "@/lib/withAdminAuth";
import Topbar from "@/components/dashboard/Topbar";
import Sidebar from "@/components/dashboard/Sidebar";
import AdminOffcanvas from "@/components/dashboard/AdminOffcanvas";

// Date <-> "YYYY-MM-DDTHH:mm" in IST for the datetime input.
const toIstInput = (d) => (d ? new Date(new Date(d).getTime() + 330 * 60000).toISOString().slice(0, 16) : "");
const fromIstInput = (v) => (v ? new Date(`${v}:00+05:30`).toISOString() : null);
const fmtIst = (d) =>
  d ? new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) : "No end date";

export default function FestivePage() {
  const [s, setS] = useState(null);
  const [endsAt, setEndsAt] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () =>
    fetch("/api/admin/festive")
      .then((r) => r.json())
      .then((d) => {
        if (!d.success) return toast.error(d.message || "Could not load");
        setS(d.settings);
        setEndsAt(toIstInput(d.settings.christmasEndsAt));
      })
      .catch(() => toast.error("Network error"));
  useEffect(() => { load(); }, []);

  const save = async (body) => {
    setSaving(true);
    try {
      const r = await fetch("/api/admin/festive", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const d = await r.json();
      if (!d.success) throw new Error(d.message || "Could not save");
      setS(d.settings);
      setEndsAt(toIstInput(d.settings.christmasEndsAt));
      toast.success("Saved");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Head><title>App Festival — Admin Dashboard</title></Head>
      <div className="oc-wrapper">
        <Topbar />
        <AdminOffcanvas />
        <div className="d-flex" style={{ minHeight: "100vh" }}>
          <Sidebar />
          <div className="flex-grow-1 fs-bg" style={{ minWidth: 0 }}>
            <div className="container-fluid p-4">
              <div className="fs-page">
                <h4 className="fs-title">App Festival</h4>
                <p className="fs-sub">
                  Controls the Christmas popup and Santa game in the mobile app. Students see it only while the switch is on
                  and the end date has not passed. A change applies the next time a student opens the app.
                </p>

                {!s ? (
                  <div className="fs-card">Loading…</div>
                ) : (
                  <div className="fs-card">
                    <div className="fs-row">
                      <div>
                        <div className="fs-label">Christmas game in app</div>
                        <div className="fs-note">
                          Now: <b className={s.christmas ? "on" : "off"}>{s.christmas ? "Showing" : "Hidden"}</b>
                          {s.christmasEnabled && !s.christmas ? " (end date passed)" : ""}
                        </div>
                      </div>
                      <button
                        type="button"
                        className={`fs-switch ${s.christmasEnabled ? "on" : ""}`}
                        disabled={saving}
                        onClick={() => save({ christmasEnabled: !s.christmasEnabled })}
                        aria-label="Toggle Christmas game"
                      >
                        <span />
                      </button>
                    </div>

                    <div className="fs-row fs-end">
                      <div>
                        <div className="fs-label">Hide automatically after (IST)</div>
                        <div className="fs-note">Current: {fmtIst(s.christmasEndsAt)}</div>
                      </div>
                      <div className="fs-endctl">
                        <input type="datetime-local" className="form-control" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} />
                        <button className="fs-btn" disabled={saving} onClick={() => save({ christmasEndsAt: fromIstInput(endsAt) })}>
                          Save date
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .fs-bg { background: #f1f5f9; }
        .fs-page { max-width: 760px; }
        .fs-title { font-weight: 700; color: #0f172a; margin: 0; }
        .fs-sub { font-size: 0.86rem; color: #64748b; margin: 4px 0 16px; }
        .fs-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 18px; }
        .fs-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
        .fs-end { border-top: 1px solid #e2e8f0; margin-top: 16px; padding-top: 16px; }
        .fs-label { font-weight: 600; color: #0f172a; }
        .fs-note { font-size: 0.82rem; color: #64748b; margin-top: 2px; }
        .fs-note .on { color: #15803d; }
        .fs-note .off { color: #b91c1c; }
        .fs-endctl { display: flex; gap: 8px; }
        .fs-endctl input { width: 220px; }
        .fs-btn { background: #1b1b46; color: #fff; border: 0; border-radius: 8px; padding: 0 14px; font-size: 0.86rem; }
        .fs-btn:disabled { opacity: 0.6; }
        .fs-switch { width: 48px; height: 26px; border-radius: 13px; border: 0; background: #cbd5e1; position: relative; padding: 0; transition: background 0.2s; }
        .fs-switch span { position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: #fff; transition: left 0.2s; }
        .fs-switch.on { background: #16a34a; }
        .fs-switch.on span { left: 25px; }
        .fs-switch:disabled { opacity: 0.6; }
      `}</style>
    </>
  );
}

export const getServerSideProps = withAdminAuth(async () => ({ props: {} }));
