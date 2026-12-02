import { createFileRoute } from "@tanstack/react-router";
import WeddingSpecialBooking from "../components/WeddingSpecialBooking";

export const Route = createFileRoute("/wedding-booking")({
  head: () => ({
    meta: [
      { title: "Wedding Booking | BeyondStars Studios" },
      {
        name: "description",
        content: "Send a wedding booking enquiry to BeyondStars Studios for the R6,500 photography and cinematic film special.",
      },
      { property: "og:title", content: "Wedding Booking | BeyondStars Studios" },
      {
        property: "og:description",
        content: "Share your wedding details and request availability for the BeyondStars Studios wedding special.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "stylesheet", href: "/beyondstars.css" }],
  }),
  component: WeddingBookingPage,
});

function WeddingBookingPage() {
  return (
    <main className="wedding-booking-page">
      <WeddingSpecialBooking />
    </main>
  );
}
