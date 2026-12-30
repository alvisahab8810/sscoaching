import { useEffect, useMemo, useState } from "react";
import Head from "next/head";
import { toast } from "sonner";
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiEye, FiEyeOff } from "react-icons/fi";
import { withAdminAuth } from "@/lib/withAdminAuth";
import Topbar from "@/components/dashboard/Topbar";
import Sidebar from "@/components/dashboard/Sidebar";
import AdminOffcanvas from "@/components/dashboard/AdminOffcanvas";
import SalesStyles from "@/components/dashboard/sales/SalesStyles";
import CourseSeoTab from "@/components/dashboard/reviews/CourseSeoTab";
import { useRouter } from "next/router";

/**
 * Course Reviews: reviews (rating + text) added by admins to courses.
 * The published ones give the rating and count shown on the course cards
 * (home page and /nios-courses/10th|12th).
 */

const SOURCES = [
  ["student", "Student"],
  ["parent", "Parent"],
  ["google", "Google"],
  ["other", "Other"],
];
const SOURCE_LABEL = Object.fromEntries(SOURCES);
const PAGE_SIZE = 25;

const today = () => new Date().toISOString().slice(0, 10);
const EMPTY = { courses: [], name: "", city: "", rating: 5, text: "", source: "student", reviewDate: today(), isPublished: true };

async function api(url, method = "GET", body) {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) throw new Error(data.message || "Something went wrong");
  return data;
}

const day = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "");
const typeLabel = (c) => (c.courseType === "bundle" ? "Bundle" : "Subject");

function Stars({ value, size = 14 }) {
  return (
    <span className="rv-stars" style={{ fontSize: size }} aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= Math.round(value) ? "on" : ""}>★</span>
      ))}
    </span>
  );
}

export default function CourseReviewsPage() {
  const [reviews, setReviews] = useState(null);
  const [courses, setCourses] = useState([]);
  const [tab, setTab] = useState("reviews");
  // ?tab=seo opens the SEO and page tab (back link from the course SEO editor)
  const router = useRouter();
  useEffect(() => {
    if (router.query.tab === "seo") setTab("seo");
  }, [router.query.tab]);

  // reviews tab filters
  const [q, setQ] = useState("");
  const [fCourse, setFCourse] = useState("");
  const [fRating, setFRating] = useState("");
  const [fStatus, setFStatus] = useState("all");
  const [fSource, setFSource] = useState("");
  const [fBatch, setFBatch] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [picked, setPicked] = useState([]); // selected review ids

  // by-course tab filters
  const [cq, setCq] = useState("");
  const [cCover, setCCover] = useState("all");
  const [cBatch, setCBatch] = useState("");
  const [cType, setCType] = useState("");
  const [cStatus, setCStatus] = useState("");

  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [courseQ, setCourseQ] = useState("");

  const load = () =>
    api("/api/admin/reviews")
      .then((d) => {
        setReviews(d.reviews);
        setCourses(d.courses);
      })
      .catch((e) => toast.error(e.message));

  useEffect(() => {
    load();
  }, []);

  const courseById = useMemo(() => Object.fromEntries(courses.map((c) => [c._id, c])), [courses]);
  const batches = useMemo(() => [...new Set(courses.map((c) => c.batch).filter(Boolean))].sort(), [courses]);

  /* ── stats ── */
  const stats = useMemo(() => {
    const list = reviews || [];
    const pub = list.filter((r) => r.isPublished);
    const dist = [5, 4, 3, 2, 1].map((n) => [n, pub.filter((r) => r.rating === n).length]);
    const covered = courses.filter((c) => c.published > 0).length;
    return {
      total: list.length,
      published: pub.length,
      hidden: list.length - pub.length,
      avg: pub.length ? Math.round((pub.reduce((s, r) => s + r.rating, 0) / pub.length) * 10) / 10 : 0,
      dist,
      covered,
      uncovered: courses.length - covered,
      courses: courses.length,
    };
  }, [reviews, courses]);

  /* ── reviews tab ── */
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = (reviews || []).filter((r) => {
      const c = courseById[r.course];
      if (fCourse && r.course !== fCourse) return false;
      if (fRating && r.rating !== Number(fRating)) return false;
      if (fStatus === "published" && !r.isPublished) return false;
      if (fStatus === "hidden" && r.isPublished) return false;
      if (fSource && r.source !== fSource) return false;
      if (fBatch && c?.batch !== fBatch) return false;
      if (s && !`${r.name} ${r.city} ${r.text} ${c?.title || ""}`.toLowerCase().includes(s)) return false;
      return true;
    });
    const t = (r) => new Date(r.reviewDate || r.createdAt).getTime();
    const by = {
      newest: (a, b) => t(b) - t(a),
      oldest: (a, b) => t(a) - t(b),
      high: (a, b) => b.rating - a.rating || t(b) - t(a),
      low: (a, b) => a.rating - b.rating || t(b) - t(a),
      added: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    }[sort];
    return [...list].sort(by);
  }, [reviews, courseById, q, fCourse, fRating, fStatus, fSource, fBatch, sort]);

  useEffect(() => setPage(1), [q, fCourse, fRating, fStatus, fSource, fBatch, sort]);
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const pageRows = shown.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const anyFilter = q || fCourse || fRating || fStatus !== "all" || fSource || fBatch;
  const clearFilters = () => {
    setQ("");
    setFCourse("");
    setFRating("");
    setFStatus("all");
    setFSource("");
    setFBatch("");
  };

  /* ── by-course tab ── */
  const courseRows = useMemo(() => {
    const s = cq.trim().toLowerCase();
    return courses.filter((c) => {
      if (cCover === "with" && !c.published) return false;
      if (cCover === "without" && c.published) return false;
      if (cBatch && c.batch !== cBatch) return false;
      if (cType && (c.courseType === "bundle" ? "bundle" : "subject") !== cType) return false;
      if (cStatus && c.status !== cStatus) return false;
      if (s && !c.title.toLowerCase().includes(s)) return false;
      return true;
    });
  }, [courses, cq, cCover, cBatch, cType, cStatus]);

  /* ── actions ── */
  const openForm = (r, presetCourses) => {
    setCourseQ("");
    setForm(
      r
        ? { ...EMPTY, ...r, courses: [r.course], reviewDate: (r.reviewDate || r.createdAt || "").slice(0, 10) || today() }
        : { ...EMPTY, reviewDate: today(), courses: presetCourses || (fCourse ? [fCourse] : []) }
    );
  };
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async (e) => {
    e.preventDefault();
    if (!form.courses.length) return toast.error("Choose a course");
    setSaving(true);
    const body = {
      name: form.name,
      city: form.city,
      rating: form.rating,
      text: form.text,
      source: form.source,
      reviewDate: form.reviewDate ? new Date(form.reviewDate).toISOString() : null,
      isPublished: form.isPublished,
    };
    try {
      if (form._id) await api(`/api/admin/reviews/${form._id}`, "PUT", { ...body, course: form.courses[0] });
      else {
        const d = await api("/api/admin/reviews", "POST", { ...body, courses: form.courses });
        toast.success(d.count > 1 ? `Review added to ${d.count} courses` : "Review added");
      }
      if (form._id) toast.success("Review saved");
      setForm(null);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (r) => {
    try {
      await api(`/api/admin/reviews/${r._id}`, "PUT", { isPublished: !r.isPublished });
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const remove = async (r) => {
    if (!confirm(`Delete the review by ${r.name}?`)) return;
    try {
      await api(`/api/admin/reviews/${r._id}`, "DELETE");
      toast.success("Review deleted");
      setPicked((p) => p.filter((id) => id !== r._id));
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const bulk = async (action) => {
    if (!picked.length) return;
    if (action === "delete" && !confirm(`Delete ${picked.length} selected reviews?`)) return;
    try {
      const d = await api("/api/admin/reviews/bulk", "POST", { ids: picked, action });
      toast.success(`${d.count} reviews ${action === "delete" ? "deleted" : action === "publish" ? "published" : "hidden"}`);
      setPicked([]);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const allOnPage = pageRows.length > 0 && pageRows.every((r) => picked.includes(r._id));
  const togglePage = () =>
    setPicked((p) => (allOnPage ? p.filter((id) => !pageRows.some((r) => r._id === id)) : [...new Set([...p, ...pageRows.map((r) => r._id)])]));

  const viewCourse = (c) => {
    clearFilters();
    setFCourse(c._id);
    setTab("reviews");
  };

  // course picker in the form
  const formCourses = form ? form.courses.map((id) => courseById[id]).filter(Boolean) : [];
  const courseMatches = form
    ? courses
        .filter((c) => !form.courses.includes(c._id) && (!courseQ || c.title.toLowerCase().includes(courseQ.toLowerCase())))
        .slice(0, 10)
    : [];

  return (
    <div>
      <Head>
        <title>Course Reviews — SS Coaching</title>
      </Head>
      <SalesStyles />
      <style jsx global>{`
        .rv-stars {
          letter-spacing: 1px;
          color: #e2e8f0;
          white-space: nowrap;
        }
        .rv-stars .on {
          color: #f5a524;
        }
        .rv-dist {
          display: grid;
          gap: 5px;
          margin-top: 4px;
        }
        .rv-dist-row {
          display: grid;
          grid-template-columns: 26px 1fr 34px;
          align-items: center;
          gap: 8px;
          font-size: 0.75rem;
          color: #64748b;
        }
        .rv-dist-track {
          height: 7px;
          background: #f1f5f9;
          border-radius: 99px;
          overflow: hidden;
        }
        .rv-dist-fill {
          height: 100%;
          background: #f5a524;
          border-radius: 99px;
        }
        .rv-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #f1eefc;
          color: #5641ce;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex: none;
        }
        .rv-text {
          white-space: normal;
          max-width: 340px;
          font-size: 0.82rem;
          color: #475569;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
          overflow: hidden;
        }
        .rv-bulk {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
          background: #f1eefc;
          border-radius: 10px;
          padding: 8px 12px;
          margin-bottom: 12px;
          font-size: 0.85rem;
          color: #5641ce;
          font-weight: 600;
        }
        .rv-bulk button {
          border: 1px solid #d9d2fb;
          background: #fff;
          border-radius: 8px;
          padding: 5px 12px;
          font-size: 0.8rem;
          font-weight: 600;
          color: #334155;
        }
        .rv-bulk button.danger {
          color: #dc2626;
          border-color: #fecaca;
        }
        .rv-filters {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          align-items: center;
        }
        .rv-filters .sl-select {
          max-width: 230px;
        }
        .rv-link {
          background: none;
          border: none;
          padding: 0;
          color: #5641ce;
          font-weight: 600;
          font-size: 0.82rem;
        }
        .rv-zero {
          color: #dc2626;
          font-weight: 600;
        }
        .rv-starpick {
          display: flex;
          gap: 4px;
        }
        .rv-starpick button {
          background: none;
          border: none;
          padding: 0 2px;
          font-size: 28px;
          line-height: 1;
          color: #e2e8f0;
        }
        .rv-starpick button.on {
          color: #f5a524;
        }
        .rv-seg {
          display: flex;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          overflow: hidden;
        }
        .rv-seg button {
          flex: 1;
          background: #fff;
          border: none;
          padding: 8px 10px;
          font-weight: 600;
          font-size: 0.83rem;
          color: #475569;
        }
        .rv-seg button + button {
          border-left: 1px solid #e2e8f0;
        }
        .rv-seg button.on {
          background: #5641ce;
          color: #fff;
        }
        .rv-row {
          display: flex;
          gap: 10px;
        }
        .rv-row > div {
          flex: 1;
          min-width: 0;
        }
        .rv-picked {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #f1eefc;
          color: #5641ce;
          border-radius: 999px;
          padding: 3px 6px 3px 12px;
          font-size: 0.78rem;
          font-weight: 600;
          margin: 0 6px 6px 0;
        }
        .rv-picked button {
          background: none;
          border: none;
          color: #5641ce;
          font-weight: 700;
          padding: 0 4px;
        }
        .rv-picker {
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          margin-top: 6px;
          max-height: 220px;
          overflow-y: auto;
        }
        .rv-picker button {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          width: 100%;
          background: #fff;
          border: none;
          border-bottom: 1px solid #f1f5f9;
          padding: 8px 12px;
          font-size: 0.84rem;
          text-align: left;
        }
        .rv-picker button:hover {
          background: #f8fafc;
        }
        .rv-modal {
          width: 980px !important;
          max-width: calc(100vw - 32px) !important;
        }
        .rv-form-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
          gap: 28px;
          align-items: start;
        }
        .rv-form-grid .rv-picker {
          max-height: 380px;
        }
        @media (max-width: 860px) {
          .rv-form-grid {
            grid-template-columns: 1fr;
            gap: 12px;
          }
          .rv-form-grid .rv-picker {
            max-height: 240px;
          }
        }
        @media (max-width: 576px) {
          .rv-row {
            flex-direction: column;
            gap: 0;
          }
          .rv-filters .sl-select {
            max-width: none;
            flex: 1 1 45%;
          }
        }
      `}</style>
      <Topbar />

      <div className="d-flex" style={{ minHeight: "100vh" }}>
        <Sidebar />
        <AdminOffcanvas />

        <div className="flex-grow-1 sl-bg" style={{ minWidth: 0 }}>
          <div className="container-fluid p-4">
            <div className="sl-head">
              <div>
                <h4 className="sl-title">Course Reviews</h4>
                <p className="sl-sub">Published reviews give the rating and review count shown on the course cards on the website and in the course list.</p>
              </div>
              <button className="sl-btn" onClick={() => openForm(null)}>
                <FiPlus size={16} /> Add review
              </button>
            </div>

            <div className="sl-stats">
              <div className="sl-stat">
                <div className="sl-stat-label">Reviews</div>
                <div className="sl-stat-value">{reviews ? stats.total : "—"}</div>
                <div className="sl-stat-note">
                  {stats.published} published · {stats.hidden} hidden
                </div>
              </div>
              <div className="sl-stat">
                <div className="sl-stat-label">Average rating</div>
                <div className="sl-stat-value brand">{reviews ? (stats.avg ? stats.avg.toFixed(1) : "—") : "—"}</div>
                <div className="sl-stat-note">{stats.avg ? <Stars value={stats.avg} /> : "From published reviews"}</div>
              </div>
              <div className="sl-stat" style={{ cursor: "pointer" }} onClick={() => { setTab("courses"); setCCover("with"); }}>
                <div className="sl-stat-label">Courses with reviews</div>
                <div className="sl-stat-value">{reviews ? `${stats.covered} / ${stats.courses}` : "—"}</div>
                <div className="sl-stat-note">Have at least one published review</div>
              </div>
              <div className="sl-stat" style={{ cursor: "pointer" }} onClick={() => { setTab("courses"); setCCover("without"); }}>
                <div className="sl-stat-label">Courses without reviews</div>
                <div className={`sl-stat-value ${stats.uncovered ? "rv-zero" : ""}`}>{reviews ? stats.uncovered : "—"}</div>
                <div className="sl-stat-note">No rating shows on these cards</div>
              </div>
              <div className="sl-stat">
                <div className="sl-stat-label">Rating split</div>
                <div className="rv-dist">
                  {stats.dist.map(([n, count]) => (
                    <div key={n} className="rv-dist-row">
                      <span>{n} ★</span>
                      <div className="rv-dist-track">
                        <div className="rv-dist-fill" style={{ width: `${stats.published ? (count / stats.published) * 100 : 0}%` }} />
                      </div>
                      <span style={{ textAlign: "right" }}>{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="sl-tabs">
              {[
                ["reviews", `Reviews${reviews ? ` (${reviews.length})` : ""}`],
                ["courses", `By course${courses.length ? ` (${courses.length})` : ""}`],
                ["seo", "SEO and page text"],
              ].map(([k, label]) => (
                <button key={k} className={`sl-tab ${tab === k ? "active" : ""}`} onClick={() => setTab(k)}>
                  {label}
                </button>
              ))}
            </div>

            {tab === "reviews" && (
              <div className="sl-card">
                <div className="sl-toolbar">
                  <div className="sl-search">
                    <span className="sl-search-icon">
                      <FiSearch size={15} />
                    </span>
                    <input placeholder="Search name, city, review text or course" value={q} onChange={(e) => setQ(e.target.value)} />
                  </div>
                  {[
                    ["all", "All"],
                    ["published", "Published"],
                    ["hidden", "Hidden"],
                  ].map(([k, label]) => (
                    <button key={k} className={`sl-chip ${fStatus === k ? "active" : ""}`} onClick={() => setFStatus(k)}>
                      {label}
                    </button>
                  ))}
                </div>
                <div className="rv-filters" style={{ marginBottom: 14 }}>
                  <select className="sl-select" value={fCourse} onChange={(e) => setFCourse(e.target.value)}>
                    <option value="">All courses</option>
                    {courses.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.title} ({c.count})
                      </option>
                    ))}
                  </select>
                  <select className="sl-select" value={fBatch} onChange={(e) => setFBatch(e.target.value)}>
                    <option value="">All classes</option>
                    {batches.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                  <select className="sl-select" value={fRating} onChange={(e) => setFRating(e.target.value)}>
                    <option value="">Any rating</option>
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>
                    ))}
                  </select>
                  <select className="sl-select" value={fSource} onChange={(e) => setFSource(e.target.value)}>
                    <option value="">Any source</option>
                    {SOURCES.map(([k, l]) => (
                      <option key={k} value={k}>{l}</option>
                    ))}
                  </select>
                  <select className="sl-select" value={sort} onChange={(e) => setSort(e.target.value)}>
                    <option value="newest">Newest review date</option>
                    <option value="oldest">Oldest review date</option>
                    <option value="added">Recently added</option>
                    <option value="high">Highest rating</option>
                    <option value="low">Lowest rating</option>
                  </select>
                  {anyFilter && (
                    <button className="rv-link" onClick={clearFilters}>
                      Clear filters
                    </button>
                  )}
                  <span className="sl-faint" style={{ marginLeft: "auto", fontSize: "0.8rem" }}>
                    {shown.length} of {reviews?.length || 0}
                  </span>
                </div>

                {picked.length > 0 && (
                  <div className="rv-bulk">
                    {picked.length} selected
                    <button onClick={() => bulk("publish")}>Publish</button>
                    <button onClick={() => bulk("hide")}>Hide</button>
                    <button className="danger" onClick={() => bulk("delete")}>Delete</button>
                    <button onClick={() => setPicked([])}>Clear</button>
                  </div>
                )}

                <div className="sl-table-wrap">
                  <table className="sl-table">
                    <thead>
                      <tr>
                        <th style={{ width: 34 }}>
                          <input type="checkbox" checked={allOnPage} onChange={togglePage} aria-label="Select all on this page" />
                        </th>
                        <th>Reviewer</th>
                        <th>Course</th>
                        <th>Rating</th>
                        <th>Review</th>
                        <th>Source</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th className="num">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {!reviews && (
                        <tr>
                          <td colSpan={9} className="sl-empty">Loading…</td>
                        </tr>
                      )}
                      {reviews && !shown.length && (
                        <tr>
                          <td colSpan={9} className="sl-empty">{reviews.length ? "No reviews match these filters." : "No reviews yet. Add the first one."}</td>
                        </tr>
                      )}
                      {pageRows.map((r) => {
                        const c = courseById[r.course];
                        return (
                          <tr key={r._id}>
                            <td>
                              <input
                                type="checkbox"
                                checked={picked.includes(r._id)}
                                onChange={() => setPicked((p) => (p.includes(r._id) ? p.filter((id) => id !== r._id) : [...p, r._id]))}
                                aria-label={`Select review by ${r.name}`}
                              />
                            </td>
                            <td>
                              <div className="d-flex align-items-center gap-2">
                                <span className="rv-avatar">{(r.name || "?").charAt(0).toUpperCase()}</span>
                                <div>
                                  <div className="sl-strong">{r.name}</div>
                                  {r.city && <div className="sl-faint" style={{ fontSize: "0.76rem" }}>{r.city}</div>}
                                </div>
                              </div>
                            </td>
                            <td style={{ whiteSpace: "normal", maxWidth: 220, fontSize: "0.82rem" }}>
                              {c ? c.title : <span className="sl-faint">Deleted course</span>}
                              {c?.batch && <div className="sl-faint" style={{ fontSize: "0.74rem" }}>{c.batch}</div>}
                            </td>
                            <td>
                              <Stars value={r.rating} />
                            </td>
                            <td>
                              <div className="rv-text" title={r.text}>{r.text || <span className="sl-faint">No text</span>}</div>
                            </td>
                            <td>
                              <span className="sl-tag">{SOURCE_LABEL[r.source] || r.source}</span>
                            </td>
                            <td style={{ fontSize: "0.8rem" }}>{day(r.reviewDate || r.createdAt)}</td>
                            <td>
                              <span className={`sl-pill ${r.isPublished ? "active" : "inactive"}`}>{r.isPublished ? "Published" : "Hidden"}</span>
                            </td>
                            <td className="num">
                              <div className="d-inline-flex gap-1 align-items-center">
                                <button className="sl-icon-btn sm" title={r.isPublished ? "Hide" : "Publish"} onClick={() => togglePublish(r)}>
                                  {r.isPublished ? <FiEyeOff size={14} /> : <FiEye size={14} />}
                                </button>
                                <button className="sl-icon-btn sm brand" title="Edit" onClick={() => openForm(r)}>
                                  <FiEdit2 size={14} />
                                </button>
                                <button className="sl-icon-btn sm danger" title="Delete" onClick={() => remove(r)}>
                                  <FiTrash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {pages > 1 && (
                  <div className="sl-pager">
                    <button disabled={page === 1} onClick={() => setPage(page - 1)}>
                      Prev
                    </button>
                    <span>
                      Page {page} of {pages}
                    </span>
                    <button disabled={page >= pages} onClick={() => setPage(page + 1)}>
                      Next
                    </button>
                  </div>
                )}
              </div>
            )}

            {tab === "seo" && <CourseSeoTab />}

            {tab === "courses" && (
              <div className="sl-card">
                <div className="sl-toolbar">
                  <div className="sl-search">
                    <span className="sl-search-icon">
                      <FiSearch size={15} />
                    </span>
                    <input placeholder="Search a course" value={cq} onChange={(e) => setCq(e.target.value)} />
                  </div>
                  {[
                    ["all", "All courses"],
                    ["with", "With reviews"],
                    ["without", "Without reviews"],
                  ].map(([k, label]) => (
                    <button key={k} className={`sl-chip ${cCover === k ? "active" : ""}`} onClick={() => setCCover(k)}>
                      {label}
                    </button>
                  ))}
                </div>
                <div className="rv-filters" style={{ marginBottom: 14 }}>
                  <select className="sl-select" value={cBatch} onChange={(e) => setCBatch(e.target.value)}>
                    <option value="">All classes</option>
                    {batches.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                  <select className="sl-select" value={cType} onChange={(e) => setCType(e.target.value)}>
                    <option value="">Bundles and subjects</option>
                    <option value="bundle">Bundles only</option>
                    <option value="subject">Single subjects only</option>
                  </select>
                  <select className="sl-select" value={cStatus} onChange={(e) => setCStatus(e.target.value)}>
                    <option value="">Any course status</option>
                    <option value="published">Published courses</option>
                    <option value="draft">Draft courses</option>
                  </select>
                  {cCover === "without" && courseRows.length > 0 && (
                    <button className="rv-link" onClick={() => openForm(null, courseRows.map((c) => c._id))}>
                      Add one review to all {courseRows.length} shown
                    </button>
                  )}
                  <span className="sl-faint" style={{ marginLeft: "auto", fontSize: "0.8rem" }}>
                    {courseRows.length} of {courses.length}
                  </span>
                </div>

                <div className="sl-table-wrap">
                  <table className="sl-table">
                    <thead>
                      <tr>
                        <th>Course</th>
                        <th>Class</th>
                        <th>Type</th>
                        <th>Course status</th>
                        <th className="num">Reviews</th>
                        <th>Rating on card</th>
                        <th>Last added</th>
                        <th className="num">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {!reviews && (
                        <tr>
                          <td colSpan={8} className="sl-empty">Loading…</td>
                        </tr>
                      )}
                      {reviews && !courseRows.length && (
                        <tr>
                          <td colSpan={8} className="sl-empty">No courses match.</td>
                        </tr>
                      )}
                      {courseRows.map((c) => (
                        <tr key={c._id}>
                          <td className="sl-strong" style={{ whiteSpace: "normal", maxWidth: 300 }}>{c.title}</td>
                          <td>{c.batch}</td>
                          <td>{typeLabel(c)}</td>
                          <td>
                            <span className={`sl-pill ${c.status === "published" ? "active" : "inactive"}`}>{c.status || "—"}</span>
                          </td>
                          <td className="num">
                            {c.published ? <span className="sl-strong">{c.published}</span> : <span className="rv-zero">0</span>}
                            {c.count > c.published && <span className="sl-faint"> + {c.count - c.published} hidden</span>}
                          </td>
                          <td>
                            {c.published ? (
                              <span className="d-inline-flex align-items-center gap-2">
                                <Stars value={c.avg} /> <span className="sl-strong">{c.avg.toFixed(1)}</span>
                                <span className="sl-faint">({c.published})</span>
                              </span>
                            ) : (
                              <span className="sl-faint">Not shown</span>
                            )}
                          </td>
                          <td style={{ fontSize: "0.8rem" }}>{c.lastAdded ? day(c.lastAdded) : <span className="sl-faint">—</span>}</td>
                          <td className="num">
                            <div className="d-inline-flex gap-2 align-items-center">
                              {c.count > 0 && (
                                <button className="rv-link" onClick={() => viewCourse(c)}>
                                  View
                                </button>
                              )}
                              <button className="sl-icon-btn sm brand" title="Add a review to this course" onClick={() => openForm(null, [c._id])}>
                                <FiPlus size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {form && (
        <div className="sl-modal-backdrop" onClick={() => !saving && setForm(null)}>
          {/* <form className="sl-modal" style={{ maxWidth: 620 }} onClick={(e) => e.stopPropagation()} onSubmit={save}> */}
          <form className="sl-modal rv-modal" onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <div className="sl-modal-head">
              <h5 style={{ margin: 0, fontWeight: 700 }}>{form._id ? `Edit review by ${form.name}` : "Add review"}</h5>
            </div>
            {/* <div className="sl-modal-body" style={{ maxHeight: "70vh", overflowY: "auto" }}> */}
            <div className="sl-modal-body rv-form-grid" style={{ maxHeight: "72vh", overflowY: "auto" }}>
              <div className="rv-form-col">
              <label className="sl-label">{form._id ? "Course" : "Courses"}</label>
              {form._id ? (
                <select className="sl-input" value={form.courses[0] || ""} onChange={(e) => set("courses", [e.target.value])}>
                  {courses.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              ) : (
                <>
                  <div>
                    {formCourses.map((c) => (
                      <span key={c._id} className="rv-picked">
                        {c.title}
                        <button type="button" title="Remove" onClick={() => set("courses", form.courses.filter((id) => id !== c._id))}>
                          ×
                        </button>
                      </span>
                    ))}
                    {formCourses.length > 1 && (
                      <button type="button" className="rv-link" onClick={() => set("courses", [])}>
                        Remove all
                      </button>
                    )}
                  </div>
                  <input className="sl-input" placeholder="Search a course to add" value={courseQ} onChange={(e) => setCourseQ(e.target.value)} />
                  {courseMatches.length > 0 && (courseQ || !form.courses.length) && (
                    <div className="rv-picker">
                      {courseMatches.map((c) => (
                        <button type="button" key={c._id} onClick={() => set("courses", [...form.courses, c._id])}>
                          <span>
                            {c.title}
                            {c.status !== "published" && <span className="sl-faint"> · {c.status}</span>}
                          </span>
                          <span className="sl-faint">{c.published} reviews</span>
                        </button>
                      ))}
                    </div>
                  )}
                  <p className="sl-hint">Pick more than one course to add the same review to each of them.</p>
                </>
              )}
              </div>

              <div className="rv-form-col">
              {/* <div className="rv-row" style={{ marginTop: 12 }}> */}
              <div className="rv-row">
                <div>
                  <label className="sl-label">Reviewer name</label>
                  <input className="sl-input" maxLength={60} value={form.name} onChange={(e) => set("name", e.target.value)} autoFocus />
                </div>
                <div>
                  <label className="sl-label">City (optional)</label>
                  <input className="sl-input" maxLength={60} value={form.city} onChange={(e) => set("city", e.target.value)} />
                </div>
              </div>

              <label className="sl-label" style={{ marginTop: 12 }}>Rating</label>
              <div className="rv-starpick" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button type="button" key={n} className={n <= form.rating ? "on" : ""} onClick={() => set("rating", n)} aria-label={`${n} star${n > 1 ? "s" : ""}`}>
                    ★
                  </button>
                ))}
                <span className="sl-faint" style={{ alignSelf: "center", marginLeft: 8, fontSize: "0.85rem" }}>{form.rating} of 5</span>
              </div>

              <label className="sl-label" style={{ marginTop: 12 }}>Review</label>
              <textarea className="sl-input" rows={4} maxLength={1500} value={form.text} onChange={(e) => set("text", e.target.value)} />
              <p className="sl-hint" style={{ textAlign: "right" }}>{form.text.length} / 1500</p>

              <label className="sl-label">Source</label>
              <div className="rv-seg" style={{ marginBottom: 12 }}>
                {SOURCES.map(([k, l]) => (
                  <button type="button" key={k} className={form.source === k ? "on" : ""} onClick={() => set("source", k)}>
                    {l}
                  </button>
                ))}
              </div>

              <div className="rv-row">
                <div>
                  <label className="sl-label">Review date</label>
                  <input type="date" className="sl-input" max={today()} value={form.reviewDate} onChange={(e) => set("reviewDate", e.target.value)} />
                </div>
                <div className="d-flex align-items-end justify-content-between" style={{ paddingBottom: 6 }}>
                  <div style={{ fontSize: "0.86rem", color: "#334155" }}>
                    Published
                    <small className="sl-faint" style={{ display: "block", fontSize: "0.75rem" }}>Off: saved but not counted</small>
                  </div>
                  <button type="button" className={`sl-switch ${form.isPublished ? "on" : ""}`} onClick={() => set("isPublished", !form.isPublished)} />
                </div>
              </div>
              </div>
            </div>
            <div className="sl-modal-foot">
              <button type="button" className="sl-btn-ghost" disabled={saving} onClick={() => setForm(null)}>
                Cancel
              </button>
              <button type="submit" className="sl-btn" disabled={saving || !form.courses.length || !form.name.trim()}>
                {saving ? "Saving…" : form._id ? "Save" : form.courses.length > 1 ? `Add to ${form.courses.length} courses` : "Add review"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export const getServerSideProps = withAdminAuth(async () => ({ props: {} }), { feature: "reviews" });
