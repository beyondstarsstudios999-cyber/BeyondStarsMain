import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { FloatingWhatsApp } from "../components/FloatingWhatsApp";
import { SERVICES, findService } from "../lib/services";

const LOGO_URL = "/assets/beyondstars-logo-gold-2026-oct09.svg";
const WA_NUMBER = "27672338490";
const FORMSPREE_URL = "https://formspree.io/f/myewrell";

export const Route = createFileRoute("/services/$slug")({
  head: ({ params }) => {
    const s = findService(params.slug);
    const title = s ? `${s.title} — BeyondStars Studios` : "Service — BeyondStars Studios";
    const description = s ? `${s.tagline} ${s.intro}` : "BeyondStars Studios services.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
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
    };
  },
  component: ServicePage,
});

function ServicePage() {
  const { slug } = Route.useParams();
  const service = findService(slug);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [option, setOption] = useState("");
  const [date, setDate] = useState("");
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [honey, setHoney] = useState("");

  const header = (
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
  );

  if (!service) {
    return (
      <>
        {header}
        <main className="svc-page">
          <section className="svc-hero">
            <div className="wrap">
              <span className="kicker">BeyondStars Studios</span>
              <h1 className="svc-title">Service not found</h1>
              <p className="svc-tagline">That service page doesn’t exist. Pick one of ours instead.</p>
              <div className="svc-others-grid" style={{ marginTop: 24 }}>
                {SERVICES.map((s) => (
                  <Link key={s.slug} to="/services/$slug" params={{ slug: s.slug }} className="svc-other">
                    {s.title}
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </main>
      </>
    );
  }

  const buildMessage = () =>
    [
      `Hi BeyondStars Studios, I'd like to request: ${service.title}`,
      option ? `Option: ${option}` : null,
      `Name: ${name.trim()}`,
      `Phone / WhatsApp: ${phone.trim()}`,
      email.trim() ? `Email: ${email.trim()}` : null,
      date ? `Date / deadline: ${date}` : null,
      details.trim() ? `Details: ${details.trim()}` : null,
    ]
      .filter(Boolean)
      .join("\n");

  const validate = () => {
    if (!name.trim()) return "Please enter your name.";
    if (phone.replace(/\D/g, "").length < 9) return "Please enter a phone or WhatsApp number we can reach you on.";
    if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) return "That email address doesn’t look right.";
    return "";
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    const problem = validate();
    setError(problem);
    if (problem) return;
    if (honey) {
      // a bot filled the hidden field: pretend it worked
      setStatus("sent");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch(FORMSPREE_URL, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          _subject: `${service.title} request — ${name.trim()}`,
          service: service.title,
          option: option || "Not specified",
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          date: date || "Not specified",
          details: details.trim() || "None",
          page: typeof window !== "undefined" ? window.location.href : "",
        }),
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("sent");
      setName("");
      setPhone("");
      setEmail("");
      setOption("");
      setDate("");
      setDetails("");
    } catch {
      setStatus("idle");
      setError("Sorry, that didn’t send. Please try again, or use the WhatsApp button instead.");
    }
  };

  const sendWhatsApp = () => {
    const problem = validate();
    setError(problem);
    if (problem) return;
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(buildMessage())}`, "_blank", "noopener");
  };

  const others = SERVICES.filter((s) => s.slug !== service.slug);

  return (
    <>
      {header}

      <main className="svc-page">
        <section className="svc-hero">
          <div className="wrap">
            <span className="kicker">{service.kicker}</span>
            <h1 className="svc-title">{service.title}</h1>
            <p className="svc-tagline">{service.tagline}</p>
            <div className="svc-hero-actions">
              <a href="#request" className="intro-button intro-button-gold">
                Request this service
              </a>
              <a href="#pricing" className="intro-button svc-ghost">
                See pricing
              </a>
            </div>
          </div>
        </section>

        <section className="svc-section" id="pricing">
          <div className="wrap svc-two-col">
            <div>
              <h2 className="svc-h2">What you get</h2>
              <p className="svc-intro">{service.intro}</p>
              <ul className="svc-list">
                {service.includes.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
            <div className="svc-price-card">
              <h2 className="svc-h2 svc-h2-sm">Pricing</h2>
              <ul className="svc-prices">
                {service.prices.map(([label, price]) => (
                  <li key={label}>
                    <span>{label}</span>
                    <b>{price}</b>
                  </li>
                ))}
              </ul>
              {service.priceNote ? <p className="svc-note">{service.priceNote}</p> : null}
            </div>
          </div>
        </section>

        <section className="svc-section svc-form-section" id="request">
          <div className="wrap svc-form-wrap">
            <h2 className="svc-h2">Request {service.title}</h2>
            <p className="svc-intro">
              Fill in your details and send your request. We’ll come back to you with a quotation, usually within a day.
            </p>

            <form className="svc-form" onSubmit={submit} noValidate>
              <label>
                <span>Your name *</span>
                <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </label>
              <label>
                <span>Phone / WhatsApp *</span>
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
                <span>Email (optional)</span>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
              </label>
              <label>
                <span>What do you need?</span>
                <select value={option} onChange={(e) => setOption(e.target.value)}>
                  <option value="">Choose an option</option>
                  {service.options.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Date or deadline (optional)</span>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </label>
              <label className="svc-full">
                <span>Tell us more (optional)</span>
                <textarea
                  rows={4}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Venue, event type, sizes, ideas, links…"
                />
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

              {error ? (
                <p className="svc-error svc-full" role="alert">
                  {error}
                </p>
              ) : null}
              {status === "sent" ? (
                <p className="svc-sent svc-full" role="status">
                  Thank you, your request has been sent. We’ll be in touch soon. Need us sooner? Message us on{" "}
                  <a href={`https://wa.me/${WA_NUMBER}`} target="_blank" rel="noopener noreferrer">
                    WhatsApp
                  </a>
                  .
                </p>
              ) : null}

              <div className="svc-form-actions svc-full">
                <button type="submit" className="svc-send" disabled={status === "sending"}>
                  {status === "sending" ? "Sending…" : "Send request"}
                </button>
                <button type="button" className="svc-send svc-send-alt" onClick={sendWhatsApp}>
                  Or send on WhatsApp
                </button>
              </div>
            </form>
          </div>
        </section>

        <section className="svc-section svc-others">
          <div className="wrap">
            <h2 className="svc-h2 svc-h2-sm">More services</h2>
            <div className="svc-others-grid">
              {others.map((s) => (
                <Link key={s.slug} to="/services/$slug" params={{ slug: s.slug }} className="svc-other">
                  {s.title}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap foot-row">
          <Link to="/" className="brand">
            <img src={LOGO_URL} alt="BeyondStars Studios" className="brand-logo" />
          </Link>
          <Link to="/gallery">View the gallery</Link>
          <span>© 2026 BeyondStars Studios.</span>
        </div>
      </footer>
      <FloatingWhatsApp />
    </>
  );
}
