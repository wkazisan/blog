export const site = {
  name: "Ahmed Zisan",
  handle: "wkazisan",
  role: "Diploma Electrical Engineer",
  tagline: "Works with industrial automation, one circuit at a time",
  description:
    "Ahmed Zisan is a diploma electrical engineer from Bangladesh learning industrial automation — Siemens PLC, VFD, HMI and control panels. Builder of WattWise, now studying BSc in EEE. This blog is his notebook.",
  url: "https://wkazisan.pro.bd/blog",
  email: "wkazisan@gmail.com",
  location: "Mymensingh, Bangladesh",
  portfolio: "https://wkazisan.pro.bd",
  socials: [
    { label: "GitHub", url: "https://github.com/wkazisan", icon: "github" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/wkazisan", icon: "linkedin" },
    { label: "Facebook", url: "https://facebook.com/feo.y.hermoso", icon: "facebook" },
  ],
} as const;

export const nav = [
  { label: "home", href: "/blog/" },
  { label: "topics", href: "/blog/topics" },
  { label: "poetry", href: "/blog/poetry" },
  { label: "personal", href: "/blog/personal" },
  { label: "photos", href: "/blog/photos" },
  { label: "portfolio", href: "https://wkazisan.pro.bd" },
] as const;

export const spec = [
  { key: "role", value: "diploma electrical engineer" },
  { key: "based", value: "mymensingh, bangladesh" },
  { key: "learning", value: "bsc eee @ uttara university" },
  { key: "hands-on", value: "plc · vfd · hmi · motor control" },
  { key: "building", value: "wattwise, electrical calculators for bangladesh" },
] as const;

export const heroSummary =
  "I'm Ahmed Zisan, a diploma electrical engineer from Bangladesh learning industrial automation — Siemens PLC, VFD, HMI and control panels. I built WattWise, a free electrical calculator for Bangladesh, and I'm now studying for a BSc in EEE. This blog is my notebook: what I learn, what I build, and the mistakes in between.";

export const contact = {
  title: "Open Channel",
  body: "My inbox is open. A question about PLC or motor control, a correction to something I wrote, a WattWise suggestion, or a job opportunity — all welcome, and I'll reply.",
} as const;
