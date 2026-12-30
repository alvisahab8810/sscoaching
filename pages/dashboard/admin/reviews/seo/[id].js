// Dashboard: SEO, structured data (schema) and page text of one course page
// (/nios-online-courses/<class>/<slug>). Saved in models/CourseSeo; the course page reads it
// in getServerSideProps (lib/courseSeo/server.js). Empty fields keep the page's own text.
import { useEffect, useMemo, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { toast } from "sonner";
import { FiArrowUp, FiArrowDown, FiTrash2, FiPlus, FiRotateCcw, FiExternalLink, FiCode } from "react-icons/fi";
import { withAdminAuth } from "@/lib/withAdminAuth";
import Topbar from "@/components/dashboard/Topbar";
import Sidebar from "@/components/dashboard/Sidebar";
import AdminOffcanvas from "@/components/dashboard/AdminOffcanvas";
import SalesStyles from "@/components/dashboard/sales/SalesStyles";
import { courseSchemas } from "@/lib/courseSeo/schemas";

const SITE = "https://sscoaching.in";

const EMPTY_SEO = { title: "", description: "", keywords: "", index: true, follow: true, robotsExtra: "", canonical: "", ogTitle: "", ogDescription: "", ogImage: "" };
const EMPTY_SCHEMA = { course: true, faq: true, video: true, breadcrumb: false, courseName: "", courseDesc: "", courseImage: "", workload: "", videoName: "", videoDesc: "", custom: "" };
const ROBOTS_EXTRA = ["max-image-preview:large", "max-snippet:-1", "max-video-preview:-1", "noarchive", "nosnippet", "noimageindex"];

// Page sections, in the order they show on the page
const SECTIONS = [
  ["Top of the page", [
    ["short", "Short name", "Used in buttons and small headings (\"Join Yash Pro\")"],
    ["classLabel", "Class label", ""],
    ["breadcrumb", "Breadcrumb link", "Back link above the title (hidden on phones)"],
    ["chips", "Chips above the title", ""],
    ["title", "Main heading (H1)", ""],
    ["lead", "Text under the heading", ""],
    ["includes", "What the course includes", "Bold part and the rest of the line"],
    ["trust", "Trust lines", ""],
    ["live", "Live batch", "Shows the live class parts of the page"],
  ]],
  ["Price card", [
    ["card", "Price card", "Summary, notes and other card text"],
    ["examLabel", "Exam label", ""],
    ["examDate", "Exam date", "YYYY-MM-DD"],
    ["validTill", "Access valid till", ""],
  ]],
  ["Who it is for", [
    ["forYou", "This course is for you if", ""],
    ["notFit", "Not the right course if", "Text with links to other plans; use JSON view for the links"],
  ]],
  ["Plans and steps", [
    ["plans", "Plan comparison table", "Columns and rows of the compare table"],
    ["steps", "How it works (steps)", "Step title and its line"],
  ]],
  ["Free classes, teachers, reviews", [
    ["demoTitle", "Free class heading", ""],
    ["subjectShort", "Short subject names", "Subject name and the short name shown on tabs"],
    ["subjectOrder", "Subject order", ""],
    ["teachers", "Teachers", "Name, subjects line, photo path"],
    ["reviewsTitle", "Reviews heading", "Used only when the course has no reviews added in Course Reviews"],
    ["reviews", "Google reviews (fallback)", "Shown only when the course has no reviews added in Course Reviews"],
    ["storyVideos", "Student story videos", ""],
  ]],
  ["FAQ and bottom", [
    ["faqTitle", "FAQ heading", ""],
    ["faqs", "FAQs", "Also used for the FAQ schema"],
    ["centreTitle", "Centre heading", ""],
    ["centreText", "Centre text", ""],
    ["parents", "For parents box", ""],
    ["syllabusPdf", "Syllabus PDF link", ""],
    ["finalCta", "Last call to action", ""],
  ]],
];

const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const isStr = (v) => typeof v === "string";
const isPrim = (v) => v === null || ["string", "number", "boolean"].includes(typeof v);

// Which editor fits a value
function kindOf(v) {
  if (isStr(v)) return v.length > 90 || v.includes("\n") ? "textarea" : "text";
  if (typeof v === "boolean") return "bool";
  if (typeof v === "number") return "number";
  if (Array.isArray(v)) {
    if (v.every(isStr)) return "strings";
    if (v.length && v.every((x) => Array.isArray(x) && x.every(isPrim))) return "tuples";
    if (v.length && v.every((x) => x && typeof x === "object" && !Array.isArray(x) && Object.values(x).every(isPrim))) return "objects";
    return "json";
  }
  if (v && typeof v === "object" && Object.values(v).every(isPrim)) return "flat";
  return "json";
}

const count = (n, max) => <span className={`cs-count ${n > max ? "over" : ""}`}>{n} / {max}</span>;

/* ── field editors ── */

function Prim({ value, onChange, long: longProp }) {
  // input or textarea is chosen once, so typing past the length does not swap the box and lose focus
  const [long] = useState(!!longProp);
  if (typeof value === "boolean") return <button type="button" className={`sl-switch ${value ? "on" : ""}`} onClick={() => onChange(!value)} />;
  if (typeof value === "number") return <input className="sl-input" type="number" value={value} onChange={(e) => onChange(e.target.value === "" ? 0 : +e.target.value)} />;
  if (long) return <textarea className="sl-input" rows={3} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;
  return <input className="sl-input" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;
}

function RowTools({ i, n, move, remove }) {
  return (
    <div className="cs-rowtools">
      <button type="button" className="sl-icon-btn sm" title="Move up" disabled={i === 0} onClick={() => move(i, -1)}><FiArrowUp size={13} /></button>
      <button type="button" className="sl-icon-btn sm" title="Move down" disabled={i === n - 1} onClick={() => move(i, 1)}><FiArrowDown size={13} /></button>
      <button type="button" className="sl-icon-btn sm danger" title="Remove" onClick={() => remove(i)}><FiTrash2 size={13} /></button>
    </div>
  );
}

function ListEditor({ value, onChange, kind, template }) {
  const list = Array.isArray(value) ? value : [];
  const setAt = (i, v) => onChange(list.map((x, j) => (j === i ? v : x)));
  const move = (i, d) => {
    const a = [...list];
    [a[i], a[i + d]] = [a[i + d], a[i]];
    onChange(a);
  };
  const remove = (i) => onChange(list.filter((_, j) => j !== i));
  // fields of the object rows: every key used in any row (or the default)
  const keys = kind === "objects" ? [...new Set([...(template || []), ...list].flatMap((x) => (x && typeof x === "object" ? Object.keys(x) : [])))] : [];
  const width = kind === "tuples" ? Math.max(2, ...list.map((x) => x.length), ...(template || []).map((x) => (Array.isArray(x) ? x.length : 0))) : 0;
  const blank = () => {
    if (kind === "strings") return "";
    if (kind === "tuples") return Array.from({ length: width }, () => "");
    const t = (template || list)[0] || {};
    return Object.fromEntries(keys.map((k) => [k, typeof t[k] === "number" ? 0 : typeof t[k] === "boolean" ? false : ""]));
  };
  return (
    <div className="cs-list">
      {list.map((row, i) => (
        <div key={i} className="cs-row">
          <span className="cs-rowno">{i + 1}</span>
          <div className="cs-rowbody">
            {kind === "strings" && <Prim value={row} long={String(row).length > 90} onChange={(v) => setAt(i, v)} />}
            {kind === "tuples" && (
              <div className="cs-tuple">
                {Array.from({ length: width }, (_, k) => (
                  <Prim key={k} value={row[k] ?? ""} long={String(row[k] ?? "").length > 70} onChange={(v) => setAt(i, Array.from({ length: width }, (_, j) => (j === k ? v : row[j] ?? "")))} />
                ))}
              </div>
            )}
            {kind === "objects" && (
              <div className="cs-objgrid">
                {keys.map((k) => (
                  <label key={k} className={String(row?.[k] ?? "").length > 70 ? "wide" : ""}>
                    <span className="sl-label">{k}</span>
                    <Prim value={row?.[k] ?? ""} long={String(row?.[k] ?? "").length > 70} onChange={(v) => setAt(i, { ...row, [k]: v })} />
                  </label>
                ))}
              </div>
            )}
          </div>
          <RowTools i={i} n={list.length} move={move} remove={remove} />
        </div>
      ))}
      <button type="button" className="sl-btn-ghost cs-add" onClick={() => onChange([...list, blank()])}>
        <FiPlus size={14} /> Add {kind === "strings" ? "line" : "item"}
      </button>
    </div>
  );
}

function FlatEditor({ value, onChange }) {
  return (
    <div className="cs-objgrid">
      {Object.keys(value || {}).map((k) => (
        <label key={k} className={String(value[k] ?? "").length > 70 ? "wide" : ""}>
          <span className="sl-label">{k}</span>
          <Prim value={value[k]} long={String(value[k] ?? "").length > 70} onChange={(v) => onChange({ ...value, [k]: v })} />
        </label>
      ))}
    </div>
  );
}

function JsonEditor({ value, onChange }) {
  const [text, setText] = useState(() => JSON.stringify(value ?? null, null, 2));
  const [err, setErr] = useState("");
  useEffect(() => {
    setText(JSON.stringify(value ?? null, null, 2));
    setErr("");
  }, [JSON.stringify(value ?? null)]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div>
      <textarea
        className={`sl-input cs-code ${err ? "error" : ""}`}
        rows={Math.min(22, Math.max(5, text.split("\n").length + 1))}
        value={text}
        spellCheck={false}
        onChange={(e) => {
          setText(e.target.value);
          try {
            const j = JSON.parse(e.target.value);
            setErr("");
            onChange(j);
          } catch (x) {
            setErr(x.message);
          }
        }}
      />
      {err ? <div className="sl-error">Not valid JSON yet: {err}</div> : <div className="sl-hint">Valid JSON. Changes apply as you type.</div>}
    </div>
  );
}

function ValueEditor({ value, def, onChange, forceJson }) {
  const kind = forceJson ? "json" : kindOf(value === undefined ? def : value);
  const v = value === undefined ? def : value;
  if (kind === "text" || kind === "textarea" || kind === "number" || kind === "bool") return <Prim value={v} long={kind === "textarea"} onChange={onChange} />;
  if (kind === "strings" || kind === "tuples" || kind === "objects") return <ListEditor value={v} kind={kind} template={Array.isArray(def) ? def : null} onChange={onChange} />;
  if (kind === "flat") return <FlatEditor value={v} onChange={onChange} />;
  return <JsonEditor value={v} onChange={onChange} />;
}

/* ── page ── */

export default function CourseSeoEditor() {
  const router = useRouter();
  const { id } = router.query;
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [seo, setSeo] = useState(EMPTY_SEO);
  const [schema, setSchema] = useState(EMPTY_SCHEMA);
  const [content, setContent] = useState({});
  const [jsonView, setJsonView] = useState({});
  const [open, setOpen] = useState({});
  const [section, setSection] = useState("seo");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [showLd, setShowLd] = useState(false);

  const load = async () => {
    setErr("");
    try {
      const r = await fetch(`/api/admin/reviews/seo/${id}`);
      const j = await r.json();
      if (!j.success) throw new Error(j.message || "Could not load");
      setData(j);
      setSeo({ ...EMPTY_SEO, ...(j.saved?.seo || {}) });
      setSchema({ ...EMPTY_SCHEMA, ...(j.saved?.schema || {}) });
      setContent(j.saved?.content || {});
      setDirty(false);
    } catch (e) {
      setErr(e.message);
    }
  };
  useEffect(() => {
    if (id) load();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const warn = (e) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const defPage = data?.defaults?.page || {};
  const setS = (k, v) => { setSeo((s) => ({ ...s, [k]: v })); setDirty(true); };
  const setSc = (k, v) => { setSchema((s) => ({ ...s, [k]: v })); setDirty(true); };
  const setC = (k, v) => {
    setContent((c) => {
      const n = { ...c };
      if (same(v, defPage[k])) delete n[k];
      else n[k] = v;
      return n;
    });
    setDirty(true);
  };
  const resetC = (k) => setC(k, clone(defPage[k]));

  const extras = String(seo.robotsExtra || "").split(",").map((x) => x.trim()).filter(Boolean);
  const toggleExtra = (x) => setS("robotsExtra", (extras.includes(x) ? extras.filter((y) => y !== x) : [...extras, x]).join(", "));
  const robots = [seo.index === false ? "noindex" : "index", seo.follow === false ? "nofollow" : "follow", ...extras].join(", ");

  const title = seo.title || data?.defaults?.title || "";
  const desc = seo.description || data?.defaults?.description || "";
  const pageUrl = data ? (seo.canonical ? (seo.canonical.startsWith("/") ? SITE + seo.canonical : seo.canonical) : SITE + data.url) : "";

  // Custom JSON-LD check
  const custom = useMemo(() => {
    const t = String(schema.custom || "").trim();
    if (!t) return { list: [], error: "" };
    try {
      const j = JSON.parse(t);
      const list = Array.isArray(j) ? j : [j];
      if (list.some((x) => !x || typeof x !== "object" || Array.isArray(x))) return { list: [], error: "Use one JSON object or a list of objects" };
      if (list.some((x) => !x["@type"])) return { list: [], error: "Every object needs an @type" };
      return { list, error: "" };
    } catch (e) {
      return { list: [], error: e.message };
    }
  }, [schema.custom]);

  // The JSON-LD the page will print, with the changes on this screen
  const ld = useMemo(() => {
    if (!data) return [];
    const base = data.defaults.seo;
    const faqs = Array.isArray(content.faqs) ? content.faqs : base.faqs;
    const s = { ...base, faqs: (faqs || []).map((q) => ({ question: String(q?.question || ""), answer: String(q?.answer || "") })).filter((q) => q.question && q.answer) };
    s.schemaOpts = { ...schema, custom: custom.list };
    return courseSchemas(s).filter(Boolean);
  }, [data, schema, content.faqs, custom.list]);
  const ldTypes = ld.map((x) => x["@type"]);

  const save = async () => {
    if (custom.error) {
      setSection("schema");
      return toast.error(`Extra schema: ${custom.error}`);
    }
    setSaving(true);
    try {
      const r = await fetch(`/api/admin/reviews/seo/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ seo, schema, content }) });
      const j = await r.json();
      if (!j.success) throw new Error(j.message || "Could not save");
      toast.success("Saved. The course page shows it now.");
      await load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const resetAll = async () => {
    if (!window.confirm("Remove everything saved for this course page (SEO, schema and edited text)? The page goes back to its default text.")) return;
    setSaving(true);
    try {
      const r = await fetch(`/api/admin/reviews/seo/${id}`, { method: "DELETE" });
      const j = await r.json();
      if (!j.success) throw new Error(j.message || "Could not reset");
      toast.success("Reset to default");
      await load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const editedCount = Object.keys(content).length;
  const NAV = [
    ["seo", "Search and share"],
    ["schema", `Schema (${ld.length})`],
    ["content", `Page text${editedCount ? ` (${editedCount} edited)` : ""}`],
  ];

  return (
    <>
      <Head>
        <title>{data ? `SEO: ${data.course.title}` : "Course page SEO"} | Admin</title>
      </Head>
      <SalesStyles />
      <style jsx global>{`
        .cs-wrap { display: grid; grid-template-columns: minmax(0, 1fr) 360px; gap: 16px; align-items: start; }
        .cs-side { position: sticky; top: 16px; display: flex; flex-direction: column; gap: 14px; }
        .cs-field { margin-bottom: 14px; }
        .cs-field-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
        .cs-count { font-size: 0.72rem; color: #94a3b8; font-variant-numeric: tabular-nums; }
        .cs-count.over { color: #dc2626; font-weight: 600; }
        .cs-serp { border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 16px; background: #fff; font-family: Arial, sans-serif; }
        .cs-serp-site { font-size: 12px; color: #202124; display: flex; align-items: center; gap: 8px; }
        .cs-serp-fav { width: 26px; height: 26px; border-radius: 50%; background: #f1f3f4; display: grid; place-items: center; font-size: 11px; font-weight: 700; color: #5641ce; }
        .cs-serp-url { color: #4d5156; font-size: 12px; word-break: break-all; }
        .cs-serp-title { color: #1a0dab; font-size: 18px; line-height: 1.3; margin: 6px 0 3px; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; }
        .cs-serp-desc { color: #4d5156; font-size: 13px; line-height: 1.55; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .cs-og { border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; background: #fff; }
        .cs-og-img { aspect-ratio: 1.91 / 1; background: #f1f5f9 center / cover no-repeat; display: grid; place-items: center; color: #94a3b8; font-size: 0.8rem; }
        .cs-og-body { padding: 10px 12px; border-top: 1px solid #e2e8f0; }
        .cs-og-host { font-size: 0.7rem; text-transform: uppercase; color: #64748b; }
        .cs-og-title { font-weight: 700; color: #0f172a; font-size: 0.9rem; margin: 2px 0; }
        .cs-og-desc { font-size: 0.8rem; color: #64748b; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .cs-toggle-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 0; border-top: 1px solid #f1f5f9; }
        .cs-toggle-row:first-child { border-top: none; padding-top: 0; }
        .cs-toggle-row b { display: block; color: #0f172a; font-size: 0.88rem; }
        .cs-toggle-row small { color: #64748b; font-size: 0.76rem; }
        .cs-sub { margin: 10px 0 4px; padding: 12px; background: #f8fafc; border: 1px solid #eef2f7; border-radius: 8px; }
        .cs-code { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 0.78rem; line-height: 1.5; white-space: pre; }
        .cs-ld { max-height: 420px; overflow: auto; background: #0f172a; color: #e2e8f0; border-radius: 8px; padding: 12px; font-size: 0.72rem; line-height: 1.5; margin: 0; }
        .cs-group-title { font-size: 0.75rem; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.04em; margin: 18px 0 8px; }
        .cs-group-title:first-child { margin-top: 0; }
        .cs-sec { border: 1px solid #e2e8f0; border-radius: 10px; background: #fff; margin-bottom: 10px; }
        .cs-sec.edited { border-color: #c4b5fd; }
        .cs-sec-head { display: flex; align-items: center; gap: 10px; padding: 12px 14px; cursor: pointer; user-select: none; }
        .cs-sec-head b { color: #0f172a; font-size: 0.9rem; }
        .cs-sec-head small { color: #94a3b8; font-size: 0.76rem; }
        .cs-sec-tools { margin-left: auto; display: flex; gap: 6px; align-items: center; }
        .cs-sec-body { padding: 0 14px 14px; border-top: 1px solid #f1f5f9; padding-top: 12px; }
        .cs-badge { font-size: 0.68rem; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: #ede9fe; color: #5641ce; }
        .cs-badge.off { background: #f1f5f9; color: #94a3b8; }
        .cs-mini { border: 1px solid #e2e8f0; background: #fff; color: #475569; border-radius: 6px; font-size: 0.74rem; padding: 3px 8px; display: inline-flex; align-items: center; gap: 4px; }
        .cs-mini.active { border-color: #5641ce; color: #5641ce; background: #f5f3ff; }
        .cs-list { display: flex; flex-direction: column; gap: 8px; }
        .cs-row { display: flex; gap: 10px; align-items: flex-start; padding: 10px; border: 1px solid #eef2f7; border-radius: 8px; background: #fafbfc; }
        .cs-rowno { width: 22px; height: 22px; border-radius: 6px; background: #e2e8f0; color: #475569; font-size: 0.72rem; font-weight: 700; display: grid; place-items: center; flex-shrink: 0; margin-top: 8px; }
        .cs-rowbody { flex: 1; min-width: 0; }
        .cs-rowtools { display: flex; flex-direction: column; gap: 4px; }
        .cs-tuple { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.6fr); gap: 8px; }
        .cs-objgrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 10px; }
        .cs-objgrid label { margin: 0; min-width: 0; }
        .cs-objgrid label.wide { grid-column: 1 / -1; }
        .cs-objgrid .sl-label { font-size: 0.72rem; margin-bottom: 2px; }
        .cs-add { align-self: flex-start; }
        .cs-nav { display: flex; gap: 6px; flex-wrap: wrap; }
        .cs-savebar { position: sticky; bottom: 0; z-index: 5; background: #fff; border-top: 1px solid #e2e8f0; padding: 12px 16px; display: flex; gap: 10px; align-items: center; justify-content: flex-end; margin: 16px -24px -24px; box-shadow: 0 -4px 14px rgba(15, 23, 42, 0.04); }
        .cs-chipbtn { border: 1px solid #e2e8f0; background: #fff; border-radius: 999px; padding: 4px 10px; font-size: 0.76rem; color: #475569; }
        .cs-chipbtn.on { border-color: #5641ce; background: #f5f3ff; color: #5641ce; font-weight: 600; }
        .cs-kw { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
        .cs-kw span { background: #f1f5f9; border-radius: 6px; padding: 2px 8px; font-size: 0.75rem; color: #334155; }
        @media (max-width: 1100px) {
          .cs-wrap { grid-template-columns: 1fr; }
          .cs-side { position: static; }
        }
        @media (max-width: 640px) {
          .cs-objgrid, .cs-tuple { grid-template-columns: 1fr; }
          .cs-savebar { margin: 16px -12px -12px; flex-wrap: wrap; }
        }
      `}</style>
      <Topbar />
      <div className="d-flex" style={{ minHeight: "100vh" }}>
        <Sidebar />
        <AdminOffcanvas />
        <div className="flex-grow-1 sl-bg" style={{ minWidth: 0 }}>
          <div className="container-fluid p-4">
            <Link href="/dashboard/admin/reviews?tab=seo" className="sl-back">← Course Reviews · SEO and page</Link>
            <div className="sl-head">
              <div>
                <h4 className="sl-title">{data ? data.course.title : "Course page"}</h4>
                <p className="sl-sub">
                  {data ? (
                    <>
                      {data.url}
                      {data.saved?.updatedAt ? ` · last saved ${new Date(data.saved.updatedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}` : " · nothing saved yet, the page shows its default text"}
                    </>
                  ) : (
                    "Loading…"
                  )}
                </p>
              </div>
              {data && (
                <div className="d-flex gap-2 flex-wrap">
                  <a className="sl-btn-ghost" href={data.url} target="_blank" rel="noreferrer"><FiExternalLink size={14} /> Open page</a>
                  <a className="sl-btn-ghost" href={`https://search.google.com/test/rich-results?url=${encodeURIComponent(SITE + data.url)}`} target="_blank" rel="noreferrer"><FiCode size={14} /> Rich results test</a>
                </div>
              )}
            </div>

            {err && <div className="sl-card sl-error">{err}</div>}
            {!data && !err && <div className="sl-card sl-empty">Loading…</div>}

            {data && (
              <>
                <div className="sl-tabs">
                  {NAV.map(([k, label]) => (
                    <button key={k} className={`sl-tab ${section === k ? "active" : ""}`} onClick={() => setSection(k)}>{label}</button>
                  ))}
                </div>

                <div className="cs-wrap">
                  <div style={{ minWidth: 0 }}>
                    {section === "seo" && (
                      <>
                        <div className="sl-card">
                          <h6 className="sl-card-title">Search result <small>empty = the page's own title and text</small></h6>
                          <div className="cs-field">
                            <div className="cs-field-head"><label className="sl-label">SEO title</label>{count(title.length, 60)}</div>
                            <input className="sl-input" value={seo.title} placeholder={data.defaults.title} onChange={(e) => setS("title", e.target.value)} />
                          </div>
                          <div className="cs-field">
                            <div className="cs-field-head"><label className="sl-label">Meta description</label>{count(desc.length, 160)}</div>
                            <textarea className="sl-input" rows={3} value={seo.description} placeholder={data.defaults.description} onChange={(e) => setS("description", e.target.value)} />
                          </div>
                          <div className="cs-field">
                            <label className="sl-label">Keywords</label>
                            <input className="sl-input" value={seo.keywords} placeholder="nios class 10 online classes, yash pro batch, nios lucknow" onChange={(e) => setS("keywords", e.target.value)} />
                            <div className="sl-hint">Separate with commas. Google does not use this tag, some other search engines do.</div>
                            {seo.keywords && (
                              <div className="cs-kw">{seo.keywords.split(",").map((k) => k.trim()).filter(Boolean).map((k, i) => <span key={i}>{k}</span>)}</div>
                            )}
                          </div>
                          <div className="cs-field" style={{ marginBottom: 0 }}>
                            <label className="sl-label">Canonical URL</label>
                            <input className="sl-input" value={seo.canonical} placeholder={SITE + data.url} onChange={(e) => setS("canonical", e.target.value)} />
                            <div className="sl-hint">Leave empty to use this page's own address. Starts with https:// or /</div>
                          </div>
                        </div>

                        <div className="sl-card">
                          <h6 className="sl-card-title">Robots meta tag</h6>
                          <div className="cs-toggle-row">
                            <div><b>Show in search results (index)</b><small>Off adds noindex: Google drops the page from results</small></div>
                            <button type="button" className={`sl-switch ${seo.index !== false ? "on" : ""}`} onClick={() => setS("index", seo.index === false)} />
                          </div>
                          <div className="cs-toggle-row">
                            <div><b>Follow links on the page (follow)</b><small>Off adds nofollow</small></div>
                            <button type="button" className={`sl-switch ${seo.follow !== false ? "on" : ""}`} onClick={() => setS("follow", seo.follow === false)} />
                          </div>
                          <div className="cs-toggle-row" style={{ display: "block" }}>
                            <b style={{ marginBottom: 8 }}>More rules</b>
                            <div className="d-flex flex-wrap gap-2">
                              {ROBOTS_EXTRA.map((x) => (
                                <button key={x} type="button" className={`cs-chipbtn ${extras.includes(x) ? "on" : ""}`} onClick={() => toggleExtra(x)}>{x}</button>
                              ))}
                            </div>
                            <input className="sl-input mt-2" value={seo.robotsExtra} placeholder="Other rules, comma separated" onChange={(e) => setS("robotsExtra", e.target.value)} />
                          </div>
                          <div className="sl-hint">Tag on the page: <code>&lt;meta name="robots" content="{robots}"&gt;</code></div>
                          {seo.index === false && <div className="sl-error" style={{ marginTop: 8 }}>This page will be removed from Google search results.</div>}
                        </div>

                        <div className="sl-card">
                          <h6 className="sl-card-title">Sharing (WhatsApp, Facebook) <small>empty = SEO title, description and course image</small></h6>
                          <div className="cs-field">
                            <label className="sl-label">Share title</label>
                            <input className="sl-input" value={seo.ogTitle} placeholder={title} onChange={(e) => setS("ogTitle", e.target.value)} />
                          </div>
                          <div className="cs-field">
                            <label className="sl-label">Share description</label>
                            <textarea className="sl-input" rows={2} value={seo.ogDescription} placeholder={desc} onChange={(e) => setS("ogDescription", e.target.value)} />
                          </div>
                          <div className="cs-field" style={{ marginBottom: 0 }}>
                            <label className="sl-label">Share image URL</label>
                            <input className="sl-input" value={seo.ogImage} placeholder={data.defaults.image || "/assets/images/..."} onChange={(e) => setS("ogImage", e.target.value)} />
                            <div className="sl-hint">1200 × 630 works best.</div>
                          </div>
                        </div>
                      </>
                    )}

                    {section === "schema" && (
                      <>
                        <div className="sl-card">
                          <h6 className="sl-card-title">Structured data <small>what Google reads for rich results</small></h6>
                          <div className="cs-toggle-row">
                            <div><b>Course</b><small>Name, description, price, provider</small></div>
                            <button type="button" className={`sl-switch ${schema.course ? "on" : ""}`} onClick={() => setSc("course", !schema.course)} />
                          </div>
                          {schema.course && (
                            <div className="cs-sub">
                              <div className="sl-grid-2">
                                <div><label className="sl-label">Course name</label><input className="sl-input" value={schema.courseName} placeholder={data.defaults.seo.name} onChange={(e) => setSc("courseName", e.target.value)} /></div>
                                <div><label className="sl-label">Workload (ISO 8601)</label><input className="sl-input" value={schema.workload} placeholder="PT2H" onChange={(e) => setSc("workload", e.target.value)} /></div>
                              </div>
                              <label className="sl-label mt-2">Course description</label>
                              <textarea className="sl-input" rows={3} value={schema.courseDesc} placeholder={data.defaults.seo.description} onChange={(e) => setSc("courseDesc", e.target.value)} />
                              <label className="sl-label mt-2">Course image URL</label>
                              <input className="sl-input" value={schema.courseImage} placeholder={data.defaults.seo.image || "Course feature image"} onChange={(e) => setSc("courseImage", e.target.value)} />
                            </div>
                          )}
                          <div className="cs-toggle-row">
                            <div><b>FAQ</b><small>{ld.find((x) => x["@type"] === "FAQPage")?.mainEntity?.length || 0} questions, from the FAQs in Page text</small></div>
                            <button type="button" className={`sl-switch ${schema.faq ? "on" : ""}`} onClick={() => setSc("faq", !schema.faq)} />
                          </div>
                          <div className="cs-toggle-row">
                            <div><b>Video</b><small>{data.defaults.seo.demo ? "Free demo class of this course" : "No playable free demo found in this course"}</small></div>
                            <button type="button" className={`sl-switch ${schema.video ? "on" : ""}`} onClick={() => setSc("video", !schema.video)} />
                          </div>
                          {schema.video && data.defaults.seo.demo && (
                            <div className="cs-sub">
                              <label className="sl-label">Video name</label>
                              <input className="sl-input" value={schema.videoName} placeholder={`${data.defaults.seo.name}: Free Demo Class`} onChange={(e) => setSc("videoName", e.target.value)} />
                              <label className="sl-label mt-2">Video description</label>
                              <textarea className="sl-input" rows={2} value={schema.videoDesc} placeholder="Course description" onChange={(e) => setSc("videoDesc", e.target.value)} />
                            </div>
                          )}
                          <div className="cs-toggle-row">
                            <div><b>Breadcrumb</b><small>Home › Class courses › this course</small></div>
                            <button type="button" className={`sl-switch ${schema.breadcrumb ? "on" : ""}`} onClick={() => setSc("breadcrumb", !schema.breadcrumb)} />
                          </div>
                        </div>
                        <div className="sl-card">
                          <h6 className="sl-card-title">Extra schema (JSON-LD) <small>one object or a list, each with @context and @type</small></h6>
                          <textarea
                            className={`sl-input cs-code ${custom.error ? "error" : ""}`}
                            rows={10}
                            spellCheck={false}
                            value={schema.custom}
                            placeholder={'{\n  "@context": "https://schema.org",\n  "@type": "Event",\n  "name": "..."\n}'}
                            onChange={(e) => setSc("custom", e.target.value)}
                          />
                          {custom.error ? <div className="sl-error">{custom.error}</div> : schema.custom.trim() ? <div className="sl-hint">Valid: {custom.list.map((x) => x["@type"]).join(", ")}</div> : null}
                        </div>
                      </>
                    )}

                    {section === "content" && (
                      <>
                        <div className="sl-card" style={{ padding: "12px 16px" }}>
                          <div className="sl-hint" style={{ marginTop: 0 }}>
                            Every section starts with the text the page shows now. Change it and save; "Reset" brings back the default text. Words like <code>{"{price:pro}"}</code> are filled with the live price on the page, keep them as they are.
                          </div>
                          <div className="d-flex gap-2 mt-2 flex-wrap">
                            <button type="button" className="cs-mini" onClick={() => setOpen(Object.fromEntries(SECTIONS.flatMap(([, f]) => f.map(([k]) => [k, true]))))}>Open all</button>
                            <button type="button" className="cs-mini" onClick={() => setOpen({})}>Close all</button>
                            {editedCount > 0 && <button type="button" className="cs-mini" onClick={() => setOpen(Object.fromEntries(Object.keys(content).map((k) => [k, true])))}>Open edited only</button>}
                          </div>
                        </div>
                        {!data.defaults.page && <div className="sl-card sl-empty">This course has no landing page text.</div>}
                        {data.defaults.page &&
                          SECTIONS.map(([group, fields]) => {
                            const shown = fields.filter(([k]) => defPage[k] !== undefined || content[k] !== undefined);
                            if (!shown.length) return null;
                            return (
                              <div key={group}>
                                <div className="cs-group-title">{group}</div>
                                {shown.map(([k, label, help]) => {
                                  const edited = content[k] !== undefined;
                                  const isOpen = !!open[k];
                                  const val = edited ? content[k] : defPage[k];
                                  const empty = val === null || val === undefined || val === "" || (Array.isArray(val) && !val.length);
                                  return (
                                    <div key={k} className={`cs-sec ${edited ? "edited" : ""}`}>
                                      <div className="cs-sec-head" onClick={() => setOpen((o) => ({ ...o, [k]: !o[k] }))}>
                                        <div style={{ minWidth: 0 }}>
                                          <b>{label}</b> {help && <small>· {help}</small>}
                                        </div>
                                        <div className="cs-sec-tools" onClick={(e) => e.stopPropagation()}>
                                          {edited ? <span className="cs-badge">Edited</span> : empty ? <span className="cs-badge off">Empty</span> : null}
                                          {isOpen && (
                                            <button type="button" className={`cs-mini ${jsonView[k] ? "active" : ""}`} onClick={() => setJsonView((j) => ({ ...j, [k]: !j[k] }))}>JSON</button>
                                          )}
                                          {edited && (
                                            <button type="button" className="cs-mini" title="Back to default text" onClick={() => resetC(k)}><FiRotateCcw size={12} /> Reset</button>
                                          )}
                                          <button type="button" className="cs-mini" onClick={() => setOpen((o) => ({ ...o, [k]: !o[k] }))}>{isOpen ? "Close" : "Edit"}</button>
                                        </div>
                                      </div>
                                      {isOpen && (
                                        <div className="cs-sec-body">
                                          {val === null || val === undefined ? (
                                            <div>
                                              <div className="sl-hint" style={{ marginTop: 0, marginBottom: 8 }}>Not used on this page. Add it as JSON if needed.</div>
                                              <JsonEditor value={val ?? null} onChange={(v) => setC(k, v)} />
                                            </div>
                                          ) : (
                                            <ValueEditor value={content[k]} def={defPage[k]} forceJson={!!jsonView[k]} onChange={(v) => setC(k, v)} />
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            );
                          })}
                      </>
                    )}
                  </div>

                  <div className="cs-side">
                    <div className="sl-card" style={{ marginBottom: 0 }}>
                      <h6 className="sl-card-title">Google preview</h6>
                      <div className="cs-serp">
                        <div className="cs-serp-site">
                          <span className="cs-serp-fav">SS</span>
                          <div>
                            <div>SS Coaching</div>
                            <div className="cs-serp-url">{pageUrl.replace(/^https?:\/\//, "").replace(/\//g, " › ")}</div>
                          </div>
                        </div>
                        <div className="cs-serp-title">{title}</div>
                        <div className="cs-serp-desc">{desc}</div>
                      </div>
                      {seo.index === false && <div className="sl-error" style={{ marginTop: 8 }}>noindex: not shown in Google</div>}
                    </div>
                    <div className="sl-card" style={{ marginBottom: 0 }}>
                      <h6 className="sl-card-title">Share preview</h6>
                      <div className="cs-og">
                        <div className="cs-og-img" style={seo.ogImage || data.defaults.image ? { backgroundImage: `url("${seo.ogImage || data.defaults.image}")` } : {}}>
                          {seo.ogImage || data.defaults.image ? "" : "No image"}
                        </div>
                        <div className="cs-og-body">
                          <div className="cs-og-host">sscoaching.in</div>
                          <div className="cs-og-title">{seo.ogTitle || title}</div>
                          <div className="cs-og-desc">{seo.ogDescription || desc}</div>
                        </div>
                      </div>
                    </div>
                    <div className="sl-card" style={{ marginBottom: 0 }}>
                      <h6 className="sl-card-title" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span>Schema on the page</span>
                        <button type="button" className="cs-mini" onClick={() => setShowLd((v) => !v)}>{showLd ? "Hide JSON" : "Show JSON"}</button>
                      </h6>
                      <div className="d-flex flex-wrap gap-2">
                        {ldTypes.length ? ldTypes.map((t, i) => <span key={i} className="sl-tag">{t}</span>) : <span className="sl-faint">None</span>}
                      </div>
                      {showLd && <pre className="cs-ld mt-2">{JSON.stringify(ld, null, 2)}</pre>}
                    </div>
                  </div>
                </div>

                <div className="cs-savebar">
                  <span className="sl-faint me-auto" style={{ fontSize: "0.8rem" }}>{dirty ? "Unsaved changes" : "All changes saved"}</span>
                  {data.saved && (
                    <button type="button" className="sl-btn-ghost" disabled={saving} onClick={resetAll}><FiRotateCcw size={14} /> Reset all to default</button>
                  )}
                  <button type="button" className="sl-btn" disabled={saving || !dirty} onClick={save}>{saving ? "Saving…" : "Save"}</button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export const getServerSideProps = withAdminAuth(async () => ({ props: {} }), { feature: "reviews" });
