import { createFileRoute, Link } from "@tanstack/react-router";
import { FloatingWhatsApp } from "../components/FloatingWhatsApp";

const LOGO_URL = "/assets/beyondstars-logo-gold-2026-oct09.svg";
const PHONE = "067 233 8490";
const PHONE_TEL = "+27672338490";
const EMAIL = "hilton@beyondstars.co.za";

export const Route = createFileRoute("/design")({
  head: () => ({
    meta: [
      { title: "Design & Print — BeyondStars Studios" },
      {
        name: "description",
        content:
          "Banners, album artwork, flyers, posters and large-format designs, priced flat by BeyondStars Studios.",
      },
      { property: "og:title", content: "Design & Print — BeyondStars Studios" },
      {
        property: "og:description",
        content: "Banners, artwork and fixes, priced flat, with print-size tiers for anything larger than a flyer.",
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
  component: DesignPage,
});

function DesignPage() {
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

      <main>
        <section className="svc-hero">
          <div className="wrap">
            <span className="kicker">Design &amp; Print</span>
            <h1 className="svc-title">On the page.</h1>
            <p className="svc-tagline">
              Banners, artwork and fixes — priced flat, with print-size tiers for anything larger than a flyer.
            </p>
            <div className="svc-hero-actions">
              <Link
                to="/services/$slug"
                params={{ slug: "graphic-design" }}
                hash="request"
                className="intro-button intro-button-gold"
              >
                Request a design
              </Link>
            </div>
          </div>
        </section>

        <section id="design" className="design-page-section">
          <div className="wrap">
            <div className="price-list">
              {[
                ["Banner Design", "R300"],
                ["Album Artwork", "R450"],
                ["Flyer / Poster Design", "R250"],
                ["Welcome Board / Business Card", "R150"],
              ].map(([label, value]) => (
                <div className="price-row" key={label}>
                  <span className="ribbon"></span>
                  <span className="price-label">{label}</span>
                  <span className="price-value">{value}</span>
                </div>
              ))}
            </div>

            <div className="ruler-block">
              <div className="ruler-head">
                <h3 className="display">Large-format designs &amp; fixes</h3>
                <p>Priced by print size, from a poster to a full banner run.</p>
              </div>
              <div className="ruler">
                <div className="ruler-fill"></div>
                <div className="ruler-ticks">
                  {["0mm", "500mm", "1000mm", "3000mm"].map((t) => (
                    <span className="tick" key={t}>
                      <span className="tick-mm">{t}</span>
                    </span>
                  ))}
                </div>
              </div>
              <div className="tier-cards">
                {[
                  ["R250", "100 – 500mm"],
                  ["R450", "500 – 1000mm"],
                  ["R600", "1000 – 3000mm"],
                ].map(([r, mm]) => (
                  <div className="tier-card" key={mm}>
                    <div className="r mono">{r}</div>
                    <div className="mm">{mm}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap foot-row">
          <Link to="/" className="brand">
            <img src={LOGO_URL} alt="BeyondStars Studios" className="brand-logo" />
          </Link>
          <span>
            <a href={`tel:${PHONE_TEL}`} style={{ color: "inherit" }}>
              {PHONE}
            </a>
            {" · "}
            <a href={`mailto:${EMAIL}`} style={{ color: "inherit" }}>
              {EMAIL}
            </a>
          </span>
          <span>© 2026 BeyondStars Studios. Prices in ZAR, valid for the 2026 season.</span>
        </div>
      </footer>
      <FloatingWhatsApp />
    </>
  );
}
