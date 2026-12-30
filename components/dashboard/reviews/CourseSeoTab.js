// Course Reviews > SEO & page: every published course page with what is saved for its
// SEO / schema / page text (editor: /dashboard/admin/reviews/seo/<id>), and the site's robots.txt.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { FiSearch, FiEdit2, FiExternalLink, FiRotateCcw } from "react-icons/fi";

const day = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "");

function RobotsTxt() {
  const [d, setD] = useState(null);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const load = async () => {
    try {
      const r = await fetch("/api/admin/reviews/robots");
      const j = await r.json();
      if (!j.success) throw new Error(j.message || "Could not load robots.txt");
      setD(j);
      setText(j.text);
    } catch (e) {
      toast.error(e.message);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const call = async (method) => {
    if (method === "DELETE" && !window.confirm("Go back to the robots.txt file that comes with the site?")) return;
    setSaving(true);
    try {
      const r = await fetch("/api/admin/reviews/robots", { method, headers: { "Content-Type": "application/json" }, body: method === "PUT" ? JSON.stringify({ text }) : undefined });
      const j = await r.json();
      if (!j.success) throw new Error(j.message || "Could not save");
      toast.success(method === "PUT" ? "robots.txt saved" : "robots.txt reset");
      await load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };
  const lines = text.split("\n");
  const blocksAll = /user-agent\s*:\s*\*\s*\n(?:[^\n]*\n)*?\s*disallow\s*:\s*\/\s*(\n|$)/i.test(text + "\n");
  return (
    <div className="sl-card">
      <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
        <div>
          <h6 className="sl-card-title" style={{ marginBottom: 2 }}>robots.txt</h6>
          <div className="sl-hint" style={{ marginTop: 0 }}>
            Served at sscoaching.in/robots.txt for the whole site. {d ? (d.saved ? `Saved here${d.updatedAt ? ` on ${day(d.updatedAt)}` : ""}.` : "Now showing the file that comes with the site.") : ""}
          </div>
        </div>
        <a className="sl-btn-ghost" href="/robots.txt" target="_blank" rel="noreferrer"><FiExternalLink size={14} /> Open robots.txt</a>
      </div>
      <textarea
        className="sl-input"
        style={{ fontFamily: "ui-monospace, SFMono-Regular, Consolas, monospace", fontSize: "0.78rem", lineHeight: 1.5, whiteSpace: "pre" }}
        rows={Math.min(24, Math.max(10, lines.length + 1))}
        spellCheck={false}
        value={text}
        disabled={!d}
        onChange={(e) => setText(e.target.value)}
      />
      {blocksAll && <div className="sl-error">A "User-agent: *" group has "Disallow: /". That blocks the whole site for all search engines.</div>}
      {!/sitemap\s*:/i.test(text) && d && <div className="sl-hint">No Sitemap line. Add: Sitemap: https://sscoaching.in/sitemap.xml</div>}
      <div className="d-flex gap-2 justify-content-end mt-2 flex-wrap">
        <span className="sl-faint me-auto" style={{ fontSize: "0.78rem", alignSelf: "center" }}>{lines.length} lines</span>
        {d?.saved && (
          <button type="button" className="sl-btn-ghost" disabled={saving} onClick={() => call("DELETE")}><FiRotateCcw size={14} /> Use the site file</button>
        )}
        <button type="button" className="sl-btn" disabled={saving || !d || text === d.text} onClick={() => call("PUT")}>{saving ? "Saving…" : "Save robots.txt"}</button>
      </div>
    </div>
  );
}

export default function CourseSeoTab() {
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState("");
  const [batch, setBatch] = useState("");
  const [state, setState] = useState("");
  useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/admin/reviews/seo");
        const j = await r.json();
        if (!j.success) throw new Error(j.message || "Could not load");
        setRows(j.courses);
      } catch (e) {
        toast.error(e.message);
        setRows([]);
      }
    })();
  }, []);
  const batches = useMemo(() => [...new Set((rows || []).map((c) => c.batch).filter(Boolean))].sort(), [rows]);
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (rows || []).filter((c) => {
      if (batch && c.batch !== batch) return false;
      if (state === "saved" && !c.saved) return false;
      if (state === "default" && c.saved) return false;
      if (state === "noindex" && !c.noindex) return false;
      if (state === "notitle" && c.seoTitle) return false;
      if (s && !`${c.title} ${c.url} ${c.seoTitle}`.toLowerCase().includes(s)) return false;
      return true;
    });
  }, [rows, q, batch, state]);
  const total = rows?.length || 0;
  const saved = (rows || []).filter((c) => c.saved).length;
  const noindex = (rows || []).filter((c) => c.noindex).length;

  return (
    <>
      <div className="sl-card">
        <div className="sl-toolbar">
          <div className="sl-search">
            <span className="sl-search-icon"><FiSearch size={15} /></span>
            <input placeholder="Search a course, URL or SEO title" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          {[
            ["", `All (${total})`],
            ["saved", `Customised (${saved})`],
            ["default", `Default (${total - saved})`],
            ["notitle", "No SEO title"],
            ["noindex", `noindex (${noindex})`],
          ].map(([k, label]) => (
            <button key={k || "all"} className={`sl-chip ${state === k ? "active" : ""}`} onClick={() => setState(k)}>{label}</button>
          ))}
        </div>
        <div className="rv-filters" style={{ marginBottom: 14 }}>
          <select className="sl-select" value={batch} onChange={(e) => setBatch(e.target.value)}>
            <option value="">All classes</option>
            {batches.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
          <span className="sl-faint" style={{ marginLeft: "auto", fontSize: "0.8rem" }}>{shown.length} of {total} published course pages</span>
        </div>
        <div className="sl-table-wrap">
          <table className="sl-table">
            <thead>
              <tr>
                <th>Course page</th>
                <th>SEO title</th>
                <th>Robots</th>
                <th>Schema</th>
                <th className="num">Edited sections</th>
                <th>Last saved</th>
                <th className="num">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!rows && <tr><td colSpan={7} className="sl-empty">Loading…</td></tr>}
              {rows && !shown.length && <tr><td colSpan={7} className="sl-empty">No course pages match.</td></tr>}
              {shown.map((c) => (
                <tr key={c._id}>
                  <td style={{ whiteSpace: "normal", maxWidth: 300 }}>
                    <div className="sl-strong">{c.title}</div>
                    <div className="sl-faint" style={{ fontSize: "0.74rem", wordBreak: "break-all" }}>{c.url}</div>
                  </td>
                  <td style={{ whiteSpace: "normal", maxWidth: 260, fontSize: "0.82rem" }}>
                    {c.seoTitle ? c.seoTitle : <span className="sl-faint">Default</span>}
                  </td>
                  <td style={{ fontSize: "0.8rem" }}>
                    {c.noindex || c.nofollow ? (
                      <span className="sl-pill inactive">{[c.noindex ? "noindex" : "index", c.nofollow ? "nofollow" : "follow"].join(", ")}</span>
                    ) : (
                      <span className="sl-faint">index, follow</span>
                    )}
                  </td>
                  <td style={{ fontSize: "0.8rem" }}>
                    {c.schemaOff.length ? <span>Off: {c.schemaOff.join(", ")}</span> : <span className="sl-faint">All on</span>}
                    {c.customSchema && <div className="sl-faint">+ extra JSON-LD</div>}
                  </td>
                  <td className="num">{c.contentKeys.length ? <span className="sl-strong">{c.contentKeys.length}</span> : <span className="sl-faint">0</span>}</td>
                  <td style={{ fontSize: "0.8rem" }}>{c.updatedAt ? day(c.updatedAt) : <span className="sl-faint">—</span>}</td>
                  <td className="num">
                    <div className="d-inline-flex gap-2 align-items-center">
                      <a className="sl-icon-btn sm" title="Open the page" href={c.url} target="_blank" rel="noreferrer"><FiExternalLink size={14} /></a>
                      <Link className="sl-btn-ghost" style={{ padding: "6px 10px", fontSize: "0.8rem" }} href={`/dashboard/admin/reviews/seo/${c._id}`}>
                        <FiEdit2 size={13} /> Edit SEO and page
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <RobotsTxt />
    </>
  );
}
