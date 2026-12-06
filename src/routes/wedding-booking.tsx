import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { FloatingWhatsApp } from "../components/FloatingWhatsApp";
import {
  PACKAGE_INCLUSIONS,
  PAYMENT_SCHEDULE,
  buildBookingPdf,
  formatWeddingDate,
  type BookingPdfData,
} from "../lib/bookingPdf";

const LOGO_URL = "/assets/beyondstars-logo-gold-2026-oct09.svg";
const WA_NUMBER = "27672338490";
const FORMSPREE_URL = "https://formspree.io/f/myewrell";
const SITE_KEY = import.meta.env["VITE_RECAPTCHA_SITE_KEY"] as string | undefined;

export const Route = createFileRoute("/wedding-booking")({
  head: () => ({
    meta: [
      { title: "Wedding Special Booking — BeyondStars Studios" },
      {
        name: "description",
        content: "Book the BeyondStars Studios wedding photography and cinematic videography special.",
      },
      { property: "og:title", content: "Wedding Special Booking — BeyondStars Studios" },
      {
        property: "og:description",
        content: "Wedding photography and cinematic videography special, R6 500 for the 2026 season.",
      },
      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Anton&family=Dancing+Script:wght@700&family=Inter:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@500;600;700&display=swap",
      },
      { rel: "stylesheet", href: "/beyondstars.css" },
    ],
  }),
  component: WeddingBookingPage,
});

type Grecaptcha = {
  ready: (cb: () => void) => void;
  render: (el: HTMLElement, opts: Record<string, unknown>) => number;
  getResponse: (id?: number) => string;
  reset: (id?: number) => void;
};
const getRecaptcha = () => (window as unknown as { grecaptcha?: Grecaptcha }).grecaptcha;

const makeReference = () => {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `BS-${ymd}-${rand}`;
};

const safeName = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);

function WeddingBookingPage() {
  const [partner1, setPartner1] = useState("");
  const [partner2, setPartner2] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [weddingDate, setWeddingDate] = useState("");
  const [venue, setVenue] = useState("");
  const [venueAddress, setVenueAddress] = useState("");
  const [requests, setRequests] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [honey, setHoney] = useState("");

  const [error, setError] = useState("");
  const [busy, setBusy] = useState<"" | "email" | "whatsapp">("");
  const [done, setDone] = useState<"" | "email" | "whatsapp">("");
  const [pdf, setPdf] = useState<{ blob: Blob; url: string; name: string } | null>(null);
  const [canShare, setCanShare] = useState(false);
  const [shareMessage, setShareMessage] = useState("");
  const [captchaOk, setCaptchaOk] = useState(!SITE_KEY);

  const captchaBox = useRef<HTMLDivElement>(null);
  const widgetId = useRef<number | null>(null);

  // Second reCAPTCHA, shown right above the send buttons.
  useEffect(() => {
    if (!SITE_KEY) return;
    let cancelled = false;
    let timer: number | undefined;
    const render = () => {
      const g = getRecaptcha();
      if (cancelled || !g || !captchaBox.current || widgetId.current !== null) return;
      widgetId.current = g.render(captchaBox.current, {
        sitekey: SITE_KEY,
        callback: () => setCaptchaOk(true),
        "expired-callback": () => setCaptchaOk(false),
        "error-callback": () => setCaptchaOk(false),
      });
    };
    const wait = () => {
      const g = getRecaptcha();
      if (g?.ready) g.ready(render);
      else timer = window.setTimeout(wait, 250);
    };
    if (!document.getElementById("recaptcha-script")) {
      const s = document.createElement("script");
      s.id = "recaptcha-script";
      s.src = "https://www.google.com/recaptcha/api.js?render=explicit";
      s.async = true;
      document.head.appendChild(s);
    }
    wait();
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  const resetCaptcha = () => {
    setCaptchaOk(!SITE_KEY);
    if (SITE_KEY && widgetId.current !== null) getRecaptcha()?.reset(widgetId.current);
  };

  useEffect(() => {
    return () => {
      if (pdf) URL.revokeObjectURL(pdf.url);
    };
  }, [pdf]);

  const validate = (): string => {
    if (!partner1.trim()) return "Please enter Partner 1 / the bride’s full name.";
    if (!partner2.trim()) return "Please enter Partner 2 / the groom’s full name.";
    if (phone.replace(/\D/g, "").length < 9) return "Please enter a contact number we can reach you on.";
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return "Please enter a valid email address.";
    if (!weddingDate) return "Please choose your wedding date.";
    if (!venue.trim()) return "Please enter your wedding venue.";
    if (!accepted) return "Please tick the box to accept the package inclusions, payment schedule and coverage conditions.";
    if (SITE_KEY && !captchaOk) return "Please tick “I’m not a robot” before sending.";
    return "";
  };

  const verifyCaptcha = async (): Promise<boolean> => {
    if (!SITE_KEY) return true;
    const token = widgetId.current !== null ? getRecaptcha()?.getResponse(widgetId.current) : "";
    if (!token) return false;
    try {
      const res = await fetch("/api/verify-recaptcha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      return res.ok;
    } catch {
      return false;
    }
  };

  const data = (): BookingPdfData => ({
    reference: makeReference(),
    submittedAt: new Date(),
    partner1: partner1.trim(),
    partner2: partner2.trim(),
    phone: phone.trim(),
    email: email.trim(),
    weddingDate,
    venue: venue.trim(),
    venueAddress: venueAddress.trim(),
    requests: requests.trim(),
  });

  const summaryText = (d: BookingPdfData) =>
    [
      "BEYONDSTARS STUDIOS — WEDDING SPECIAL BOOKING",
      `Reference: ${d.reference}`,
      `Partner 1: ${d.partner1}`,
      `Partner 2: ${d.partner2}`,
      `Phone: ${d.phone}`,
      `Email: ${d.email}`,
      `Wedding date: ${formatWeddingDate(d.weddingDate)}`,
      `Venue: ${d.venue}`,
      `Venue address: ${d.venueAddress || "Not provided"}`,
      "Package: R6 500",
      "Coverage: Maximum 6 hours",
      `Additional requests: ${d.requests || "None"}`,
      "",
      `Payment schedule: ${PAYMENT_SCHEDULE.map(([l, a]) => `${a} ${l.toLowerCase()}`).join("; ")}.`,
      "Travel, transport, hospitality and accommodation are excluded where required.",
    ].join("\n");

  const makePdf = (d: BookingPdfData) => {
    const blob = buildBookingPdf(d);
    const name = `BeyondStars-Wedding-Booking-${safeName(d.partner1)}-${safeName(d.partner2)}.pdf`;
    const url = URL.createObjectURL(blob);
    setPdf({ blob, url, name });
    try {
      setCanShare(
        typeof navigator !== "undefined" &&
          !!navigator.canShare &&
          navigator.canShare({ files: [new File([blob], name, { type: "application/pdf" })] }),
      );
    } catch {
      setCanShare(false);
    }
    return { blob, url, name };
  };

  const download = (url: string, name: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  // ---------- send by email ----------
  // Preferred route: our own server sends the PDF from the BeyondStars address (Resend), to us and to the couple.
  // Fallback while that is not set up: Formspree (details only).
  const submitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const problem = validate();
    setError(problem);
    if (problem) return;
    if (honey) {
      setDone("email");
      return;
    }
    setBusy("email");
    try {
      const d = data();
      const token = widgetId.current !== null ? (getRecaptcha()?.getResponse(widgetId.current) ?? "") : "";

      let res: Response | null = null;
      try {
        res = await fetch("/api/booking", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            reference: d.reference,
            partner1: d.partner1,
            partner2: d.partner2,
            phone: d.phone,
            email: d.email,
            weddingDate: d.weddingDate,
            venue: d.venue,
            venueAddress: d.venueAddress,
            requests: d.requests,
            token,
          }),
        });
      } catch {
        res = null;
      }

      if (res?.ok) {
        makePdf(d);
        setDone("email");
        resetCaptcha();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (res && res.status === 403) {
        setError("The “I’m not a robot” check didn’t pass. Please tick it again and retry.");
        resetCaptcha();
        return;
      }
      if (res && res.status !== 503) {
        setError("Sorry, that didn’t send. Please check your details and try again, or use the WhatsApp option below.");
        return;
      }

      // Fallback: Formspree
      if (!(await verifyCaptcha())) {
        setError("The “I’m not a robot” check didn’t pass. Please tick it again and retry.");
        resetCaptcha();
        return;
      }
      const file = makePdf(d);
      const fields: Record<string, string> = {
        _subject: `Wedding booking enquiry — ${d.partner1} & ${d.partner2} (${d.reference})`,
        reference: d.reference,
        partner_1: d.partner1,
        partner_2: d.partner2,
        phone: d.phone,
        email: d.email,
        wedding_date: formatWeddingDate(d.weddingDate),
        venue: d.venue,
        venue_address: d.venueAddress || "Not provided",
        additional_requests: d.requests || "None",
        package: "Wedding Special — R6 500",
        booking_summary: summaryText(d),
      };
      let ok = false;
      try {
        const fd = new FormData();
        Object.entries(fields).forEach(([k, v]) => fd.append(k, v));
        fd.append("booking_pdf", new File([file.blob], file.name, { type: "application/pdf" }));
        const r = await fetch(FORMSPREE_URL, { method: "POST", headers: { Accept: "application/json" }, body: fd });
        ok = r.ok;
      } catch {
        ok = false;
      }
      if (!ok) {
        const r = await fetch(FORMSPREE_URL, {
          method: "POST",
          headers: { Accept: "application/json", "Content-Type": "application/json" },
          body: JSON.stringify(fields),
        });
        ok = r.ok;
      }
      if (!ok) throw new Error("send failed");
      setDone("email");
      resetCaptcha();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Sorry, that didn’t send. Please try again, or use the WhatsApp option below.");
    } finally {
      setBusy("");
    }
  };

  // ---------- send by WhatsApp (PDF saved, then chat opens with the details) ----------
  const sendWhatsApp = async () => {
    if (busy) return;
    const problem = validate();
    setError(problem);
    if (problem) return;
    // Open the tab now (inside the click) so pop-up blockers allow it after the async work below.
    const win = window.open("", "_blank");
    setBusy("whatsapp");
    try {
      if (!(await verifyCaptcha())) {
        win?.close();
        setError("The “I’m not a robot” check didn’t pass. Please tick it again and retry.");
        resetCaptcha();
        return;
      }
      const d = data();
      const file = makePdf(d);
      download(file.url, file.name);
      const text = `${summaryText(d)}\n\nMy completed booking form (PDF) is attached. Please confirm availability and next steps.`;
      const href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
      if (win) win.location.href = href;
      else window.location.href = href;
      setDone("whatsapp");
      resetCaptcha();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      win?.close();
      setError("Sorry, we couldn’t prepare your PDF. Please try again.");
    } finally {
      setBusy("");
    }
  };

  const sharePdf = async () => {
    if (!pdf) return;
    try {
      await navigator.share({
        files: [new File([pdf.blob], pdf.name, { type: "application/pdf" })],
        title: "BeyondStars wedding booking",
        text: "My completed wedding booking form for BeyondStars Studios.",
      });
    } catch {
      // cancelled: nothing to do
    }
  };

  const shareBookingForm = async () => {
    const bookingUrl = `${window.location.origin}${window.location.pathname}`;
    setShareMessage("");
    if (navigator.share) {
      try {
        await navigator.share({
          title: "BeyondStars Wedding Special Booking",
          text: "Complete the BeyondStars wedding special booking form.",
          url: bookingUrl,
        });
        setShareMessage("Booking form shared.");
        return;
      } catch (shareError) {
        if (shareError instanceof Error && shareError.name === "AbortError") return;
      }
    }
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(bookingUrl);
        setShareMessage("Booking link copied. You can now send it to customers.");
        return;
      }
    } catch {
      // Show the link below if clipboard access is unavailable.
    }
    setShareMessage(`Copy this booking link to share: ${bookingUrl}`);
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <>
      <header className="site">
        <div className="nav">
          <Link to="/" className="brand">
            <img src={LOGO_URL} alt="BeyondStars Studios" className="brand-logo" />
          </Link>
          <nav className="gallery-back" aria-label="Site navigation">
            <Link to="/">Home</Link>
            <Link to="/gallery">Gallery</Link>
            <Link to="/portfolio">Portfolio</Link>
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
          </nav>
        </div>
      </header>

      <main className="bk-page">
        <section className="svc-hero">
          <div className="wrap">
            <span className="kicker">BeyondStars Studios</span>
            <h1 className="svc-title">Your Wedding. Our Story.</h1>
            <p className="bk-price">R6 500</p>
            <p className="svc-tagline">Wedding Photography &amp; Cinematic Videography Special</p>
          </div>
        </section>

        <section className="bk-section">
          <div className="wrap bk-wrap">
            {done === "email" && (
              <div className="bk-done" role="status">
                <h2>Thank you, your booking enquiry has been sent.</h2>
                <p>
                  We’ll confirm availability and your next steps soon, and a confirmation email with your PDF is on its way
                  to you. Your date is secured only after we confirm the R1 500 booking deposit.
                </p>
                {pdf && (
                  <button type="button" className="bk-btn bk-btn-alt" onClick={() => download(pdf.url, pdf.name)}>
                    Download your PDF copy
                  </button>
                )}
              </div>
            )}

            {done === "whatsapp" && (
              <div className="bk-done" role="status">
                <h2>Your booking form is ready as a PDF.</h2>
                <p>
                  WhatsApp has opened with your details. <b>Tap the paperclip in WhatsApp and attach the PDF</b> that
                  was just saved to your device{pdf ? ` (${pdf.name})` : ""}, then press Send.
                </p>
                <div className="bk-done-actions">
                  {pdf && canShare && (
                    <button type="button" className="bk-btn" onClick={sharePdf}>
                      Share the PDF now
                    </button>
                  )}
                  {pdf && (
                    <button type="button" className="bk-btn bk-btn-alt" onClick={() => download(pdf.url, pdf.name)}>
                      Download the PDF again
                    </button>
                  )}
                </div>
              </div>
            )}

            <form className="bk-form" onSubmit={submitEmail} noValidate>
              <div className="bk-share-bar">
                <div className="bk-share-copy">
                  <strong>Share this booking form</strong>
                  <span>Send customers a direct link to complete their details.</span>
                </div>
                <button type="button" className="bk-btn" onClick={shareBookingForm}>
                  <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none">
                    <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 13v6h14v-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Share booking form
                </button>
              </div>
              {shareMessage && <p className="bk-share-status" role="status">{shareMessage}</p>}
              <div className="bk-card">
                <h2 className="bk-h">
                  <span className="bk-num">1</span>Couple’s details
                </h2>
                <div className="bk-grid">
                  <label>
                    <span>Partner 1 / Bride’s full name *</span>
                    <input value={partner1} onChange={(e) => setPartner1(e.target.value)} autoComplete="name" />
                  </label>
                  <label>
                    <span>Partner 2 / Groom’s full name *</span>
                    <input value={partner2} onChange={(e) => setPartner2(e.target.value)} />
                  </label>
                </div>
              </div>

              <div className="bk-card">
                <h2 className="bk-h">
                  <span className="bk-num">2</span>Contact information
                </h2>
                <div className="bk-grid">
                  <label>
                    <span>Contact number *</span>
                    <input
                      type="tel"
                      inputMode="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      autoComplete="tel"
                      placeholder="e.g. 072 123 4567"
                    />
                  </label>
                  <label>
                    <span>Email address *</span>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
                  </label>
                </div>
              </div>

              <div className="bk-card">
                <h2 className="bk-h">
                  <span className="bk-num">3</span>Wedding information
                </h2>
                <div className="bk-grid">
                  <label>
                    <span>Wedding date *</span>
                    <input type="date" min={today} value={weddingDate} onChange={(e) => setWeddingDate(e.target.value)} />
                  </label>
                  <label>
                    <span>Wedding venue *</span>
                    <input value={venue} onChange={(e) => setVenue(e.target.value)} />
                  </label>
                  <label className="bk-full">
                    <span>Venue address / town</span>
                    <input value={venueAddress} onChange={(e) => setVenueAddress(e.target.value)} />
                  </label>
                </div>
              </div>

              <div className="bk-card">
                <h2 className="bk-h">
                  <span className="bk-num">4</span>Package inclusions
                </h2>
                <ul className="bk-incl">
                  {PACKAGE_INCLUSIONS.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>

              <div className="bk-card">
                <h2 className="bk-h">
                  <span className="bk-num">5</span>Payment schedule
                </h2>
                <ul className="bk-pay">
                  {PAYMENT_SCHEDULE.map(([label, amount]) => (
                    <li key={label}>
                      <span>{label}</span>
                      <b>{amount}</b>
                    </li>
                  ))}
                  <li className="bk-pay-total">
                    <span>Total package price</span>
                    <b>R6 500</b>
                  </li>
                </ul>
                <p className="bk-note">
                  Travel, transport, hospitality and accommodation are excluded if required. Drone filming is subject to
                  weather, venue permission and safe flying conditions.
                </p>
              </div>

              <div className="bk-card">
                <h2 className="bk-h">
                  <span className="bk-num">6</span>Additional requests
                </h2>
                <label className="bk-full">
                  <span>Special requests or additional information</span>
                  <textarea rows={5} value={requests} onChange={(e) => setRequests(e.target.value)} />
                </label>
              </div>

              <label className="bk-accept">
                <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
                <span>
                  I have read and accept the package inclusions, payment schedule and coverage conditions. I understand
                  that submitting this form is an enquiry and does not secure my date. The date is secured only after
                  BeyondStars confirms the R1 500 booking deposit.
                </span>
              </label>

              <input
                type="text"
                name="_gotcha"
                value={honey}
                onChange={(e) => setHoney(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="svc-honey"
              />

              {SITE_KEY && (
                <div className="bk-captcha">
                  <div ref={captchaBox} />
                </div>
              )}

              {error && (
                <p className="svc-error" role="alert">
                  {error}
                </p>
              )}

              <div className="bk-actions">
                <button type="submit" className="bk-btn" disabled={!!busy}>
                  {busy === "email" ? "Sending…" : "Submit Wedding Booking Enquiry"}
                </button>
                <button type="button" className="bk-btn bk-btn-alt" onClick={sendWhatsApp} disabled={!!busy}>
                  {busy === "whatsapp" ? "Preparing PDF…" : "Send booking details via WhatsApp instead"}
                </button>
              </div>

              <p className="bk-foot">
                Your completed form is converted into a PDF. By email it is sent straight to BeyondStars. On WhatsApp
                the PDF is saved to your device and the chat opens with your details, so you can attach it and press
                Send.
              </p>
            </form>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap foot-row">
          <Link to="/" className="brand">
            <img src={LOGO_URL} alt="BeyondStars Studios" className="brand-logo" />
          </Link>
          <Link to="/gallery">View the gallery</Link>
          <span>© 2026 BeyondStars Studios. Prices in ZAR, valid for the 2026 season.</span>
        </div>
      </footer>
      <FloatingWhatsApp />
    </>
  );
}
