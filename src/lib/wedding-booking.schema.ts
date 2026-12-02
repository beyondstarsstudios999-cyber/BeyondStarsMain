import { z } from "zod";

export const BUSINESS_EMAIL = "hilton@beyondstars.co.za";
export const WHATSAPP_NUMBER = "27672338490";
export const PACKAGE_PRICE = "R6,500";

export const WEDDING_INCLUSIONS = [
  "Couple interviews (1-2 minutes per person)",
  "20-minute cinematic wedding film",
  "Drone shots (weather, venue permission and safe flying conditions permitting)",
  "150 high-resolution, professionally colour-graded photos",
  "Custom-designed A1 cover and one A1 print-ready cover",
  "1-minute edited social highlight reel",
  "Maximum 6 hours of coverage",
] as const;

export const WEDDING_PAYMENT_SCHEDULE = [
  ["Booking deposit (to secure the date)", "R1,500"],
  ["On the event day", "R3,000"],
  ["When the project is ready", "R2,000"],
] as const;

const validWeddingDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value &&
    value >= new Date().toISOString().slice(0, 10);
};

export const weddingBookingFieldsSchema = z.object({
  partnerOne: z.string().trim().min(2, "Enter the first partner's full name.").max(100),
  partnerTwo: z.string().trim().min(2, "Enter the second partner's full name.").max(100),
  phone: z.string().trim().min(7).max(25).regex(/^[+0-9()\s-]+$/, "Enter a valid contact number."),
  email: z.string().trim().email("Enter a valid email address.").max(254),
  weddingDate: z.string().refine(validWeddingDate, "Choose a valid future wedding date."),
  venue: z.string().trim().min(2, "Enter your wedding venue.").max(150),
  venueAddress: z.string().trim().max(200),
  notes: z.string().trim().max(1200, "Keep additional requests under 1,200 characters."),
}).strict();

export type WeddingBookingFields = z.infer<typeof weddingBookingFieldsSchema>;

export const weddingBookingSubmissionSchema = z.object({
  channel: z.enum(["email", "whatsapp"]),
  fields: weddingBookingFieldsSchema,
  captchaToken: z.string().min(1).max(4096),
  pdfBase64: z.string().regex(/^[A-Za-z0-9+/]+={0,2}$/).max(2_500_000).optional(),
}).superRefine((value, context) => {
  if (value.channel === "email" && (!value.pdfBase64 || !value.pdfBase64.startsWith("JVBERi0"))) {
    context.addIssue({
      code: "custom",
      path: ["pdfBase64"],
      message: "A valid booking PDF is required for email delivery.",
    });
  }
});

export type WeddingBookingSubmission = z.infer<typeof weddingBookingSubmissionSchema>;

export function makeBookingMessage(fields: WeddingBookingFields) {
  return [
    "BEYONDSTARS STUDIOS - WEDDING SPECIAL BOOKING",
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
    "Payment schedule: R1,500 booking deposit; R3,000 on event day; R2,000 when the project is ready.",
    "Travel, transport, hospitality and accommodation are excluded if required.",
    "Please confirm availability and next steps.",
  ].join("\n");
}