import { createServerFn } from "@tanstack/react-start";
import {
  BUSINESS_EMAIL,
  makeBookingMessage,
  weddingBookingSubmissionSchema,
} from "./wedding-booking.schema";

export const submitWeddingBooking = createServerFn({ method: "POST" })
  .inputValidator((input) => weddingBookingSubmissionSchema.parse(input))
  .handler(async ({ data }) => {
    const recaptchaSecret = process.env["RECAPTCHA_SECRET_KEY"];
    if (!recaptchaSecret) {
      return {
        ok: false,
        message: "The booking security check is unavailable right now. Please contact BeyondStars directly.",
      };
    }

    try {
      const verificationResponse = await fetch("https://www.google.com/recaptcha/api/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret: recaptchaSecret, response: data.captchaToken }),
        redirect: "follow",
      });
      const verificationResult: unknown = await verificationResponse.json();
      if (
        !verificationResponse.ok ||
        typeof verificationResult !== "object" ||
        verificationResult === null ||
        !("success" in verificationResult) ||
        verificationResult.success !== true
      ) {
        return { ok: false, message: "Please complete the booking security check again." };
      }
    } catch {
      return { ok: false, message: "We couldn't verify the booking check. Please try again." };
    }

    const bookingMessage = makeBookingMessage(data.fields);
    if (data.channel === "whatsapp") {
      return { ok: true, message: bookingMessage };
    }

    const pdfBase64 = data.pdfBase64;
    if (!pdfBase64) {
      return { ok: false, message: "The booking PDF could not be prepared. Please try again." };
    }

    try {
      const binary = atob(pdfBase64);
      const buffer = new ArrayBuffer(binary.length);
      const bytes = new Uint8Array(buffer);
      for (let index = 0; index < binary.length; index += 1) {
        bytes[index] = binary.charCodeAt(index);
      }

      const formData = new FormData();
      formData.append("name", `${data.fields.partnerOne} & ${data.fields.partnerTwo}`);
      formData.append("email", data.fields.email);
      formData.append("_subject", `Wedding booking enquiry - ${data.fields.weddingDate}`);
      formData.append("_template", "table");
      formData.append("booking_details", bookingMessage);
      formData.append(
        "attachment",
        new Blob([buffer], { type: "application/pdf" }),
        "BeyondStars-Wedding-Enquiry.pdf",
      );

      const emailResponse = await fetch(`https://formsubmit.co/ajax/${BUSINESS_EMAIL}`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData,
        redirect: "follow",
      });
      const emailResult: unknown = await emailResponse.json().catch(() => null);
      const providerRejected =
        typeof emailResult === "object" &&
        emailResult !== null &&
        "success" in emailResult &&
        (emailResult.success === false || emailResult.success === "false");
      if (!emailResponse.ok || providerRejected) {
        return {
          ok: false,
          message: "Email delivery could not accept the PDF. Please try sharing it by WhatsApp instead.",
        };
      }

      return {
        ok: true,
        message: `Your PDF booking enquiry was accepted for delivery to ${BUSINESS_EMAIL}.`,
      };
    } catch {
      return {
        ok: false,
        message: "Email delivery could not accept the PDF. Please try sharing it by WhatsApp instead.",
      };
    }
  });