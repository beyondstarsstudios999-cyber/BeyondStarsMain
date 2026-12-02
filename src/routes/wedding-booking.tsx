import { createFileRoute } from "@tanstack/react-router";
import WeddingSpecialBooking from "../components/WeddingSpecialBooking";

export const Route = createFileRoute("/wedding-booking")({
  head: () => ({
    meta: [
      { title: "Wedding Special Booking | BeyondStars Studios" },
      { name: "description", content: "Book the BeyondStars Studios wedding photography and cinematic videography special." },
    ],
  }),
  component: WeddingBookingPage,
});

function WeddingBookingPage() {
  return (
    <main style={{ padding: "32px 16px", background: "#faf9f6", minHeight: "100vh" }}>
      <WeddingSpecialBooking />
    </main>
  );
}
