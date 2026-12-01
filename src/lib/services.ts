export type Service = {
  slug: string;
  title: string;
  chip: string; // transparent chip artwork used in the looping strip
  chipW: number;
  chipH: number;
  kicker: string;
  tagline: string;
  intro: string;
  includes: string[];
  prices: Array<[string, string]>;
  priceNote?: string;
  options: string[]; // choices shown in the request form
};

export const SERVICES: Service[] = [
  {
    slug: "graphic-design",
    title: "Graphic Design",
    chip: "/assets/services/graphic-design.webp",
    chipW: 1336,
    chipH: 471,
    kicker: "Design & Print",
    tagline: "Banners, flyers, posters and artwork that get noticed.",
    intro:
      "From event flyers to album covers and large-format banners, we design clean, bold artwork that is ready to print or post online.",
    includes: [
      "Banners, flyers and posters",
      "Album and single artwork",
      "Welcome boards and business cards",
      "Large-format designs up to 3000 mm",
      "Print-ready and social-media files",
    ],
    prices: [
      ["Flyer / Poster Design", "R250"],
      ["Welcome Board / Business Card", "R150"],
      ["Banner Design", "R300"],
      ["Album Artwork", "R450"],
      ["Large-format (100–500 mm)", "R250"],
      ["Large-format (500–1000 mm)", "R450"],
      ["Large-format (1000–3000 mm)", "R600"],
    ],
    options: [
      "Flyer / Poster Design",
      "Welcome Board / Business Card",
      "Banner Design",
      "Album Artwork",
      "Large-format Design",
      "Something else",
    ],
  },
  {
    slug: "photography",
    title: "Photography",
    chip: "/assets/services/photography.webp",
    chipW: 1335,
    chipH: 471,
    kicker: "Studio & Outdoor",
    tagline: "Portraits and photoshoots that feel as good as they look.",
    intro:
      "Studio sessions, graduation shoots, kids and family portraits and corporate headshots, photographed with proper lighting and edited with care.",
    includes: [
      "Studio sessions with lighting",
      "Kids and graduation photoshoots",
      "Adult and couple portraits",
      "Corporate portraits and headshots",
      "Edited, high-resolution images",
    ],
    prices: [
      ["Kids Photoshoot", "R750 /hr"],
      ["Graduation Photoshoot", "R750 /hr"],
      ["Studio Session", "R1 200 /hr"],
      ["Adult Photoshoot", "R1 200 /hr"],
      ["Corporate Portraits", "R5 700 /hr"],
    ],
    options: [
      "Kids Photoshoot",
      "Graduation Photoshoot",
      "Studio Session",
      "Adult Photoshoot",
      "Corporate Portraits",
      "Something else",
    ],
  },
  {
    slug: "videography",
    title: "Videography",
    chip: "/assets/services/videography.webp",
    chipW: 1174,
    chipH: 471,
    kicker: "Film & Reels",
    tagline: "Music videos, promos and event films with a cinematic look.",
    intro:
      "We shoot and edit music videos, brand films, restaurant promos and social reels, planned around your story and delivered in the formats you need.",
    includes: [
      "Music videos",
      "Brand films and business promos",
      "Vertical reels for social media",
      "Event and celebration coverage",
      "Colour grading, sound and final export",
    ],
    prices: [["Music Video", "from R6 000"]],
    priceNote:
      "Other video projects such as promos and reels are quoted once we know the length, locations and edit style.",
    options: ["Music Video", "Business / Brand Promo", "Social Media Reels", "Event Video", "Something else"],
  },
  {
    slug: "weddings",
    title: "Weddings",
    chip: "/assets/services/weddings.webp",
    chipW: 975,
    chipH: 471,
    kicker: "Photo & Film",
    tagline: "Your day, captured beautifully from first look to last dance.",
    intro:
      "Traditional and white weddings covered with photo, video or both, with packages that include extra cameras, lighting and a drone.",
    includes: [
      "Photography only, video only or both",
      "White wedding packages with multiple cameras",
      "Drone footage and extra lighting",
      "Animated wedding invitations",
      "Highlight film and edited photo gallery",
    ],
    prices: [
      ["Wedding Invitation Motion", "R500"],
      ["Wedding Photography Only", "R3 500 /hr"],
      ["Wedding Videography Only", "R5 000 /hr"],
      ["Wedding Photo + Video (6 hrs)", "R9 000"],
      ["White Wedding Package 1 (2 cameras, 6 hrs, 1 light)", "R15 000"],
      ["White Wedding Package 2 (3 cameras, drone, 2 lights)", "R22 000"],
    ],
    options: [
      "Wedding Invitation Motion",
      "Wedding Photography Only",
      "Wedding Videography Only",
      "Wedding Photo + Video (6 hrs)",
      "White Wedding Package 1",
      "White Wedding Package 2",
      "Not sure yet",
    ],
  },
  {
    slug: "motion-graphics",
    title: "Motion Graphics",
    chip: "/assets/services/motion-graphics.webp",
    chipW: 1460,
    chipH: 471,
    kicker: "Animation",
    tagline: "Animated invitations, logos and ads that move people.",
    intro:
      "We turn flat artwork into short animations: invitations, logo reveals and promo ads that stand out on social media and on screen.",
    includes: [
      "Animated invitations and save-the-dates",
      "Logo reveals and intros",
      "Animated promo and social ads",
      "Delivered in vertical, square or widescreen",
    ],
    prices: [["Wedding Invitation Motion", "R500"]],
    priceNote: "Logo animations and promo ads are quoted per project. Tell us what you have in mind.",
    options: ["Wedding Invitation Motion", "Logo Animation", "Animated Promo / Ad", "Something else"],
  },
  {
    slug: "website-design",
    title: "Website Design",
    chip: "/assets/services/website-design.webp",
    chipW: 1461,
    chipH: 471,
    kicker: "Web",
    tagline: "A clean, fast website that makes it easy to buy from you.",
    intro:
      "We design and build mobile-friendly websites for businesses, creatives and events, with your branding, your photos and a clear way for clients to contact you.",
    includes: [
      "Mobile-friendly custom design",
      "Your branding, photos and videos",
      "Contact and booking buttons",
      "Built to load quickly",
    ],
    prices: [["Website (starting rate)", "from R1 200"]],
    priceNote: "The final price depends on the number of pages and features.",
    options: ["Business Website", "Portfolio Website", "Event / Landing Page", "Something else"],
  },
];

export const findService = (slug: string) => SERVICES.find((s) => s.slug === slug);
