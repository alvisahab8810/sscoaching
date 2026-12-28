"use client";
import React, { useEffect, useState } from "react";
import { Toaster, toast } from "sonner";
import { getLeadAttribution } from "@/lib/leadSource";
import { getMetaIds } from "@/lib/metaIds";

export default function Popup() {
  const [showPopup, setShowPopup] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    // email: "",        // hidden for now
    phone: "",
    lookingFor: "",
    city: "",
    formType: "popup"
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Phone is capped at 10 digits and digits only, so a pasted number
    // with spaces or a +91 prefix cannot slip past the length check.
    const cleaned = name === "phone" ? value.replace(/[^0-9]/g, "").slice(0, 10) : value;
    setForm({ ...form, [name]: cleaned });
  };

  const handleClose = () => setShowPopup(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowPopup(true), 15000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const buttons = document.querySelectorAll(".cta-btn, .cta-btn-2nd");
    const openHandler = (e) => {
      e.preventDefault();
      setShowPopup(true);
    };
    buttons.forEach((btn) => btn.addEventListener("click", openHandler));
    return () => {
      buttons.forEach((btn) => btn.removeEventListener("click", openHandler));
    };
  }, []);

  // SHA-256 hex of "91" + 10-digit phone, same rule as the CRM server events
  // (lib/serverTracking.js). Empty string if the browser can't hash.
  const hashPhone = async (phone) => {
    try {
      const digits = String(phone || "").replace(/\D/g, "").slice(-10);
      if (digits.length !== 10 || !window.crypto?.subtle) return "";
      const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode("91" + digits));
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
    } catch {
      return "";
    }
  };

  // const fireConversionEvents = (eventId) => {
  const fireConversionEvents = async (eventId, lead = {}) => {
    try {
      // ── GTM dataLayer push (primary) ──────────────────────────────
      // GTM picks this up and fires all configured conversion tags
      // (Google Ads, Meta Pixel, etc.) set up in the GTM container.
      if (window.dataLayer) {
        const phHash = await hashPhone(lead.phone);
        window.dataLayer.push({
          event: "popup_form_submit",
          form_type: "popup",
          page_url: window.location.href,
          // Server tracking: GTM's fb-lead tag and GA4 - generate_lead both
          // read this, so Meta counts each lead once.
          event_id: eventId,
          // Form details for the fb-lead tag (boss's Step 1)
          phone: lead.phone || "",
          full_name: lead.fullName || "",
          city: lead.city || "",
          ph_hash: phHash,
        });

        // Not needed: the guide now uses the push above instead
        // window.dataLayer.push({ event: "form_success", event_id: eventId });
      }

      // ── Google Analytics 4 ────────────────────────────────────────
      if (window.gtag) {
        window.gtag("event", "generate_lead", {
          event_category: "Popup Form",
          event_label: "Popup Lead Submission",
        });

        // Google Ads — fire conversion for every ad account.
        // Add /CONVERSION_LABEL after the account ID in GTM for
        // specific conversion actions if needed.
        const adAccounts = [
          "AW-11087287759",
          "AW-11159082776",
          "AW-16913091466",
          "AW-17044419719",
          "AW-17094613051",
        ];
        adAccounts.forEach((id) => {
          window.gtag("event", "conversion", { send_to: id });
        });
      }

      // ── Meta Pixel (if loaded via GTM or script tag) ──────────────
      if (window.fbq) {
        // window.fbq("track", "Lead", {
        //   content_name: "Popup Form",
        //   content_category: "NIOS Admission",
        // });
        window.fbq(
          "track",
          "Lead",
          { content_name: "Popup Form", content_category: "NIOS Admission" },
          { eventID: eventId }
        );
      }
    } catch (trackingErr) {
      // Never let a tracking error break the UX
      console.warn("Conversion tracking error:", trackingErr);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.phone.length !== 10) {
      toast.error("Please enter a valid 10-digit mobile number");
      return;
    }

    setLoading(true);

    // fbc / fbp / GA id / event_id for server tracking (Meta CAPI)
    const metaIds = getMetaIds();

    const payload = {
      fullName: form.fullName,
      email: "",
      phone: form.phone,
      lookingFor: form.lookingFor,
      city: form.city,
      formType: form.formType,
      attribution: getLeadAttribution(),
      tracking: metaIds,
    };

    try {
      const response = await fetch("/api/popup", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.success) {
        // fireConversionEvents(metaIds.eventId);
        fireConversionEvents(metaIds.eventId, { phone: form.phone, fullName: form.fullName, city: form.city });
        toast.success("Form Submitted Successfully!");
        setShowPopup(false);
        setForm({
          fullName: "",
          phone: "",
          lookingFor: "",
          city: "",
          formType: "popup",
        });
      } else {
        toast.error("Submission Failed!");
      }
    } catch (err) {
      console.error("Popup form submission error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Toaster richColors position="top-right" />

      {showPopup && (
        <div className="popup-overlay" onClick={handleClose}>
          <div className="popup-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={handleClose}>×</button>

            <div className="form-container">
              <div className="form-header">
                <div className="overlay">
                  <p className="overlay-tag">Failed in 10th or 12th?</p>
                  <h1>Turn your setback into a<br/>  comeback with SS Coaching.</h1>
                  <p>Expert support, easy NIOS process &amp; full guidance.</p>
                </div>
              </div>

              <form className="form-body" onSubmit={handleSubmit}>

                {/* ✅ VISIBLE: Name */}
                <label className="field-label">Full Name <span className="req">*</span></label>
                <input
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                />

                {/* ✅ VISIBLE: Phone */}
                <label className="field-label">Phone Number <span className="req">*</span></label>
                <input
                  type="tel"
                  name="phone"
                  inputMode="numeric"
                  autoComplete="tel"
                  minLength={10}
                  maxLength={10}
                  pattern="[0-9]{10}"
                  title="Please enter a 10-digit mobile number"
                  placeholder="Enter 10-digit mobile number"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />

                {/* ✅ VISIBLE: Looking For */}
                <label className="field-label">What are you looking for? <span className="req">*</span></label>
                <input
                  type="text"
                  name="lookingFor"
                  placeholder="e.g. NIOS 10th, 12th Admission, TMA help..."
                  value={form.lookingFor}
                  onChange={handleChange}
                  required
                />

                {/* ✅ VISIBLE: City */}
                <label className="field-label">City</label>
                <input
                  type="text"
                  name="city"
                  placeholder="Your city"
                  value={form.city}
                  onChange={handleChange}
                />

                <button type="submit" disabled={loading}>
                  {loading ? "Submitting..." : "SUBMIT"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ⭐ CSS remains exactly same ⭐ */}
      <style jsx>{`
        .popup-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: rgba(0, 0, 0, 0.6);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 9999;
          animation: fadeIn 0.3s ease;
        }

        .popup-content {
          position: relative;
          background: #fff;
          border-radius: 10px;
          overflow: hidden;
          width: 100%;
          max-width: 400px;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.25);
          animation: slideUp 0.3s ease;
        }

        .close-btn {
          position: absolute;
          top: 10px;
          right: 15px;
          background: transparent;
          border: none;
          font-size: 24px;
          font-weight: bold;
          cursor: pointer;
          color: #ffffffff;
          z-index: 10;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideUp {
          from { transform: translateY(40px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }

        .form-container {
          border-radius: 10px;
          overflow: hidden;
          background: #fff;
        }

        .form-header {
          background-image: url("/assets/images/cta.webp");
          background-size: cover;
          background-position: center;
          height: 180px;
          display: flex;
          align-items: flex-end;
          justify-content: flex-start;
        }

        .overlay {
          color: #fff;
          background: rgba(0, 0, 0, 0.4);
          width: 100%;
          padding: 16px;
          height: 100%;
          display: flex;
          flex-flow: column;
          justify-content: center;
        }

        .form-body {
          display: flex;
          flex-direction: column;
          padding: 16px;
          gap: 6px;
        }

        .field-label {
          font-size: 12px;
          font-weight: 600;
          color: #444;
          margin-bottom: 2px;
          margin-top: 4px;
        }

        .req {
          color: #e53e3e;
        }

        .overlay-tag {
          font-size: 13px;
          font-weight: 700;
          margin: 0 0 6px;
          opacity: 1;
        }

        input {
          border: 1px solid #ddd;
          border-radius: 8px;
          padding: 10px;
          font-size: 14px;
          width: 100%;
          outline: none;
          transition: border 0.2s;
        }

        input:focus {
          border-color: #7a5fff;
        }

        .phone-input {
          display: flex;
          align-items: center;
          border: 1px solid #ddd;
          border-radius: 8px;
          overflow: hidden;
        }

        .overlay h1 {
          font-size: 18px;
          font-weight: 700;
          margin: 0 0 6px 0;
          line-height: 1.3;
        }

        .overlay p {
          font-size: 13px;
          opacity: 0.9;
          margin: 0;
        }

        button[type="submit"] {
          background: linear-gradient(to right, #6a5cff, #7a5fff);
          color: #fff;
          border: none;
          padding: 10px;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          font-size: 15px;
          transition: background 0.3s;
        }

        button[type="submit"]:hover {
          background: linear-gradient(to right, #5949ff, #6a5fff);
        }
      `}</style>
    </>
  );
}




// "use client";
// import React, { useEffect, useState } from "react";
// import { Toaster, toast } from "sonner";

// export default function Popup() {
//   const [showPopup, setShowPopup] = useState(false);
//   const [loading, setLoading] = useState(false);

//   const [form, setForm] = useState({
//     fullName: "",
//     email: "",
//     phone: "",
//     lookingFor: "",
//     city: "",
//     formType: "popup"
//   });

//   const handleChange = (e) => {
//     setForm({ ...form, [e.target.name]: e.target.value });
//   };

//   const handleClose = () => setShowPopup(false);

//   useEffect(() => {
//     const timer = setTimeout(() => setShowPopup(true), 5000);
//     return () => clearTimeout(timer);
//   }, []);

//   useEffect(() => {
//     const buttons = document.querySelectorAll(".cta-btn, .cta-btn-2nd");
//     const openHandler = (e) => {
//       e.preventDefault();
//       setShowPopup(true);
//     };
//     buttons.forEach((btn) => btn.addEventListener("click", openHandler));
//     return () => {
//       buttons.forEach((btn) => btn.removeEventListener("click", openHandler));
//     };
//   }, []);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     const response = await fetch("/api/popup", {
//       method: "POST",
//       body: JSON.stringify(form),
//     });

//     const data = await response.json();
//     setLoading(false);

//     if (data.success) {
//       toast.success("Form Submitted Successfully!");
//       setShowPopup(false);
//       setForm({
//         fullName: "",
//         email: "",
//         phone: "",
//         lookingFor: "",
//         city: "",
//       });
//     } else {
//       toast.error("Submission Failed!");
//     }
//   };

//   return (
//     <>
//       <Toaster richColors position="top-right" />

//       {showPopup && (
//         <div className="popup-overlay" onClick={handleClose}>
//           <div className="popup-content" onClick={(e) => e.stopPropagation()}>
//             <button className="close-btn" onClick={handleClose}>×</button>

//             <div className="form-container">
//               <div className="form-header">
//                 <div className="overlay">
//                   <h1>
//                     Registration open!
//                     <br /> Limited seats
//                   </h1>
//                   <p>Fill the form before it’s too late</p>
//                 </div>
//               </div>

//               <form className="form-body" onSubmit={handleSubmit}>
//                 <input
//                   type="text"
//                   name="fullName"
//                   placeholder="Full name"
//                   value={form.fullName}
//                   onChange={handleChange}
//                   required
//                 />

//                 <input
//                   type="email"
//                   name="email"
//                   placeholder="Email"
//                   value={form.email}
//                   onChange={handleChange}
//                   required
//                 />

//                 <input
//                   type="tel"
//                   name="phone"
//                   placeholder="Phone No."
//                   value={form.phone}
//                   onChange={handleChange}
//                   required
//                 />

//                 <input
//                   type="text"
//                   name="lookingFor"
//                   placeholder="What are you looking for?"
//                   value={form.lookingFor}
//                   onChange={handleChange}
//                   required
//                 />

//                 <input
//                   type="text"
//                   name="city"
//                   placeholder="City"
//                   value={form.city}
//                   onChange={handleChange}
//                   required
//                 />

//                 <button type="submit" disabled={loading}>
//                   {loading ? "Submitting..." : "SUBMIT"}
//                 </button>
//               </form>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* ⭐ Your CSS remains exactly same ⭐ */}
    
//       {/* Styles */}
//       <style jsx>{`
//         .popup-overlay {
//           position: fixed;
//           top: 0;
//           left: 0;
//           width: 100vw;
//           height: 100vh;
//           background: rgba(0, 0, 0, 0.6);
//           display: flex;
//           justify-content: center;
//           align-items: center;
//           z-index: 9999;
//           animation: fadeIn 0.3s ease;
//         }

//         .popup-content {
//           position: relative;
//           background: #fff;
//           border-radius: 10px;
//           overflow: hidden;
//           width: 100%;
//           max-width: 400px;
//           box-shadow: 0 8px 25px rgba(0, 0, 0, 0.25);
//           animation: slideUp 0.3s ease;
//         }

//         .close-btn {
//           position: absolute;
//           top: 10px;
//           right: 15px;
//           background: transparent;
//           border: none;
//           font-size: 24px;
//           font-weight: bold;
//           cursor: pointer;
//           color: #ffffffff;
//           z-index: 10;
//         }

//         @keyframes fadeIn {
//           from {
//             opacity: 0;
//           }
//           to {
//             opacity: 1;
//           }
//         }

//         @keyframes slideUp {
//           from {
//             transform: translateY(40px);
//             opacity: 0;
//           }
//           to {
//             transform: translateY(0);
//             opacity: 1;
//           }
//         }

//         .form-container {
//           border-radius: 10px;
//           overflow: hidden;
//           background: #fff;
//         }

//         .form-header {
//           background-image: url("/assets/images/cta.webp");
//           background-size: cover;
//           background-position: center;
//           height: 180px;
//           display: flex;
//           align-items: flex-end;
//           justify-content: flex-start;
//         }

//         .overlay {
//           color: #fff;
//           background: rgba(0, 0, 0, 0.4);
//           width: 100%;
//           padding: 16px;
//           height: 100%;
//           display: flex;
//           flex-flow: column;
//           justify-content: center;
//         }

//         .form-body {
//           display: flex;
//           flex-direction: column;
//           padding: 16px;
//           gap: 12px;
//         }

//         input {
//           border: 1px solid #ddd;
//           border-radius: 8px;
//           padding: 10px;
//           font-size: 14px;
//           width: 100%;
//           outline: none;
//           transition: border 0.2s;
//         }

//         input:focus {
//           border-color: #7a5fff;
//         }

//         .phone-input {
//           display: flex;
//           align-items: center;
//           border: 1px solid #ddd;
//           border-radius: 8px;
//           overflow: hidden;
//         }

//         .overlay h1 {
//           font-size: 22px;
//           font-weight: 700;
//           margin: 0 0 4px 0;
//           line-height: 1.3;
//         }

//         .overlay p {
//           font-size: 14px;
//           opacity: 0.9;
//           margin: 0;
//         }

//         button[type="submit"] {
//           background: linear-gradient(to right, #6a5cff, #7a5fff);
//           color: #fff;
//           border: none;
//           padding: 10px;
//           border-radius: 8px;
//           font-weight: 600;
//           cursor: pointer;
//           font-size: 15px;
//           transition: background 0.3s;
//         }

//         button[type="submit"]:hover {
//           background: linear-gradient(to right, #5949ff, #6a5fff);
//         }
//       `}</style>
//     </>
//   );
// }
