// Searchable dropdown for state / district / city that also takes a name
// that is not in the list ("Add ..."), so no student is ever stuck.
import { useEffect, useRef, useState } from "react";
import a from "./App.module.css";

export default function PlacePick({ value = "", options = [], onChange, placeholder, disabled, loading }) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const box = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const q = value.trim().toLowerCase();
  const exact = options.some((o) => o.toLowerCase() === q);
  // While the box still shows a picked value, list everything
  const shown = (exact ? options : options.filter((o) => o.toLowerCase().includes(q))).slice(0, 100);
  const canAdd = q.length > 1 && !exact;
  const items = [...shown.map((o) => ({ label: o, value: o })), ...(canAdd ? [{ label: `Add "${value.trim()}"`, value: value.trim(), add: true }] : [])];

  const pick = (v) => { onChange(v); setOpen(false); };
  const onKey = (e) => {
    if (!open && (e.key === "ArrowDown" || e.key === "Enter")) { setOpen(true); return; }
    if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => Math.min(h + 1, items.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
    else if (e.key === "Enter" && open && items[hi]) { e.preventDefault(); pick(items[hi].value); }
    else if (e.key === "Escape") setOpen(false);
  };

  return (
    <div ref={box} style={{ position: "relative" }}>
      <input
        className={a.input}
        value={value}
        placeholder={loading ? "Loading…" : placeholder}
        disabled={disabled}
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        onFocus={() => { setOpen(true); setHi(0); }}
        onChange={(e) => { onChange(e.target.value); setOpen(true); setHi(0); }}
        onKeyDown={onKey}
        style={{ paddingRight: 34 }}
      />
      <span aria-hidden style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: "#94a3b8", fontSize: 11 }}>▼</span>
      {open && !disabled && (items.length > 0 || options.length > 0) && (
        <div role="listbox" style={{
          position: "absolute", zIndex: 30, left: 0, right: 0, top: "calc(100% + 4px)", maxHeight: 260, overflowY: "auto",
          background: "#fff", border: "1px solid #cbd5e1", borderRadius: 10, boxShadow: "0 8px 24px rgba(15,23,42,.12)", padding: 4,
        }}>
          {items.length ? items.map((it, i) => (
            <div key={(it.add ? "+" : "") + it.label} role="option" aria-selected={i === hi}
              onMouseDown={(e) => { e.preventDefault(); pick(it.value); }}
              onMouseEnter={() => setHi(i)}
              style={{
                padding: "8px 10px", borderRadius: 6, cursor: "pointer", fontSize: 14,
                background: i === hi ? "#f1effd" : "transparent",
                color: it.add ? "#5641ce" : "#0f172a", fontWeight: it.add ? 600 : 400,
                borderTop: it.add && i > 0 ? "1px solid #e2e8f0" : 0,
              }}>
              {it.label}
            </div>
          )) : <div style={{ padding: "8px 10px", fontSize: 13, color: "#64748b" }}>Type the name</div>}
        </div>
      )}
    </div>
  );
}
