// Site settings live in settings.json — editable from the CMS Site Settings
// section (commits to the repo, site rebuilds). Everything here is derived
// from that file at build time; do not hardcode values in components.
import settings from "./settings.json";

export { settings };

export const site = {
  name: settings.hero.name || settings.siteName,
  siteTitle: settings.siteTitle,
  handle: settings.handle,
  role: settings.role,
  tagline: settings.hero.headline,
  description: settings.description,
  url: "https://wkazisan.pro.bd/blog",
  email: settings.email,
  location: settings.location,
  portfolio: settings.hero.seeWorkUrl,
  socials: settings.footer.socials,
};

export const nav = settings.nav.filter((n) => n.visible !== false);
export const spec = settings.hero.spec;
export const heroSummary = settings.hero.paragraph;
export const contact = {
  title: settings.contact.heading,
  body: settings.contact.paragraph,
  location: settings.contact.location,
  buttonLabel: settings.contact.buttonLabel,
};
