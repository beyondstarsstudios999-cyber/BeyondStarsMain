import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { FloatingWhatsApp } from "../components/FloatingWhatsApp";
import { SocialLinks } from "../components/SocialLinks";

const LOGO_URL = "/assets/beyondstars-logo-gold-2026-oct09.svg";
const PHONE = "067 233 8490";
const PHONE_TEL = "+27672338490";
const WA_NUMBER = "27672338490";
const EMAIL = "hilton@beyondstars.co.za";
const FORMSPREE_URL = "https://formspree.io/f/myewrell";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us — BeyondStars Studios" },
      {
        name: "description",
        content:
          "Contact BeyondStars Studios for photography, videography, weddings, graphic design, motion graphics and website design. WhatsApp, call, email or send us a message.",
      },
      { property: "og:title", content: "Contact Us — BeyondStars Studios" },
      { property: "og:description", content: "Questions, quotes or bookings: we’d love to hear from you." },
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
  component: ContactPage,
});

const TOPICS = ["Get a quotation", "Wedding booking", "Photography", "Videography", "Design / print", "Website", "Something else"];

function ContactPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [honey, setHoney] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    if (!name.trim()) return setError("Please enter your name.");
    if (phone.replace(/\D/g, "").length < 9 && !/^\S+@\S+\.\S+$/.test(email.trim()))
      return setError("Please enter a phone number or a valid email so we can reply.");
    if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) return setError("That email address doesn’t look right.");
    if (!message.trim()) return setError("Please write a short message.");
    setError("");
    if (honey) return setStatus("sent");
    setStatus("sending");
    try {
      const res = await fetch(FORMSPREE_URL, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          _subject: `Website message — ${name.trim()}${topic ? ` (${topic})` : ""}`,
          form: "Contact page",
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          topic: topic || "Not specified",
          message: message.trim(),
        }),
      });
      if (!res.ok) throw new Error("failed");
      setStatus("sent");
      setName("");
      setPhone("");
      setEmail("");
      setTopic("");
      setMessage("");
    } catch {
      setStatus("idle");
      setError("Sorry, that didn’t send. Please try again, or message us on WhatsApp.");
    }
  };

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
          </nav>
        </div>
      </header>

      <main>
        <section className="svc-hero">
          <div className="wrap">
            <span className="kicker">BeyondStars Studios</span>
            <h1 className="svc-title">Contact Us</h1>
            <p className="svc-tagline">Questions, quotes or bookings: we’d love to hear from you.</p>
          </div>
        </section>

        <section className="ct-section">
          <div className="wrap">
            <div className="ct-cards">
              <a
                className="ct-card"
                href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Hi BeyondStars Studios, I'd like to find out more about your services.")}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="ct-label">WhatsApp</span>
                <b>{PHONE}</b>
                <small>Usually the quickest reply</small>
              </a>
              <a className="ct-card" href={`tel:${PHONE_TEL}`}>
                <span className="ct-label">Call us</span>
                <b>{PHONE}</b>
                <small>Tap to call</small>
              </a>
              <a className="ct-card" href={`mailto:${EMAIL}`}>
                <span className="ct-label">Email</span>
                <b>{EMAIL}</b>
                <small>We reply within a working day</small>
              </a>
            </div>

            <div className="ct-two">
              <form className="ct-form" onSubmit={submit} noValidate>
                <h2 className="svc-h2 svc-h2-sm">Send us a message</h2>
                <div className="ct-grid">
                  <label>
                    <span>Your name *</span>
                    <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                  </label>
                  <label>
                    <span>Phone / WhatsApp</span>
                    <input type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
                  </label>
                  <label>
                    <span>Email</span>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
                  </label>
                  <label>
                    <span>What is this about?</span>
                    <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                      <option value="">Choose a topic</option>
                      {TOPICS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="ct-full">
                    <span>Your message *</span>
                    <textarea rows={5} value={message} onChange={(e) => setMessage(e.target.value)} />
                  </label>
                </div>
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
                {error && (
                  <p className="svc-error" role="alert">
                    {error}
                  </p>
                )}
                {status === "sent" && (
                  <p className="svc-sent" role="status">
                    Thank you, your message has been sent. We’ll get back to you soon.
                  </p>
                )}
                <button type="submit" className="svc-send" disabled={status === "sending"}>
                  {status === "sending" ? "Sending…" : "Send message"}
                </button>
              </form>

              <aside className="ct-side">
                <h2 className="svc-h2 svc-h2-sm">Follow us</h2>
                <p>See our latest weddings, shoots and designs on social media.</p>
                <SocialLinks labels />
                <h2 className="svc-h2 svc-h2-sm" style={{ marginTop: 28 }}>Ready to book?</h2>
                <p>Planning a wedding? Reserve your date with our booking form.</p>
                <Link to="/wedding-booking" className="intro-button intro-button-gold">
                  Wedding booking form
                </Link>
              </aside>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap foot-row">
          <Link to="/" className="brand">
            <img src={LOGO_URL} alt="BeyondStars Studios" className="brand-logo" />
          </Link>
          <SocialLinks />
          <span>© 2026 BeyondStars Studios. Prices in ZAR, valid for the 2026 season.</span>
        </div>
      </footer>
      <FloatingWhatsApp />
    </>
  );
}
