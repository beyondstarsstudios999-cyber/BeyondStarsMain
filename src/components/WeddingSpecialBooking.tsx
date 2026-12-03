import { useEffect, useMemo, useState, type FormEvent } from "react";
import { SERVICES } from "../lib/services";

const FORMSPREE_URL = "https://formspree.io/f/myewrell";
const WHATSAPP_NUMBER = "27672338490";
const BUSINESS_EMAIL = "hilton@beyondstars.co.za";

type BookingForm = {
  serviceSlug: string;
  option: string;
  name: string;
  phone: string;
  email: string;
  eventDate: string;
  location: string;
  paymentRequest: string;
  paymentMethod: string;
  amount: string;
  details: string;
  website: string; // honeypot
};

const emptyForm: BookingForm = {
  serviceSlug: "",
  option: "",
  name: "",
  phone: "",
  email: "",
  eventDate: "",
  location: "",
  paymentRequest: "Request an invoice / payment instructions",
  paymentMethod: "EFT / bank transfer",
  amount: "",
  details: "",
  website: "",
};

const weddingSpecial = "Wedding Special Package — R6,500";

function priceFor(serviceTitle: string, option: string) {
  if (serviceTitle === "Weddings" && option === weddingSpecial) return "R6,500";
  const service = SERVICES.find((item) => item.title === serviceTitle);
  if (!service || !option) return "";
  const match = service.prices.find(([label]) => label.toLowerCase() === option.toLowerCase());
  return match?.[1] ?? "";
}

function buildMessage(form: BookingForm, serviceTitle: string, selectedPrice: string) {
  return [
    "BEYONDSTARS STUDIOS — SERVICE BOOKING / PAYMENT REQUEST",
    `Service: ${serviceTitle}`,
    `Package / option: ${form.option || "Not selected"}`,
    `Listed price: ${selectedPrice || "Quote required"}`,
    `Customer: ${form.name}`,
    `Phone / WhatsApp: ${form.phone}`,
    `Email: ${form.email}`,
    `Date / deadline: ${form.eventDate || "Not specified"}`,
    `Location / venue: ${form.location || "Not specified"}`,
    `Payment request: ${form.paymentRequest}`,
    `Preferred payment method: ${form.paymentMethod}`,
    `Amount customer intends to pay: ${form.amount ? "R" + form.amount : "Please advise"}`,
    `Additional details: ${form.details || "None"}`,
    "",
    "Please confirm availability, final price and payment instructions.",
  ].join("\n");
}

export default function WeddingSpecialBooking() {
  const [form, setForm] = useState<BookingForm>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedService = params.get("service") || "";
    const requestedOption = params.get("option") || "";
    if (requestedService) {
      setForm((current) => ({
        ...current,
        serviceSlug: SERVICES.some((service) => service.slug === requestedService) ? requestedService : "",
        option: requestedOption,
      }));
    }
  }, []);

  const selectedService = SERVICES.find((service) => service.slug === form.serviceSlug);
  const options = useMemo(() => {
    if (!selectedService) return [];
    const base = [...selectedService.options];
    if (selectedService.slug === "weddings") base.unshift(weddingSpecial);
    return base;
  }, [selectedService]);

  const selectedPrice = selectedService ? priceFor(selectedService.title, form.option) : "";

  function update<K extends keyof BookingForm>(key: K, value: BookingForm[K]) {
    setForm((current) => ({ ...current, [key]: value, ...(key === "serviceSlug" ? { option: "" } : {}) }));
  }

  function validate() {
    if (!form.serviceSlug) return "Please choose the service you want to book.";
    if (!form.name.trim()) return "Please enter your full name.";
    if (form.phone.replace(/\D/g, "").length < 9) return "Please enter a valid contact number.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return "Please enter a valid email address.";
    if (!form.option) return "Please choose a package or service option.";
    if (form.amount && (!Number.isFinite(Number(form.amount)) || Number(form.amount) <= 0)) return "Enter a valid payment amount, or leave it blank.";
    return "";
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const problem = validate();
    if (problem) {
      setMessageType("error");
      setMessage(problem);
      return;
    }
    if (form.website) return; // silently ignore bot submissions

    const serviceTitle = selectedService?.title || "Service";
    const bookingText = buildMessage(form, serviceTitle, selectedPrice);
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(bookingText)}`;

    // Open synchronously from the submit gesture to reduce popup blocking.
    const whatsappWindow = window.open("about:blank", "_blank");
    setSubmitting(true);

    try {
      const response = await fetch(FORMSPREE_URL, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          _subject: `Service booking / payment request — ${serviceTitle} — ${form.name.trim()}`,
          service: serviceTitle,
          package_or_option: form.option,
          listed_price: selectedPrice || "Quote required",
          customer_name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          date_or_deadline: form.eventDate || "Not specified",
          venue_or_location: form.location || "Not specified",
          payment_request: form.paymentRequest,
          preferred_payment_method: form.paymentMethod,
          intended_payment_amount: form.amount ? `R${form.amount}` : "Please advise",
          additional_details: form.details.trim() || "None",
          page_url: window.location.href,
        }),
      });

      if (!response.ok) throw new Error("Form delivery failed");
      if (whatsappWindow) {
        whatsappWindow.location.href = whatsappUrl;
      }
      setMessageType("success");
      setMessage("Your request has been emailed to BeyondStars. WhatsApp has opened with the same details—press Send there to notify us directly. No payment has been taken by this form.");
      setForm(emptyForm);
    } catch {
      if (whatsappWindow) whatsappWindow.close();
      setMessageType("error");
      setMessage("The email submission did not complete. Please use the WhatsApp button below to send your request, or email " + BUSINESS_EMAIL + ".");
    } finally {
      setSubmitting(false);
    }
  }

  const whatsappFallback = selectedService
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildMessage(form, selectedService.title, selectedPrice))}`
    : `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi BeyondStars Studios, I would like to book a service and request payment details.")}`;

  return (
    <section className="bs-order-form" aria-labelledby="bs-order-title">
      <style>{`
        .bs-order-form{--bs-gold:#c9a45c;max-width:900px;margin:0 auto;padding:clamp(18px,4vw,42px);background:#fff;color:#181818;border:1px solid #e8e0d1;border-radius:18px;font-family:inherit}
        .bs-order-form *{box-sizing:border-box}
        .bs-order-form .bs-order-head{background:#111;color:#fff;border-radius:14px;text-align:center;padding:30px 20px;margin-bottom:26px}
        .bs-order-form .bs-brand{color:var(--bs-gold);font-size:12px;font-weight:800;letter-spacing:.2em}
        .bs-order-form h1{font-size:clamp(26px,4vw,40px);line-height:1.1;margin:12px 0}
        .bs-order-form .bs-gold{color:var(--bs-gold);font-weight:800;font-size:14px}
        .bs-order-form .bs-head-note{color:#ddd;font-size:14px;margin-top:8px}
        .bs-order-form h2{font-size:18px;margin:25px 0 13px;padding-bottom:9px;border-bottom:1px solid #e8e0d1}
        .bs-order-form .bs-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
        .bs-order-form .bs-field{min-width:0}
        .bs-order-form .bs-full{grid-column:1/-1}
        .bs-order-form label{display:block;font-size:13px;font-weight:700;margin-bottom:6px}
        .bs-order-form input,.bs-order-form select,.bs-order-form textarea{width:100%;border:1px solid #d6d6d6;border-radius:9px;padding:12px;background:#fff;color:#111;font:inherit;font-size:15px}
        .bs-order-form textarea{min-height:100px;resize:vertical}
        .bs-order-form .bs-price-info{background:#f8f4eb;border:1px solid #eee2cb;border-radius:10px;padding:13px;font-size:14px;line-height:1.5;margin-top:12px}
        .bs-order-form .bs-note{font-size:13px;color:#555;line-height:1.55;margin:12px 0}
        .bs-order-form .bs-terms{display:flex;align-items:flex-start;gap:10px;margin:18px 0;font-size:13px;line-height:1.5}
        .bs-order-form .bs-terms input{width:18px;height:18px;margin-top:2px;flex:0 0 auto}
        .bs-order-form .bs-submit{width:100%;border:0;border-radius:10px;padding:15px;background:#111;color:#fff;font:inherit;font-weight:800;cursor:pointer}
        .bs-order-form .bs-submit:disabled{opacity:.55;cursor:not-allowed}
        .bs-order-form .bs-whatsapp{display:block;text-align:center;text-decoration:none;font-weight:750;color:#111;border:1px solid var(--bs-gold);border-radius:10px;padding:13px;margin-top:12px}
        .bs-order-form .bs-message{padding:12px;border-radius:9px;margin-top:14px;font-size:14px;line-height:1.5}
        .bs-order-form .bs-message.success{background:#f2f7ef;color:#254c23}
        .bs-order-form .bs-message.error{background:#fff0ef;color:#8c2924}
        .bs-order-form .bs-hidden{position:absolute!important;left:-10000px!important;width:1px!important;height:1px!important;overflow:hidden!important}
        @media(max-width:600px){.bs-order-form .bs-fields{grid-template-columns:1fr}.bs-order-form .bs-full{grid-column:auto}}
      `}</style>

      <header className="bs-order-head">
        <div className="bs-brand">BEYONDSTARS STUDIOS</div>
        <h1 id="bs-order-title">Book a Service</h1>
        <div className="bs-gold">Amazing Results, Affordable Prices</div>
        <p className="bs-head-note">Choose any service, request a booking and ask for payment instructions.</p>
      </header>

      <form onSubmit={submit}>
        <h2>1. Choose your service</h2>
        <div className="bs-fields">
          <div className="bs-field">
            <label htmlFor="bs-service">Service *</label>
            <select id="bs-service" required value={form.serviceSlug} onChange={(e) => update("serviceSlug", e.target.value)}>
              <option value="">Select a BeyondStars service</option>
              {SERVICES.map((service) => <option key={service.slug} value={service.slug}>{service.title}</option>)}
            </select>
          </div>
          <div className="bs-field">
            <label htmlFor="bs-option">Package / service option *</label>
            <select id="bs-option" required value={form.option} onChange={(e) => update("option", e.target.value)} disabled={!selectedService}>
              <option value="">{selectedService ? "Choose an option" : "Select a service first"}</option>
              {options.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </div>
        </div>
        {selectedService && (
          <div className="bs-price-info">
            <strong>{selectedPrice ? `Listed price: ${selectedPrice}` : "Price: quotation required"}</strong>
            {selectedService.priceNote ? <div>{selectedService.priceNote}</div> : null}
            {selectedService.slug === "weddings" && form.option === weddingSpecial ? (
              <div>Special includes couple interviews, a 20-minute cinematic film, drone footage where permitted, 150 edited photos, A1 cover artwork, a 1-minute reel and up to 6 hours of coverage.</div>
            ) : null}
          </div>
        )}

        <h2>2. Your contact details</h2>
        <div className="bs-fields">
          <div className="bs-field">
            <label htmlFor="bs-name">Full name *</label>
            <input id="bs-name" required autoComplete="name" value={form.name} onChange={(e) => update("name", e.target.value)} />
          </div>
          <div className="bs-field">
            <label htmlFor="bs-phone">Phone / WhatsApp *</label>
            <input id="bs-phone" required type="tel" autoComplete="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="e.g. 072 123 4567" />
          </div>
          <div className="bs-field bs-full">
            <label htmlFor="bs-email">Email address *</label>
            <input id="bs-email" required type="email" autoComplete="email" value={form.email} onChange={(e) => update("email", e.target.value)} />
          </div>
        </div>

        <h2>3. Booking and payment request</h2>
        <div className="bs-fields">
          <div className="bs-field">
            <label htmlFor="bs-date">Event date / deadline</label>
            <input id="bs-date" type="date" value={form.eventDate} onChange={(e) => update("eventDate", e.target.value)} />
          </div>
          <div className="bs-field">
            <label htmlFor="bs-location">Venue / location (if applicable)</label>
            <input id="bs-location" value={form.location} onChange={(e) => update("location", e.target.value)} />
          </div>
          <div className="bs-field">
            <label htmlFor="bs-payment-request">What would you like to do? *</label>
            <select id="bs-payment-request" required value={form.paymentRequest} onChange={(e) => update("paymentRequest", e.target.value)}>
              <option>Request an invoice / payment instructions</option>
              <option>Pay a deposit / booking fee</option>
              <option>Pay the full amount</option>
              <option>Confirm final quote before paying</option>
            </select>
          </div>
          <div className="bs-field">
            <label htmlFor="bs-payment-method">Preferred payment method *</label>
            <select id="bs-payment-method" required value={form.paymentMethod} onChange={(e) => update("paymentMethod", e.target.value)}>
              <option>EFT / bank transfer</option>
              <option>Request a card payment link</option>
              <option>Arrange payment with BeyondStars</option>
            </select>
          </div>
          <div className="bs-field bs-full">
            <label htmlFor="bs-amount">Amount you intend to pay (R, optional)</label>
            <input id="bs-amount" type="number" min="1" step="0.01" value={form.amount} onChange={(e) => update("amount", e.target.value)} placeholder="Leave blank if you need a quote or invoice" />
          </div>
          <div className="bs-field bs-full">
            <label htmlFor="bs-details">Additional details / specifications</label>
            <textarea id="bs-details" value={form.details} onChange={(e) => update("details", e.target.value)} placeholder="Describe what you need, quantities, sizes, coverage hours or any special requests…" />
          </div>
        </div>

        <div className="bs-hidden" aria-hidden="true">
          <label htmlFor="bs-website">Leave this field empty</label>
          <input id="bs-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => update("website", e.target.value)} />
        </div>

        <label className="bs-terms">
          <input type="checkbox" required />
          <span>I understand this is a booking and payment request. This form does not process a payment or guarantee availability. BeyondStars will confirm the final price, availability and payment details. A booking is confirmed only when BeyondStars confirms it in writing and the required deposit/payment is received.</span>
        </label>

        <button className="bs-submit" type="submit" disabled={submitting}>
          {submitting ? "Sending request…" : "Submit Booking / Payment Request"}
        </button>
        <a className="bs-whatsapp" href={whatsappFallback} target="_blank" rel="noreferrer">Send request directly via WhatsApp</a>

        {message ? <p className={`bs-message ${messageType}`} role="status">{message}</p> : null}
        <p className="bs-note">Your request is sent to {BUSINESS_EMAIL}. WhatsApp opens with the same details and you must press Send. Online card payments are not processed by this form; choose “Request a card payment link” if you want BeyondStars to arrange one.</p>
      </form>
    </section>
  );
}
