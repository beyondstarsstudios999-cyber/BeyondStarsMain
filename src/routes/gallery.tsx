import { createFileRoute, Link } from "@tanstack/react-router";
import { FloatingWhatsApp } from "../components/FloatingWhatsApp";


export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery — BeyondStars Studios" },
      {
        name: "description",
        content:
          "Browse BeyondStars Studios work in three categories: weddings, events and portraits.",
      },
      { property: "og:title", content: "Gallery — BeyondStars Studios" },
      {
        property: "og:description",
        content: "Real weddings and ceremonies captured by BeyondStars Studios.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },

    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Anton&family=Chewy&family=Dancing+Script:wght@700&family=Inter:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@500;600;700&display=swap",
      },
      { rel: "stylesheet", href: "/beyondstars.css" },
    ],
  }),
  component: Gallery,
});

const LOGO_URL = "/assets/beyondstars-logo-gold-2026-oct09.svg";
const LOGO_MOBILE_URL = LOGO_URL;
const PHONE = "067 233 8490";
const PHONE_TEL = "+27672338490";
const EMAIL = "hilton@beyondstars.co.za";

type Shot = { url: string; alt: string };
type Category = { id: string; label: string; shots: Shot[] };

// To move a photo to another category, cut its line and paste it into that category's list.
const CATEGORIES: Category[] = [
  {
    id: "weddings",
    label: "Weddings",
    shots: [
      { url: "/assets/gallery/g1.png", alt: "Bride in a lace gown holding yellow roses by the lake" },
      { url: "/assets/gallery/g2.png", alt: "Groom taking the bride's hand, wedding rings on display" },
      { url: "/assets/gallery/g3.jpg", alt: "Bride and groom celebrating with guests at the reception" },
      { url: "/assets/gallery/g4.jpg", alt: "Traditional Zulu bridal procession in full regalia" },
      { url: "/assets/gallery/g5.png", alt: "Couple in traditional attire during their ceremony" },
      { url: "/assets/gallery/g6.jpg", alt: "Elder in traditional dress during the celebration" },
    ],
  },
  {
    id: "events",
    label: "Events",
    shots: [
      { url: "/assets/gallery/gallery-manshow.webp", alt: "The 2 Man Show event flyer with DJs and lineup" },
      { url: "/assets/gallery/gallery-sniffles.jpg", alt: "Adventures of Sniffles kids event with mascot" },
      { url: "/assets/gallery/gallery-vaya.jpg", alt: "Vaya Footwear brand campaign with sneaker spotlight" },
    ],
  },
  {
    id: "portraits",
    label: "Portraits",
    shots: [
      { url: "/assets/gallery/gallery-littledolphins.jpg", alt: "Little Dolphins Learning Centre graduation portraits" },
      { url: "/assets/gallery/gallery-kasiefm.jpg", alt: "Kasie FM 97.1 team group photo for 2025" },
    ],
  },
];

function Gallery() {
  return (
    <>
      <header className="site">
        <div className="nav">
          <Link to="/" className="brand">
            <img src={LOGO_URL} alt="BeyondStars Studios" className="brand-logo brand-logo-desktop" />
            <img src={LOGO_MOBILE_URL} alt="BeyondStars Studios" className="brand-logo brand-logo-mobile" />
          </Link>
          <nav className="gallery-back">
            <Link to="/">Back to prices</Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="gallery-banner">
          <img
            src="/assets/gallery-banner.webp"
            alt="BeyondStars Studios gallery"
            width={1920}
            height={1080}
            fetchPriority="high"
          />
          <h1 className="visually-hidden">Gallery</h1>
        </section>

        <nav className="gallery-tabs" aria-label="Gallery categories">
          {CATEGORIES.map((c) => (
            <a key={c.id} href={`#${c.id}`} className="gallery-tab">
              {c.label}
            </a>
          ))}
        </nav>

        {CATEGORIES.map((c) => (
          <section key={c.id} id={c.id} className="gallery-page gallery-category">
            <div className="wrap">
              <h2 className="gallery-heading">{c.label}</h2>
              <div className="gallery-grid">
                {c.shots.map((s) => (
                  <figure className="gallery-item" key={s.url}>
                    <img src={s.url} alt={s.alt} loading="lazy" />
                  </figure>
                ))}
              </div>
            </div>
          </section>
        ))}
      </main>

      <footer>
        <div className="wrap foot-row">
          <Link to="/" className="brand">
            <img src={LOGO_URL} alt="BeyondStars Studios" className="brand-logo brand-logo-desktop" />
            <img src={LOGO_MOBILE_URL} alt="BeyondStars Studios" className="brand-logo brand-logo-mobile" />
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
