// Year picker for "year of passing" / "year of exam": a short dropdown of recent
// years, plus "Other year" which opens a small box to type any 4-digit year.
import { useState } from "react";

const RECENT = 12; // this year and the 11 before it

export default function YearSelect({ value, onChange, className, style }) {
  const now = new Date().getFullYear();
  const years = Array.from({ length: RECENT }, (_, i) => String(now - i));
  const v = String(value || "");
  // A saved year outside the short list still shows as picked
  const opts = v && !years.includes(v) ? [v, ...years] : years;
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");

  if (typing) {
    const ok = /^(19|20)\d{2}$/.test(draft) && +draft <= now;
    const done = () => { if (ok) onChange(draft); setTyping(false); setDraft(""); };
    return (
      <div style={{ display: "flex", gap: 8, ...style }}>
        <input
          className={className} style={{ flex: 1 }} autoFocus inputMode="numeric" maxLength={4}
          placeholder="Type year, e.g. 2008" value={draft}
          onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 4))}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); done(); } }}
        />
        <a href="#" onClick={(e) => { e.preventDefault(); done(); }} style={{ alignSelf: "center", fontWeight: 600, opacity: ok ? 1 : 0.45 }}>Add</a>
        <a href="#" onClick={(e) => { e.preventDefault(); setTyping(false); setDraft(""); }} style={{ alignSelf: "center" }}>Cancel</a>
      </div>
    );
  }

  return (
    <select
      className={className} style={style} value={v}
      onChange={(e) => (e.target.value === "__other" ? setTyping(true) : onChange(e.target.value))}
    >
      <option value="">Choose year</option>
      {opts.map((y) => <option key={y} value={y}>{y}</option>)}
      <option value="__other">Other year (add)</option>
    </select>
  );
}
