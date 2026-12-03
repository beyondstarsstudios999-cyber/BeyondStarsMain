// Minimal, dependency-free PDF writer used to turn the wedding booking form into a branded PDF.
// Uses the built-in Helvetica fonts (WinAnsi), so no font files are embedded.

export type BookingPdfData = {
  reference: string;
  submittedAt: Date;
  partner1: string;
  partner2: string;
  phone: string;
  email: string;
  weddingDate: string; // yyyy-mm-dd
  venue: string;
  venueAddress: string;
  requests: string;
};

const W_REG = [278, 278, 355, 556, 556, 889, 667, 222, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 222, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
const W_BOLD = [278, 333, 474, 556, 556, 889, 722, 278, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 278, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584];
const EXTRA: Record<string, [number, number]> = {
  "’": [222, 278],
  "‘": [222, 278],
  "“": [333, 500],
  "”": [333, 500],
  "–": [556, 556],
  "—": [1000, 1000],
  "•": [350, 350],
  "…": [1000, 1000],
  "©": [737, 737],
  "×": [584, 584],
};
const WIN_ANSI: Record<string, number> = {
  "’": 0x92, "‘": 0x91, "“": 0x93, "”": 0x94, "–": 0x96, "—": 0x97, "•": 0x95, "…": 0x85,
};

function charWidth(ch: string, bold: boolean): number {
  const code = ch.charCodeAt(0);
  if (code >= 32 && code <= 126) return (bold ? W_BOLD : W_REG)[code - 32] ?? 556;
  const ex = EXTRA[ch];
  if (ex) return ex[bold ? 1 : 0];
  const base = ch.normalize("NFD").charAt(0);
  const bc = base.charCodeAt(0);
  if (bc >= 32 && bc <= 126) return (bold ? W_BOLD : W_REG)[bc - 32] ?? 556;
  return 556;
}

export function textWidth(s: string, size: number, bold = false): number {
  let w = 0;
  for (const ch of s) w += charWidth(ch, bold);
  return (w * size) / 1000;
}

/** Convert text to a string where every char is one WinAnsi byte, with PDF string escaping applied. */
function encode(s: string): string {
  let out = "";
  for (const ch of s) {
    const code = ch.charCodeAt(0);
    let b: number;
    if (code < 128) b = code;
    else if (WIN_ANSI[ch] !== undefined) b = WIN_ANSI[ch];
    else if (code >= 0xa0 && code <= 0xff) b = code;
    else b = 63; // "?"
    if (b === 0x28 || b === 0x29 || b === 0x5c) out += "\\" + String.fromCharCode(b);
    else if (b < 32 || b === 127) out += " ";
    else out += String.fromCharCode(b);
  }
  return out;
}

type RGB = [number, number, number];
const rgb = (hex: string): RGB => [
  parseInt(hex.slice(1, 3), 16) / 255,
  parseInt(hex.slice(3, 5), 16) / 255,
  parseInt(hex.slice(5, 7), 16) / 255,
];
const n = (v: number) => v.toFixed(2);

const PAGE_W = 595.28;
const PAGE_H = 841.89;

class Doc {
  pages: string[] = [];
  cs = "";
  y = 0;
  constructor() {
    this.newPage();
  }
  newPage() {
    if (this.cs) this.pages.push(this.cs);
    this.cs = "";
    this.y = 0;
  }
  fill(c: RGB) {
    this.cs += `${n(c[0])} ${n(c[1])} ${n(c[2])} rg\n`;
  }
  stroke(c: RGB, w = 1) {
    this.cs += `${n(c[0])} ${n(c[1])} ${n(c[2])} RG ${n(w)} w\n`;
  }
  rect(x: number, y: number, w: number, h: number, c: RGB) {
    this.fill(c);
    this.cs += `${n(x)} ${n(PAGE_H - y - h)} ${n(w)} ${n(h)} re f\n`;
  }
  line(x1: number, y1: number, x2: number, y2: number, c: RGB, w = 1, dash?: [number, number]) {
    this.stroke(c, w);
    this.cs += dash ? `[${dash[0]} ${dash[1]}] 0 d\n` : "[] 0 d\n";
    this.cs += `${n(x1)} ${n(PAGE_H - y1)} m ${n(x2)} ${n(PAGE_H - y2)} l S\n[] 0 d\n`;
  }
  text(x: number, baseline: number, s: string, size: number, c: RGB, bold = false) {
    this.fill(c);
    this.cs += `BT /${bold ? "F2" : "F1"} ${n(size)} Tf ${n(x)} ${n(PAGE_H - baseline)} Td (${encode(s)}) Tj ET\n`;
  }
  wrap(s: string, maxW: number, size: number, bold = false): string[] {
    const lines: string[] = [];
    for (const para of s.replace(/\r/g, "").split("\n")) {
      if (!para.trim()) {
        lines.push("");
        continue;
      }
      let cur = "";
      for (const word of para.split(/\s+/)) {
        // break very long words
        let w = word;
        while (textWidth(w, size, bold) > maxW) {
          let cut = w.length;
          while (cut > 1 && textWidth(w.slice(0, cut), size, bold) > maxW) cut--;
          if (cur) {
            lines.push(cur);
            cur = "";
          }
          lines.push(w.slice(0, cut));
          w = w.slice(cut);
        }
        const test = cur ? cur + " " + w : w;
        if (textWidth(test, size, bold) <= maxW) cur = test;
        else {
          lines.push(cur);
          cur = w;
        }
      }
      lines.push(cur);
    }
    return lines;
  }
  finish(): Blob {
    if (this.cs) this.pages.push(this.cs);
    const objs: string[] = [];
    const add = (body: string) => {
      objs.push(body);
      return objs.length; // object number
    };
    const catalog = add("");
    const pagesObj = add("");
    const f1 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
    const f2 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
    const kids: number[] = [];
    for (const content of this.pages) {
      const c = add(`<< /Length ${content.length} >>\nstream\n${content}endstream`);
      const p = add(
        `<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${c} 0 R >>`,
      );
      kids.push(p);
    }
    objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesObj} 0 R >>`;
    objs[pagesObj - 1] = `<< /Type /Pages /Kids [${kids.map((k) => k + " 0 R").join(" ")}] /Count ${kids.length} >>`;
    let out = "%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n";
    const offsets: number[] = [];
    objs.forEach((body, i) => {
      offsets.push(out.length);
      out += `${i + 1} 0 obj\n${body}\nendobj\n`;
    });
    const xref = out.length;
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    for (const off of offsets) out += String(off).padStart(10, "0") + " 00000 n \n";
    out += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF`;
    const bytes = new Uint8Array(out.length);
    for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 0xff;
    return new Blob([bytes], { type: "application/pdf" });
  }
}

const NAVY = rgb("#152C52");
const INK = rgb("#0E1A30");
const GOLD = rgb("#E3A93C");
const GOLD_LIGHT = rgb("#F5CE72");
const PAPER = rgb("#F3EEE1");
const MUTED = rgb("#5B5C6B");
const WHITE: RGB = [1, 1, 1];

export const PACKAGE_INCLUSIONS = [
  "Couple interviews (1–2 minutes per person)",
  "20-minute cinematic wedding film",
  "Drone shots (weather and venue permitting)",
  "150 high-resolution, professionally colour-graded photos",
  "Custom-designed A1 cover: you receive one A1-size picture on a USB, ready for printing (we do not print for you)",
  "1-minute edited social highlight reel",
  "Maximum 6 hours of coverage",
];

export const PAYMENT_SCHEDULE: Array<[string, string]> = [
  ["Booking deposit (to secure the date)", "R1 500"],
  ["On the event day", "R3 000"],
  ["When the project is ready", "R2 000"],
];

export function formatWeddingDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString("en-ZA", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function buildBookingPdf(data: BookingPdfData): Blob {
  const doc = new Doc();
  const M = 48;
  const CW = PAGE_W - M * 2;

  // header band
  doc.rect(0, 0, PAGE_W, 112, NAVY);
  doc.rect(0, 112, PAGE_W, 4, GOLD);
  doc.text(M, 40, "BEYONDSTARS STUDIOS", 11, GOLD_LIGHT, true);
  doc.text(M, 74, "Wedding Special Booking", 26, WHITE, true);
  doc.text(M, 98, "Photography & Cinematic Videography  |  R6 500", 11, GOLD_LIGHT);
  const refW = textWidth(data.reference, 9, true);
  doc.text(PAGE_W - M - refW, 40, data.reference, 9, GOLD_LIGHT, true);
  const sub = data.submittedAt.toLocaleString("en-ZA", { dateStyle: "long", timeStyle: "short" });
  doc.text(PAGE_W - M - textWidth(sub, 9), 54, sub, 9, WHITE);

  let y = 148;
  const ensure = (h: number) => {
    if (y + h > PAGE_H - 70) {
      doc.newPage();
      y = 56;
    }
  };
  const heading = (num: number, title: string) => {
    ensure(46);
    doc.rect(M, y - 13, 20, 20, GOLD);
    const nw = textWidth(String(num), 11, true);
    doc.text(M + 10 - nw / 2, y + 1, String(num), 11, INK, true);
    doc.text(M + 30, y + 2, title, 13, NAVY, true);
    doc.line(M, y + 12, PAGE_W - M, y + 12, GOLD, 1);
    y += 32;
  };
  const field = (x: number, w: number, label: string, value: string) => {
    doc.text(x, y, label.toUpperCase(), 7.5, MUTED, true);
    const lines = doc.wrap(value || "-", w, 11);
    lines.forEach((l, i) => doc.text(x, y + 14 + i * 14, l, 11, INK));
    return 14 + lines.length * 14;
  };
  const pair = (l1: string, v1: string, l2: string, v2: string) => {
    const colW = (CW - 24) / 2;
    const l1n = doc.wrap(v1 || "-", colW, 11).length;
    const l2n = doc.wrap(v2 || "-", colW, 11).length;
    ensure(22 + Math.max(l1n, l2n) * 14);
    const h1 = field(M, colW, l1, v1);
    const h2 = field(M + colW + 24, colW, l2, v2);
    y += Math.max(h1, h2) + 12;
  };

  heading(1, "Couple’s details");
  pair("Partner 1 / Bride’s full name", data.partner1, "Partner 2 / Groom’s full name", data.partner2);

  heading(2, "Contact information");
  pair("Contact number", data.phone, "Email address", data.email);

  heading(3, "Wedding information");
  pair("Wedding date", formatWeddingDate(data.weddingDate), "Wedding venue", data.venue);
  ensure(40);
  {
    const h = field(M, CW, "Venue address / town", data.venueAddress || "Not provided");
    y += h + 12;
  }

  heading(4, "Package inclusions");
  for (const item of PACKAGE_INCLUSIONS) {
    const lines = doc.wrap(item, CW - 20, 10.5);
    ensure(lines.length * 14 + 6);
    doc.text(M + 2, y, "•", 12, GOLD, true);
    lines.forEach((l, i) => doc.text(M + 18, y + i * 14, l, 10.5, INK));
    y += lines.length * 14 + 5;
  }
  y += 8;

  heading(5, "Payment schedule");
  ensure(130);
  for (const [label, amount] of PAYMENT_SCHEDULE) {
    doc.text(M, y, label, 11, INK);
    doc.text(PAGE_W - M - textWidth(amount, 11, true), y, amount, 11, INK, true);
    doc.line(M, y + 8, PAGE_W - M, y + 8, MUTED, 0.5, [2, 2]);
    y += 24;
  }
  doc.rect(M, y - 14, CW, 26, PAPER);
  doc.text(M + 10, y + 3, "Total package price", 11.5, NAVY, true);
  const total = "R6 500";
  doc.text(PAGE_W - M - 10 - textWidth(total, 12, true), y + 3, total, 12, NAVY, true);
  y += 34;
  const note =
    "Travel, transport, hospitality and accommodation are excluded if required. Drone filming is subject to weather, venue permission and safe flying conditions.";
  const noteLines = doc.wrap(note, CW, 9);
  noteLines.forEach((l, i) => doc.text(M, y + i * 12, l, 9, MUTED));
  y += noteLines.length * 12 + 18;

  heading(6, "Additional requests");
  const req = data.requests.trim() || "None";
  const reqLines = doc.wrap(req, CW - 24, 10.5);
  let idx = 0;
  while (idx < reqLines.length) {
    ensure(40);
    const room = Math.max(1, Math.floor((PAGE_H - 70 - y - 20) / 14));
    const chunk = reqLines.slice(idx, idx + room);
    doc.rect(M, y - 12, CW, chunk.length * 14 + 14, PAPER);
    chunk.forEach((l, i) => doc.text(M + 12, y + i * 14, l, 10.5, INK));
    y += chunk.length * 14 + 20;
    idx += chunk.length;
  }

  // acceptance
  ensure(110);
  y += 6;
  doc.stroke(NAVY, 1.2);
  doc.cs += `[] 0 d\n${n(M)} ${n(PAGE_H - y - 1)} 12 12 re S\n`;
  doc.line(M + 2.5, y - 4.5, M + 5, y - 1.5, NAVY, 1.6);
  doc.line(M + 5, y - 1.5, M + 9.5, y - 8.5, NAVY, 1.6);
  const accept =
    "I have read and accept the package inclusions, payment schedule and coverage conditions. I understand that submitting this form is an enquiry and does not secure my date. The date is secured only after BeyondStars confirms the R1 500 booking deposit.";
  const accLines = doc.wrap(accept, CW - 26, 9.5);
  accLines.forEach((l, i) => doc.text(M + 24, y + i * 12.5 - 1, l, 9.5, INK));
  y += accLines.length * 12.5 + 10;

  // footer on every page
  const total_pages = doc.pages.length + 1;
  const footer = (pageNo: number) => {
    doc.line(M, PAGE_H - 52, PAGE_W - M, PAGE_H - 52, GOLD, 1);
    doc.text(M, PAGE_H - 36, "BeyondStars Studios  |  067 233 8490  |  hilton@beyondstars.co.za  |  www.beyondstars.co.za", 8.5, MUTED);
    const pn = `Page ${pageNo} of ${total_pages}`;
    doc.text(PAGE_W - M - textWidth(pn, 8.5), PAGE_H - 36, pn, 8.5, MUTED);
  };
  // draw footer onto each finished page by temporarily switching the content buffer
  const all = [...doc.pages, doc.cs];
  const finalPages: string[] = [];
  all.forEach((content, i) => {
    doc.cs = content;
    footer(i + 1);
    finalPages.push(doc.cs);
  });
  doc.pages = finalPages;
  doc.cs = "";
  return doc.finish();
}
