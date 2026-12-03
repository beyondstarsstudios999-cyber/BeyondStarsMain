import { createFileRoute, Link } from "@tanstack/react-router";
import WeddingSpecialBooking from "../components/WeddingSpecialBooking";

const LOGO_URL = "/assets/beyondstars-logo-gold-2026-oct09.svg";

export const Route = createFileRoute("/wedding-booking")({
  head: () => ({
    meta: [
      { title: "Book a Service | BeyondStars Studios" },
      { name: "description", content: "Book any BeyondStars Studios service and request an invoice or payment instructions." },
    ],
    links: [
      { rel: "stylesheet", href: "/beyondstars.css" },
    ],
  }),
  component: BookingPage,
});

function BookingPage() {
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
          </nav>
        </div>
      </header>
      <main className="svc-page" style={{ background: "#faf9f6", padding: "28px 16px 60px", minHeight: "70vh" }}>
        <WeddingSpecialBooking />
      </main>
    </>
  );
}
