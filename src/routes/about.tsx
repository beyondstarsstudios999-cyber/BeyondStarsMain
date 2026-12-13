import { createFileRoute, Link } from "@tanstack/react-router";
import { FloatingWhatsApp } from "../components/FloatingWhatsApp";
import { SocialLinks } from "../components/SocialLinks";
import { SERVICES } from "../lib/services";

const LOGO_URL = "/assets/beyondstars-logo-gold-2026-oct09.svg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us — BeyondStars Studios" },
      {
        name: "description",
        content:
          "Founded by Hilton Buhle Mbuli in Katlehong in 2009, BeyondStars Studios offers graphic design, photography, videography, weddings, motion graphics and website design, with plain, published prices.",
      },
      { property: "og:title", content: "About Us — BeyondStars Studios" },
      {
        property: "og:description",
        content: "One creative studio for design, photography, film and weddings, with plain, published prices.",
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
  component: AboutPage,
});

const ORG_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "BeyondStars Studios",
  url: "https://www.beyondstars.co.za",
  foundingDate: "2009",
  foundingLocation: { "@type": "Place", name: "Katlehong, Gauteng, South Africa" },
  founder: { "@type": "Person", name: "Hilton Buhle Mbuli" },
}).replace(/</g, "\\u003c");

const STEPS: Array<[string, string]> = [
  ["Tell us what you need", "Use the request form on any service page, the contact page, or message us on WhatsApp."],
  ["Get your quotation", "We come back to you with a clear quotation based on what you asked for."],
  ["Secure your date", "A deposit is required to begin any booking. It secures your date or design slot."],
  ["We create and deliver", "Once full payment is received, your final high-quality files are delivered."],
];

const REASONS: Array<[string, string]> = [
  ["Plain, published prices", "Our rates are on this website in rand, so you know what to expect before you ask for a quotation."],
  ["One studio, every medium", "Design, photography, film, motion graphics and websites from one team, so everything looks like it belongs together."],
  ["Made for your moment", "From graduation portraits and music videos to full wedding coverage with drone shots, each project is planned around you."],
];

function AboutPage() {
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
            <Link to="/contact">Contact</Link>
          </nav>
        </div>
      </header>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ORG_LD }} />
      <main>
        <section className="svc-hero">
          <div className="wrap">
            <span className="kicker">About Us</span>
            <h1 className="svc-title">Beyond the usual.</h1>
            <p className="svc-tagline">
              A creative studio for design, photography, film and weddings, with plain prices and no surprises.
            </p>
          </div>
        </section>

        <section className="svc-section ab-story">
          <div className="wrap ab-two">
            <div>
              <h2 className="svc-h2">Our story</h2>
              <p className="svc-intro">
                BeyondStars Studios was founded by <b>Hilton Buhle Mbuli</b> in Katlehong in 2009, inspired by the Most
                High.
              </p>
              <p className="svc-intro">
                Since then the studio has grown into a creative home for design, photography, film and weddings, still
                guided by the same belief: that every client’s moment deserves to be designed, shot and framed beyond
                the usual.
              </p>
            </div>
            <ul className="ab-facts" aria-label="BeyondStars Studios at a glance">
              <li>
                <span>Founded</span>
                <b>2009</b>
              </li>
              <li>
                <span>Where it began</span>
                <b>Katlehong</b>
              </li>
              <li>
                <span>Founder</span>
                <b>Hilton Buhle Mbuli</b>
              </li>
            </ul>
          </div>
        </section>

        <section className="svc-section ab-alt">
          <div className="wrap ab-two">
            <div>
              <h2 className="svc-h2">Who we are</h2>
              <p className="svc-intro">
                BeyondStars Studios is a creative studio from Katlehong, Gauteng. We design, photograph and film for businesses,
                families, schools and couples, from event flyers and album artwork to graduation portraits, music videos
                and full wedding coverage.
              </p>
              <p className="svc-intro">
                Everything happens under one roof, so your logo, your photos and your film all look like they belong
                together. Our motto says it best: <b>design, shot and framed beyond the usual.</b>
              </p>
            </div>
            <ul className="ab-reasons">
              {REASONS.map(([t, d]) => (
                <li key={t}>
                  <b>{t}</b>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="svc-section">
          <div className="wrap">
            <h2 className="svc-h2">What we do</h2>
            <div className="ab-services">
              {SERVICES.map((s) => (
                <Link key={s.slug} to="/services/$slug" params={{ slug: s.slug }} className="ab-service">
                  <span className="ab-service-kicker">{s.kicker}</span>
                  <b>{s.title}</b>
                  <span>{s.tagline}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="svc-section ab-alt">
          <div className="wrap">
            <h2 className="svc-h2">How we work</h2>
            <ol className="ab-steps">
              {STEPS.map(([t, d], i) => (
                <li key={t}>
                  <span className="ab-step-num">{i + 1}</span>
                  <b>{t}</b>
                  <span>{d}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="clients-divider clients-divider-about" aria-labelledby="about-clients-title">
          <div className="wrap">
            <h2 id="about-clients-title" className="clients-heading">
              <img
                src="/assets/clients-heading.svg"
                alt="Our clients: brands that trust BeyondStars Studios"
                width={3330}
                height={864}
              />
            </h2>
            <div className="clients-strip">
              <div className="clients-track">
                <img
                  src="/assets/clients-strip.webp"
                  alt="Logos of BeyondStars Studios clients: Kasie FM, TH, New Market Motor Co., 1010 Grilled Chicken, Little Dolphins Learning Centre, Munchie-Munchie the Puppet, EASY and Tlouco"
                  width={1514}
                  height={129}
                  loading="lazy"
                />
                <img src="/assets/clients-strip.webp" alt="" aria-hidden="true" width={1514} height={129} loading="lazy" />
              </div>
            </div>
          </div>
        </section>

        <div className="clients-spacer" aria-hidden="true" />

        <section className="ab-cta">
          <div className="wrap">
            <h2 className="svc-h2">Ready to start?</h2>
            <p>Tell us what you have in mind and we’ll send you a quotation.</p>
            <div className="svc-hero-actions" style={{ justifyContent: "center" }}>
              <Link to="/contact" className="intro-button intro-button-gold">
                Contact us
              </Link>
              <Link to="/wedding-booking" className="intro-button svc-ghost">
                Wedding booking form
              </Link>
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
