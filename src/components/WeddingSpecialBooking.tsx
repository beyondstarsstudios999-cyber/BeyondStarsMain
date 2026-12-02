import { useState, type FormEvent } from "react";

const BUSINESS_EMAIL = "hilton@beyondstars.co.za";
const WHATSAPP_NUMBER = "27672338490";
const PACKAGE_PRICE = "R6,500";

type BookingFields = {
  partnerOne: string;
  partnerTwo: string;
  phone: string;
  email: string;
  weddingDate: string;
  venue: string;
  venueAddress: string;
  notes: string;
};

const initialFields: BookingFields = {
  partnerOne: "",
  partnerTwo: "",
  phone: "",
  email: "",
  weddingDate: "",
  venue: "",
  venueAddress: "",
  notes: "",
};

const inclusions = [
  "Couple interviews (1–2 minutes per person)",
  "20-minute cinematic wedding film",
  "Drone shots (weather and venue permitting)",
  "150 high-resolution, professionally colour-graded photos",
  "Custom-designed A1 cover + one A1 print-ready cover",
  "1-minute edited social highlight reel",
  "Maximum 6 hours of coverage",
];

const paymentSchedule = [
  ["Booking deposit (to secure the date)", "R1,500"],
  ["On the event day", "R3,000"],
  ["When the project is ready", "R2,000"],
];

function makeBookingMessage(fields: BookingFields) {
  return [
    "BEYONDSTARS STUDIOS — WEDDING SPECIAL BOOKING",
    `Partner 1: ${fields.partnerOne}`,
    `Partner 2: ${fields.partnerTwo}`,
    `Phone: ${fields.phone}`,
    `Email: ${fields.email}`,
    `Wedding date: ${fields.weddingDate}`,
    `Venue: ${fields.venue}`,
    `Venue address: ${fields.venueAddress || "Not provided"}`,
    `Package: ${PACKAGE_PRICE}`,
    "Coverage: Maximum 6 hours",
    `Additional requests: ${fields.notes || "None"}`,
    "",
    "Payment schedule: R1,500 booking deposit; R3,000 on event day; R2,000 when project is ready.",
    "Travel, transport, hospitality and accommodation are excluded where required.",
    "Please confirm availability and next steps.",
  ].join("\n");
}

export default function WeddingSpecialBooking() {
  const [fields, setFields] = useState<BookingFields>(initialFields);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");

  const update = (key: keyof BookingFields, value: string) => {
    setFields((current) => ({ ...current, [key]: value }));
  };

  async function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");
    setSending(true);

    const message = makeBookingMessage(fields);
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    /*
     * FormSubmit sends the booking email to the business inbox.
     * The first submission triggers a one-time email activation link.
     * The couple's acknowledgement/autoresponse can be configured in
     * the FormSubmit dashboard after activating the address.
     */
    const formData = new FormData();
    formData.append("name", `${fields.partnerOne} & ${fields.partnerTwo}`);
    formData.append("email", fields.email);
    formData.append("_subject", `Wedding booking enquiry — ${fields.weddingDate}`);
    formData.append("_template", "table");
    formData.append("_autoresponse",
      `Thank you for contacting BeyondStars Studios about your wedding on ${fields.weddingDate}. We have received your enquiry and will confirm availability. Your date is only secured after BeyondStars confirms receipt of the R1,500 booking deposit. Wedding Special: R6,500, maximum 6 hours of coverage. Regards, BeyondStars Studios.`);
    formData.append("booking_details", message);

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${BUSINESS_EMAIL}`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData,
      });

      if (!response.ok) throw new Error("Email service did not accept the request.");

      setStatus("Your booking enquiry has been submitted. WhatsApp will open with your booking details—please press Send to notify BeyondStars.");
      setFields(initialFields);
      setTermsAccepted(false);

      // Open WhatsApp only after successful form submission.
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    } catch {
      setStatus(
        "We couldn't submit the email automatically. Please use the WhatsApp button below to send your booking details, or email hilton@beyondstars.co.za."
      );
    } finally {
      setSending(false);
    }
  }

  const whatsappFallback = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(makeBookingMessage(fields))}`;

  return (
    <section className="bs-wedding-booking" aria-labelledby="bs-wedding-title">
      <style>{`
        .bs-wedding-booking{--bs-gold:#c9a45c;--bs-ink:#111;max-width:850px;margin:0 auto;padding:clamp(18px,4vw,42px);color:#171717;background:#fff;border:1px solid #e9e2d5;border-radius:18px;font-family:inherit}
        .bs-wedding-booking *{box-sizing:border-box}
        .bs-wedding-booking .bs-head{background:#111;color:#fff;border-radius:14px;padding:30px 22px;text-align:center;margin-bottom:28px}
        .bs-wedding-booking .bs-brand{color:var(--bs-gold);letter-spacing:.18em;font-size:13px;font-weight:700}
        .bs-wedding-booking h1{font-size:clamp(25px,4vw,38px);line-height:1.12;margin:12px 0}
        .bs-wedding-booking .bs-price{font-size:30px;font-weight:800;color:var(--bs-gold);margin:14px 0 4px}
        .bs-wedding-booking .bs-sub{color:#ddd;font-size:14px}
        .bs-wedding-booking h2{font-size:18px;margin:26px 0 13px;padding-bottom:9px;border-bottom:1px solid #e9e2d5}
        .bs-wedding-booking .bs-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
        .bs-wedding-booking label{display:block;font-size:13px;font-weight:650;margin-bottom:6px}
        .bs-wedding-booking input,.bs-wedding-booking textarea{width:100%;border:1px solid #d8d8d8;border-radius:9px;padding:12px;font:inherit;font-size:15px;background:#fff;color:#111}
        .bs-wedding-booking textarea{resize:vertical;min-height:95px}
        .bs-wedding-booking .bs-field{min-width:0}
        .bs-wedding-booking .bs-wide{grid-column:1/-1}
        .bs-wedding-booking .bs-list{list-style:none;padding:0;margin:0;display:grid;gap:10px}
        .bs-wedding-booking .bs-list li{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.45}
        .bs-wedding-booking .bs-check{color:#a78337;font-weight:900}
        .bs-wedding-booking .bs-pay{width:100%;border-collapse:collapse;font-size:14px}
        .bs-wedding-booking .bs-pay td{padding:11px 4px;border-bottom:1px solid #eee}
        .bs-wedding-booking .bs-pay td:last-child{text-align:right;font-weight:700;white-space:nowrap}
        .bs-wedding-booking .bs-total td{font-weight:800;border-bottom:0;padding-top:15px}
        .bs-wedding-booking .bs-terms{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.5;margin:18px 0}
        .bs-wedding-booking .bs-terms input{width:18px;height:18px;margin-top:2px;flex:0 0 auto}
        .bs-wedding-booking .bs-note{font-size:13px;color:#555;line-height:1.5;margin:12px 0}
        .bs-wedding-booking .bs-submit{width:100%;border:0;border-radius:10px;padding:15px;background:#111;color:#fff;font:inherit;font-weight:750;cursor:pointer}
        .bs-wedding-booking .bs-submit:disabled{opacity:.55;cursor:not-allowed}
        .bs-wedding-booking .bs-wa{display:block;text-align:center;margin-top:12px;padding:13px;border:1px solid var(--bs-gold);border-radius:10px;color:#171717;text-decoration:none;font-weight:700}
        .bs-wedding-booking .bs-status{margin-top:14px;padding:12px;border-radius:9px;background:#f7f2e8;font-size:14px;line-height:1.5}
        @media(max-width:600px){.bs-wedding-booking .bs-grid{grid-template-columns:1fr}.bs-wedding-booking .bs-wide{grid-column:auto}}
      `}</style>

      <header className="bs-head">
        <div className="bs-brand">BEYONDSTARS STUDIOS</div>
        <h1 id="bs-wedding-title">Your Wedding. Our Story.</h1>
        <div className="bs-price">{PACKAGE_PRICE}</div>
        <div className="bs-sub">Wedding Photography & Cinematic Videography Special</div>
      </header>

      <form onSubmit={submitBooking}>
        <h2>1. Couple’s details</h2>
        <div className="bs-grid">
          <div className="bs-field">
            <label htmlFor="bs-partner-one">Partner 1 / Bride’s full name *</label>
            <input id="bs-partner-one" required value={fields.partnerOne} onChange={(e) => update("partnerOne", e.target.value)} autoComplete="name" />
          </div>
          <div className="bs-field">
            <label htmlFor="bs-partner-two">Partner 2 / Groom’s full name *</label>
            <input id="bs-partner-two" required value={fields.partnerTwo} onChange={(e) => update("partnerTwo", e.target.value)} />
          </div>
        </div>

        <h2>2. Contact information</h2>
        <div className="bs-grid">
          <div className="bs-field">
            <label htmlFor="bs-phone">Contact number *</label>
            <input id="bs-phone" type="tel" required value={fields.phone} onChange={(e) => update("phone", e.target.value)} autoComplete="tel" />
          </div>
          <div className="bs-field">
            <label htmlFor="bs-email">Email address *</label>
            <input id="bs-email" type="email" required value={fields.email} onChange={(e) => update("email", e.target.value)} autoComplete="email" />
          </div>
        </div>

        <h2>3. Wedding information</h2>
        <div className="bs-grid">
          <div className="bs-field">
            <label htmlFor="bs-date">Wedding date *</label>
            <input id="bs-date" type="date" required min={new Date().toISOString().slice(0, 10)} value={fields.weddingDate} onChange={(e) => update("weddingDate", e.target.value)} />
          </div>
          <div className="bs-field">
            <label htmlFor="bs-venue">Wedding venue *</label>
            <input id="bs-venue" required value={fields.venue} onChange={(e) => update("venue", e.target.value)} />
          </div>
          <div className="bs-field bs-wide">
            <label htmlFor="bs-address">Venue address / town</label>
            <input id="bs-address" value={fields.venueAddress} onChange={(e) => update("venueAddress", e.target.value)} />
          </div>
        </div>

        <h2>4. Package inclusions</h2>
        <ul className="bs-list">
          {inclusions.map((item) => <li key={item}><span className="bs-check">✓</span><span>{item}</span></li>)}
        </ul>

        <h2>5. Payment schedule</h2>
        <table className="bs-pay">
          <tbody>
            {paymentSchedule.map(([stage, amount]) => <tr key={stage}><td>{stage}</td><td>{amount}</td></tr>)}
            <tr className="bs-total"><td>Total package price</td><td>{PACKAGE_PRICE}</td></tr>
          </tbody>
        </table>
        <p className="bs-note">Travel, transport, hospitality and accommodation are excluded if required. Drone filming is subject to weather, venue permission and safe flying conditions.</p>

        <h2>6. Additional requests</h2>
        <div className="bs-field">
          <label htmlFor="bs-notes">Special requests or additional information</label>
          <textarea id="bs-notes" value={fields.notes} onChange={(e) => update("notes", e.target.value)} placeholder="Tell us about your wedding plans or special requests…" />
        </div>

        <label className="bs-terms">
          <input type="checkbox" required checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} />
          <span>I have read and accept the package inclusions, payment schedule and coverage conditions. I understand that submitting this form is an enquiry and does not secure my date. The date is secured only after BeyondStars confirms the R1,500 booking deposit.</span>
        </label>

        <button className="bs-submit" type="submit" disabled={sending || !termsAccepted}>
          {sending ? "Submitting booking enquiry…" : "Submit Wedding Booking Enquiry"}
        </button>
        <a className="bs-wa" href={whatsappFallback} target="_blank" rel="noreferrer">
          Send booking details via WhatsApp instead
        </a>

        {status && <p className="bs-status" role="status">{status}</p>}
        <p className="bs-note">Email notifications are sent to {BUSINESS_EMAIL}. WhatsApp opens with a prepared message; you must press Send in WhatsApp to deliver it.</p>
      </form>
    </section>
  );
}
