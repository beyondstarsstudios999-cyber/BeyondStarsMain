// Social media links. Leave a url empty ("") to hide that icon until you have the link.
export type Social = { id: "facebook" | "instagram" | "twitter"; label: string; url: string };

export const SOCIALS: Social[] = [
  { id: "facebook", label: "Facebook", url: "https://www.facebook.com/share/1D15SnSxf7/" },
  { id: "instagram", label: "Instagram", url: "" }, // e.g. "https://www.instagram.com/yourhandle"
  { id: "twitter", label: "X (Twitter)", url: "" }, // e.g. "https://x.com/yourhandle"
];
