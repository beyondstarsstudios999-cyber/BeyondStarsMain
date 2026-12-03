import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { PAYMENT_SCHEDULE, PACKAGE_INCLUSIONS, buildBookingPdf, formatWeddingDate } from "../lib/bookingPdf";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
// single-line fields: no line breaks (they end up in email subjects)
const line = (v: unknown, max: number) => str(v, max).replace(/[\r\n]+/g, " ");

function toBase64(bytes: Uint8Array): string {
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function makeReference(): string {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `BS-${ymd}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

async function sendResend(apiKey: string, payload: Record<string, unknown>): Promise<boolean> {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export const Route = createFileRoute("/api/booking")({
  server: {
    handlers: {
      POST: async ({ request }: { request: Request }) => {
        const env = process.env;
        const apiKey = env["RESEND_API_KEY"];
        // Not set up yet: tell the page to use its fallback.
        if (!apiKey) return json({ ok: false, code: "not_configured" }, 503);

        let raw = "";
        try {
          raw = await request.text();
        } catch {
          return json({ ok: false }, 400);
        }
        if (raw.length > 20000) return json({ ok: false }, 413);
        let body: Record<string, unknown>;
        try {
          body = JSON.parse(raw) as Record<string, unknown>;
        } catch {
          return json({ ok: false }, 400);
        }

        // Spam trap: a filled hidden field means a bot. Pretend it worked.
        if (str(body["_gotcha"], 50)) return json({ ok: true });

        // reCAPTCHA (same secret the site already uses)
        const secret = env["RECAPTCHA_SECRET_KEY"];
        if (secret) {
          const token = str(body["token"], 4096);
          if (!token) return json({ ok: false, code: "captcha" }, 403);
          try {
            const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
              method: "POST",
              headers: { "Content-Type": "application/x-www-form-urlencoded" },
              body: new URLSearchParams({ secret, response: token }),
            });
            const result = (await res.json()) as { success?: boolean };
            if (!result.success) return json({ ok: false, code: "captcha" }, 403);
          } catch {
            return json({ ok: false, code: "captcha" }, 403);
          }
        }

        const partner1 = line(body["partner1"], 120);
        const partner2 = line(body["partner2"], 120);
        const phone = line(body["phone"], 30);
        const email = line(body["email"], 200);
        const weddingDate = str(body["weddingDate"], 10);
        const venue = line(body["venue"], 200);
        const venueAddress = line(body["venueAddress"], 300);
        const requests = str(body["requests"], 3000);
        const suppliedRef = str(body["reference"], 20);
        const reference = /^BS-\d{8}-[A-Z0-9]{4}$/.test(suppliedRef) ? suppliedRef : makeReference();

        if (
          !partner1 ||
          !partner2 ||
          phone.replace(/\D/g, "").length < 9 ||
          !/^\S+@\S+\.\S+$/.test(email) ||
          !/^\d{4}-\d{2}-\d{2}$/.test(weddingDate) ||
          !venue
        ) {
          return json({ ok: false, code: "invalid" }, 400);
        }

        const data = {
          reference,
          submittedAt: new Date(),
          partner1,
          partner2,
          phone,
          email,
          weddingDate,
          venue,
          venueAddress,
          requests,
        };
        const pdfBytes = new Uint8Array(await buildBookingPdf(data).arrayBuffer());
        const attachment = {
          filename: `BeyondStars-Wedding-Booking-${reference}.pdf`,
          content: toBase64(pdfBytes),
        };

        const FROM = env["BOOKING_FROM_EMAIL"] || "BeyondStars Studios <hilton@beyondstars.co.za>";
        const NOTIFY = env["BOOKING_NOTIFY_EMAIL"] || "hilton@beyondstars.co.za";
        const when = formatWeddingDate(weddingDate);

        const rows: Array<[string, string]> = [
          ["Reference", reference],
          ["Partner 1 / Bride", partner1],
          ["Partner 2 / Groom", partner2],
          ["Phone", phone],
          ["Email", email],
          ["Wedding date", when],
          ["Venue", venue],
          ["Venue address / town", venueAddress || "Not provided"],
          ["Additional requests", requests || "None"],
        ];
        const tableHtml = rows
          .map(
            ([k, v]) =>
              `<tr><td style="padding:8px 14px;border-bottom:1px solid #e9e0c9;color:#5b5c6b;font-weight:600;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:8px 14px;border-bottom:1px solid #e9e0c9;color:#0e1a30;white-space:pre-wrap">${esc(v)}</td></tr>`,
          )
          .join("");
        const payHtml = PAYMENT_SCHEDULE.map(([l, a]) => `<li>${esc(l)}: <b>${esc(a)}</b></li>`).join("");
        const inclHtml = PACKAGE_INCLUSIONS.map((i) => `<li>${esc(i)}</li>`).join("");

        const shell = (title: string, intro: string, extra: string) => `<!doctype html><html><body style="margin:0;background:#f3eee1;font-family:Arial,Helvetica,sans-serif">
<div style="max-width:620px;margin:0 auto;padding:24px 12px">
<div style="background:#152c52;border-bottom:4px solid #e3a93c;border-radius:14px 14px 0 0;padding:22px 24px">
<div style="color:#f5ce72;font-size:12px;font-weight:700;letter-spacing:.14em">BEYONDSTARS STUDIOS</div>
<div style="color:#fff;font-size:22px;font-weight:700;margin-top:6px">${esc(title)}</div></div>
<div style="background:#fff;border-radius:0 0 14px 14px;padding:22px 24px;color:#0e1a30;font-size:15px;line-height:1.55">
<p style="margin-top:0">${intro}</p>${extra}
<p style="font-size:13px;color:#5b5c6b;margin-bottom:0">BeyondStars Studios · 067 233 8490 · hilton@beyondstars.co.za · www.beyondstars.co.za</p>
</div></div></body></html>`;

        const ownerHtml = shell(
          "New wedding booking enquiry",
          `<b>${esc(partner1)} &amp; ${esc(partner2)}</b> sent a Wedding Special booking enquiry. Their completed form is attached as a PDF. Reply to this email to reach them directly.`,
          `<table style="width:100%;border-collapse:collapse;margin:14px 0;font-size:14px">${tableHtml}</table>`,
        );
        const ownerText = `New wedding booking enquiry (${reference})\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nThe completed form is attached as a PDF.`;

        const ownerOk = await sendResend(apiKey, {
          from: FROM,
          to: [NOTIFY],
          reply_to: email,
          subject: `Wedding booking enquiry — ${partner1} & ${partner2} (${reference})`,
          html: ownerHtml,
          text: ownerText,
          attachments: [attachment],
        });
        if (!ownerOk) return json({ ok: false, code: "send_failed" }, 502);

        // Confirmation copy to the couple (best effort: the enquiry has already reached us)
        const coupleHtml = shell(
          "We’ve received your booking enquiry",
          `Hi ${esc(partner1)} &amp; ${esc(partner2)}, thank you for choosing BeyondStars Studios for your wedding on <b>${esc(when)}</b>. Your completed booking form is attached as a PDF for your records.`,
          `<p><b>What happens next</b></p>
<ul style="padding-left:20px;margin:0 0 14px"><li>We’ll check availability for your date and contact you on ${esc(phone)} or by email.</li>
<li>This form is an enquiry and does not secure your date. Your date is secured only after we confirm the <b>R1 500 booking deposit</b>.</li></ul>
<p><b>Payment schedule</b></p><ul style="padding-left:20px;margin:0 0 14px">${payHtml}<li>Total package price: <b>R6 500</b></li></ul>
<p><b>Package inclusions</b></p><ul style="padding-left:20px;margin:0 0 14px">${inclHtml}</ul>
<p style="font-size:13px;color:#5b5c6b">Travel, transport, hospitality and accommodation are excluded if required. Drone filming is subject to weather, venue permission and safe flying conditions. Your reference: <b>${esc(reference)}</b>.</p>`,
        );
        await sendResend(apiKey, {
          from: FROM,
          to: [email],
          reply_to: NOTIFY,
          subject: `We’ve received your wedding booking enquiry — BeyondStars Studios (${reference})`,
          html: coupleHtml,
          text: `Hi ${partner1} & ${partner2}, thank you for your wedding booking enquiry (${reference}). Your completed form is attached as a PDF. We'll check availability for ${when} and contact you soon. This form does not secure your date: it is secured only after we confirm the R1 500 booking deposit.`,
          attachments: [attachment],
        });

        return json({ ok: true, reference });
      },
      GET: async () => json({ error: "Method not allowed" }, 405),
    },
  },
});
