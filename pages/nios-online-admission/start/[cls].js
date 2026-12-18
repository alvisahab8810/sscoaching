import { useEffect, useState } from "react";
import { startUrl, clsFromKlass } from "@/lib/onlineAdmission/startUrl";
import Link from "next/link";
import { useRouter } from "next/router";
import { toast } from "sonner";
import StudentShell, { useStudent, toLogin } from "@/components/OnlineAdmission/StudentShell";
import { api } from "@/components/OnlineAdmission/client";
import { Field, Spinner, cx } from "@/components/OnlineAdmission/ui";
import PlacePick from "@/components/OnlineAdmission/PlacePick";
import a from "@/components/OnlineAdmission/App.module.css";
import { StartSteps, CourseInside, FormTrust } from "@/components/OnlineAdmission/StartInfo";
import x from "@/components/OnlineAdmission/StartInfo.module.css";

// Step 1 of the admission: basic details only. The file then reaches our team,
// who call the student, fill the full form and open the documents step.
export default function StartAdmission() {
  const router = useRouter();
  // The details can be filled without a login; the OTP is asked only when they are sent
  const me = useStudent({ required: false });
  // const cls = String(router.query.cls || "");
  // Opened as /nios-online-courses/class10th/complete-package (klass) or the old /start/test (cls)
  const cls = String(router.query.cls || clsFromKlass(router.query.klass) || "");
  const isTest = cls === "test";
  const klass = isTest ? "10" : cls;
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [errs, setErrs] = useState({});
  const [block, setBlock] = useState("1");
  const [pkg, setPkg] = useState({ price: 0, inclusions: [] }); // for the steps and the course panel
  const [f, setF] = useState({ full_name: "", father_name: "", mother_name: "", email: "", dob: "", address: {} });
  const [track, setTrack] = useState("");
  // Address dropdowns: states -> districts -> places (from the pincode list)
  const [opts, setOpts] = useState({ states: [], districts: [], places: [] });
  const [optBusy, setOptBusy] = useState("");

  useEffect(() => {
    if (me === undefined || !router.isReady) return;
    if (!["10", "12", "test"].includes(cls)) {
      router.replace("/nios-online-admission");
      return;
    }
    if (["science", "commerce"].includes(router.query.track)) setTrack(router.query.track);
    (async () => {
      try {
        const [cfg, mine] = await Promise.all([api("GET", "/config"), me ? api("GET", "/my/applications") : { applications: [] }]);
        setBlock(cfg.current_block || "1");
        setPkg({ price: cfg.packages?.[klass]?.price || 0, inclusions: (cfg.inclusions || []).map((i) => i.title) });
        // A file already sent for this class: go straight to it
        const open = (mine.applications || []).find((x) => x.class === klass && x.status !== "cancelled" && !!x.is_test === isTest);
        if (open && open.status !== "draft") {
          dropDraft();
          router.replace(`/nios-online-admission/app/${open.id}`);
          return;
        }
        const pre = open?.form || {};
        const saved = readDraft();
        const form = saved || {
          full_name: pre.full_name || me?.name || "", father_name: pre.father_name || "",
          mother_name: pre.mother_name || "", email: pre.email || "",
          dob: pre.dob || "", address: { ...(pre.address || {}) },
        };
        setF(form);
        setReady(true);
        // Back from the OTP with the details filled before it: send them now
        if (me && saved && router.query.send === "1") submit(form, cfg.current_block || "1");
      } catch (e) {
        if (e.status === 401) toLogin(router);
        else setError(e.message);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me, cls]);

  const st = f.address.state || "";
  const dist = f.address.district || "";
  useEffect(() => {
    if (!ready || opts.states.length) return;
    api("GET", "/places").then((r) => setOpts((o) => ({ ...o, states: r.states || [] }))).catch(() => {});
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!opts.states.includes(st)) { setOpts((o) => ({ ...o, districts: [], places: [] })); return; }
    setOptBusy("district");
    api("GET", `/places?state=${encodeURIComponent(st)}`)
      .then((r) => setOpts((o) => ({ ...o, districts: r.districts || [] }))).catch(() => {}).finally(() => setOptBusy(""));
  }, [st, opts.states]);
  useEffect(() => {
    if (!opts.districts.includes(dist)) { setOpts((o) => ({ ...o, places: [] })); return; }
    setOptBusy("city");
    api("GET", `/places?state=${encodeURIComponent(st)}&district=${encodeURIComponent(dist)}`)
      .then((r) => setOpts((o) => ({ ...o, places: r.places || [] }))).catch(() => {}).finally(() => setOptBusy(""));
  }, [dist, opts.districts]); // eslint-disable-line react-hooks/exhaustive-deps

  // Changing the state clears the district and city; changing the district clears the city
  const setPlace = (k) => (v) => {
    const next = { ...f.address, [k]: v };
    if (k === "state" && v !== f.address.state) { next.district = ""; next.city = ""; }
    if (k === "district" && v !== f.address.district) next.city = "";
    setF({ ...f, address: next });
    setErrs({ ...errs, [`address.${k}`]: "" });
  };
  // A full pincode fills an empty state / district
  const setPin = (e) => {
    const pin = e.target.value.replace(/\D/g, "").slice(0, 6);
    setF((x) => ({ ...x, address: { ...x.address, pincode: pin } }));
    setErrs({ ...errs, "address.pincode": "" });
    if (pin.length === 6 && !f.address.state) {
      api("GET", `/pincode/${pin}`).then((r) => {
        if (r.state) setF((x) => (x.address.state ? x : { ...x, address: { ...x.address, state: r.state, district: r.district || "" } }));
      }).catch(() => {});
    }
  };

  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErrs({ ...errs, [k]: "" }); };
  const setAd = (k) => (e) => { setF({ ...f, address: { ...f.address, [k]: e.target.value } }); setErrs({ ...errs, [`address.${k}`]: "" }); };
  const ad = (k, label, props = {}) => (
    <Field label={label} err={errs[`address.${k}`]}>
      <input className={a.input} value={f.address[k] || ""} onChange={setAd(k)} {...props} />
    </Field>
  );

  // Details typed before the OTP, kept for this tab only
  const draftKey = `oa_start_${cls}`;
  function readDraft() {
    try { return JSON.parse(sessionStorage.getItem(draftKey) || "null"); } catch { return null; }
  }
  function dropDraft() {
    try { sessionStorage.removeItem(draftKey); } catch {}
  }

  async function submit(data, blk) {
    setBusy(true);
    try {
      const body = { class: klass, stream: "1", block: blk, basic: data, ...(klass === "12" ? { track } : {}), ...(isTest ? { test: true } : {}) };
      const r = await api("POST", "/my/applications", body);
      dropDraft();
      toast.success("Details sent. Our team will call you soon.");
      router.replace(`/nios-online-admission/app/${r.id}`);
    } catch (err) {
      if (err.status === 401) return toLogin(router);
      if (err.errors) setErrs(err.errors);
      toast.error(err.message);
      setBusy(false);
    }
  }

  const send = async (e) => {
    e.preventDefault();
    const local = {};
    if (f.full_name.trim().length < 2) local.full_name = "Enter your name";
    if (f.father_name.trim().length < 2) local.father_name = "Enter father's name";
    if (f.mother_name.trim().length < 2) local.mother_name = "Enter mother's name";
    if (!f.dob) local.dob = "Enter your date of birth";
    for (const [k, m] of [["line1", "Enter house / street"], ["city", "Enter village / town / city"], ["district", "Enter district"], ["state", "Enter state"]]) {
      if (!String(f.address[k] || "").trim()) local[`address.${k}`] = m;
    }
    if (!/^[1-9]\d{5}$/.test(f.address.pincode || "")) local["address.pincode"] = "Enter the 6-digit pincode";
    // if (klass === "12" && !track) local.track = "Choose Science or Commerce";
    if (Object.keys(local).length) { setErrs(local); return toast.error("Please fill the highlighted fields"); }
    // Not logged in: keep the details, verify the mobile number, then come back and send
    if (!me) {
      try { sessionStorage.setItem(draftKey, JSON.stringify(f)); } catch {}
      // router.push("/nios-online-admission/login?next=" + encodeURIComponent(`/nios-online-admission/start/${cls}?send=1`));
      router.push("/nios-online-admission/login?next=" + encodeURIComponent(startUrl(cls, "send=1")));
      return;
    }
    submit(f, block);
  };

  return (
    <StudentShell title="Start admission" me={me} guest>
      {error ? (
        <div className={a.card}>
          <h3>Could not start the admission</h3>
          <p className={a.muted} style={{ marginTop: 8 }}>{error}</p>
          <Link href="/nios-online-admission" className={`${a.btn} ${a.ghost}`}>Go back</Link>
        </div>
      ) : !ready ? (
        <Spinner />
      ) : (
        <div className={x.layout}>
        <StartSteps klass={klass} price={pkg.price} />
        <div className={x.cols}>
        <div className={x.formCol}>
        <form className={a.card} onSubmit={send} style={{ maxWidth: 560, margin: "0 auto" }}>
          {/* <span className={cx(a.tiny, a.muted)}>Step 1 of 4</span> */}
          <span className={cx(a.tiny, a.muted)}>Step 1 of 6</span>
          <h2 style={{ margin: "4px 0 6px" }}>Class {klass}th admission: your basic details</h2>
          <p className={cx(a.small, a.muted)} style={{ marginBottom: 14 }}>
            Our team will call you on {me?.mobile || "your mobile number"}, fill the rest of your form with you and tell you which documents to upload.
          </p>

          {/* Stream is not asked at signup; the team sets it on the file.
          {klass === "12" && (
            <Field label="Your stream" err={errs.track}>
              <div className={a.row}>
                {[["science", "Science"], ["commerce", "Commerce"]].map(([k, l]) => (
                  <button key={k} type="button" aria-pressed={track === k}
                    className={cx(a.btn, a.grow, track !== k && a.ghost)}
                    onClick={() => { setTrack(k); setErrs({ ...errs, track: "" }); }}>
                    {l}
                  </button>
                ))}
              </div>
            </Field>
          )} */}
          <Field label={klass === "12" ? "Full name (as on your 10th marksheet)" : "Full name (as on Aadhaar)"} err={errs.full_name}>
            <input className={a.input} autoComplete="name" value={f.full_name} onChange={set("full_name")} />
          </Field>
          <Field label="Father's name" err={errs.father_name}>
            <input className={a.input} value={f.father_name} onChange={set("father_name")} />
          </Field>
          <Field label="Mother's name" err={errs.mother_name}>
            <input className={a.input} value={f.mother_name} onChange={set("mother_name")} />
          </Field>
          <Field label="Date of birth" err={errs.dob}>
            <input className={a.input} type="date" max={new Date().toISOString().slice(0, 10)} value={f.dob} onChange={set("dob")} />
          </Field>
          <h4 style={{ margin: "14px 0 6px" }}>Your permanent address</h4>
          {ad("line1", "House no. / street / area", { autoComplete: "street-address" })}
          <div className={a.grid2}>
            <Field label="State" err={errs["address.state"]}>
              <PlacePick value={st} options={opts.states} onChange={setPlace("state")} placeholder="Choose or type state" loading={!opts.states.length} />
            </Field>
            <Field label="District" err={errs["address.district"]}>
              <PlacePick value={dist} options={opts.districts} onChange={setPlace("district")}
                placeholder={st ? "Choose or type district" : "Choose the state first"} loading={optBusy === "district"} />
            </Field>
          </div>
          <div className={a.grid2}>
            <Field label="Village / town / city" err={errs["address.city"]}>
              <PlacePick value={f.address.city || ""} options={opts.places} onChange={setPlace("city")}
                placeholder={dist ? "Choose or type your place" : "Type your village / town"} loading={optBusy === "city"} />
            </Field>
            <Field label="Pincode" err={errs["address.pincode"]}>
              <input className={a.input} value={f.address.pincode || ""} onChange={setPin} inputMode="numeric" maxLength={6} autoComplete="postal-code" />
            </Field>
          </div>
          {me ? (
            <Field label="Mobile number" help="Your login number">
              <input className={a.input} value={me.mobile || ""} readOnly />
            </Field>
          ) : (
            <p className={cx(a.small, a.muted)} style={{ margin: "4px 0 12px" }}>
              When you send your details, we verify your mobile number with an OTP.
            </p>
          )}
          <Field label="Email" optional err={errs.email} help="We send updates and your receipt here">
            <input className={a.input} type="email" autoComplete="email" value={f.email} onChange={set("email")} />
          </Field>

          <button type="submit" className={cx(a.btn, a.lime, a.block)} disabled={busy}>
            {busy ? "Sending…" : "Send my details"}
          </button>
          <p className={cx(a.tiny, a.muted)} style={{ marginTop: 8 }}>No payment now. You pay only after your documents are verified.</p>
        </form>
        <FormTrust />
        </div>
        <CourseInside klass={klass} inclusions={pkg.inclusions} />
        </div>
        </div>
      )}
    </StudentShell>
  );
}

// Server-rendered so the router (and the site header) knows the path on first paint.
export const getServerSideProps = async () => ({ props: {} });
