// Layout of the "Approved forms" pages (read only). Sidebar and top bar are hidden when printing.
import Head from "next/head";
import AdminOffcanvas from "@/components/dashboard/AdminOffcanvas";
import Sidebar from "@/components/dashboard/Sidebar";
import Topbar from "@/components/dashboard/Topbar";

export const fmtDT = (s) => (s ? new Date(s).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }) : "-");

// Shared styles of the approved-forms list and form view
export const AF_CSS = `
        .af-wrap { background: #f6f7fb; min-height: 100vh; }
        .af-card { background: #fff; border: 1px solid #e6e8f0; border-radius: 12px; padding: 18px 20px; margin-bottom: 16px; }
        .af-title { font-size: 24px; font-weight: 700; color: #1d1d2b; margin: 0; }
        .af-sub { color: #6b6f80; font-size: 14px; margin: 4px 0 0; }
        .af-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
        .af-table th { text-align: left; font-size: 11.5px; letter-spacing: .04em; text-transform: uppercase; color: #6b6f80; padding: 10px 10px; border-bottom: 1px solid #e6e8f0; background: #fafbfd; white-space: nowrap; }
        .af-table td { padding: 11px 10px; border-bottom: 1px solid #f0f1f5; vertical-align: top; color: #1d1d2b; }
        .af-muted { color: #6b6f80; font-size: 12.5px; }
        .af-btn { display: inline-flex; align-items: center; gap: 6px; border: 1px solid #d9dbe6; background: #fff; color: #3f3dc8; border-radius: 8px; padding: 6px 12px; font-size: 13px; font-weight: 600; text-decoration: none; cursor: pointer; white-space: nowrap; }
        .af-btn:hover { background: #f4f4fb; }
        .af-input { border: 1px solid #d9dbe6; border-radius: 8px; padding: 8px 12px; font-size: 14px; min-width: 280px; }
        .af-kv { display: grid; grid-template-columns: 220px 1fr; border-top: 1px solid #f0f1f5; }
        .af-kv dt, .af-kv dd { padding: 8px 4px; border-bottom: 1px solid #f0f1f5; margin: 0; font-size: 14px; }
        .af-kv dt { color: #6b6f80; font-weight: 500; }
        .af-kv dd { color: #1d1d2b; }
        .af-h { font-size: 13px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; color: #3f3dc8; margin: 0 0 8px; }
        @media (max-width: 640px) { .af-kv { grid-template-columns: 1fr; } .af-kv dt { border-bottom: 0; padding-bottom: 0; } }
        @media print {
          .no-print { display: none !important; }
          .af-root > .d-flex > *:not(.af-wrap), .af-root > .dashboard-navbar { display: none !important; }
          .af-root > .d-flex { padding-top: 0 !important; height: auto !important; overflow: visible !important; }
          .af-root .af-wrap { margin-left: 0 !important; height: auto !important; overflow: visible !important; }
          .af-wrap { background: #fff; }
          .af-card { border: 0; padding: 0 0 10px; margin: 0 0 10px; break-inside: avoid; }
          .af-print-p { padding: 0 !important; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      `;

export default function ApprovedShell({ title, children }) {
  return (
    <div className="af-root">
      <Head><title>{`${title} | Approved forms`}</title></Head>
      <style>{AF_CSS}</style>
      {/* Same structure as the other admin pages (Sidebar must be a direct child of the flex row) */}
      <Topbar />
      <AdminOffcanvas />
      <div className="d-flex" style={{ minHeight: "100vh" }}>
        <Sidebar />
        <div className="flex-grow-1 af-wrap" style={{ minWidth: 0 }}>
          <div className="container-fluid p-4 af-print-p">{children}</div>
        </div>
      </div>
    </div>
  );
}
