// Homepage band right under the hero: the two NIOS online admission products
// (Class 12th and Class 10th). Prices and launch mode come from the public
// admission config, so whatever admin sets shows here too.
import { useEffect, useState } from "react";
import Link from "next/link";

const PRODUCTS = [
  { id: "12", level: "NIOS Senior Secondary", label: "Class 12th", batch: "Tarang Pro Batch" },
  { id: "10", level: "NIOS Secondary", label: "Class 10th", batch: "Yash Pro Batch" },
];
const POINTS = ["Admission", "TMA support", "Practical support", "Live classes"];
const STEPS = ["Fill details", "Upload documents", "We verify", "Pay and done"];

const rupee = (n) => (n ? `₹${Number(n).toLocaleString("en-IN")}` : "");

export default function HomeAdmission() {
  const [cfg, setCfg] = useState(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/online-admission/config")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => alive && d && setCfg(d))
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  const live = cfg?.launch_mode === "live";

  return (
    <section className="ha-band">
      <div className="container">
        <div className="ha-wrap">
          <div className="ha-intro">
            <span className="ha-kicker">{live ? "Admissions open" : "Coming soon"}</span>
            <h2 className="ha-title">NIOS Online Admission</h2>
            <p className="ha-sub">
              Apply from home in a few minutes. Our team checks your documents first,
              you pay only after verification.
            </p>
            <ol className="ha-steps">
              {STEPS.map((t, i) => (
                <li key={t}><span>{i + 1}</span>{t}</li>
              ))}
            </ol>
            <Link href="/nios-online-admission" className="ha-more">How it works</Link>
          </div>

          <div className="ha-cards">
            {PRODUCTS.map((p) => {
              const price = cfg?.packages?.[p.id]?.price;
              return (
                <div key={p.id} className="ha-card">
                  <div className="ha-level">{p.level}</div>
                  <h3 className="ha-label">{p.label}</h3>
                  <div className="ha-price">
                    {price ? rupee(price) : <span className="ha-price-wait">&nbsp;</span>}
                  </div>
                  <div className="ha-note">{cfg?.packages?.[p.id]?.tagline || "Complete NIOS package"}</div>
                  <ul className="ha-list">
                    {POINTS.map((t) => <li key={t}>{t}</li>)}
                    <li className="ha-batch">{p.batch} included</li>
                  </ul>
                  <Link
                    href={live ? `/nios-online-admission/start/${p.id}` : "/nios-online-admission"}
                    className="ha-cta"
                  >
                    {live ? `Apply for ${p.label}` : "Get notified"}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
