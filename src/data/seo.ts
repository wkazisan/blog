// Single switch for preview vs final launch.
// Preview: noindex + robots Disallow. At final launch set false,
// remove base in astro.config.mjs, update site URL + robots.txt.
export const PREVIEW_NOINDEX = true;

export const PERSON_ID = "https://wkazisan.pro.bd/#person";

export const person = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: "Waiz Kuruni Ahmed Zisan",
  alternateName: [
    "Ahmed Zisan",
    "Engineer Zisan",
    "ইঞ্জিনিয়ার জিসান",
    "আহম্মেদ জিসান",
    "ওয়াইজ কুরুনি আহম্মেদ জিসান",
    "wkazisan",
  ],
  url: "https://wkazisan.pro.bd",
  image: "https://github.com/wkazisan.png?size=720",
  email: "mailto:wkazisan@gmail.com",
  jobTitle: "Diploma Electrical Engineer",
  alumniOf: [
    { "@type": "EducationalOrganization", name: "Mymensingh Polytechnic Institute" },
    { "@type": "EducationalOrganization", name: "Uttara University" },
  ],
  knowsAbout: ["PLC", "VFD", "HMI", "motor control", "industrial automation", "control panel design", "Solar PV"],
  sameAs: [
    "https://wkazisan.pro.bd",
    "https://wattwise.asf.sale",
    "https://github.com/wkazisan",
    "https://www.linkedin.com/in/wkazisan",
    "https://facebook.com/feo.y.hermoso",
  ],
};

export const websiteSchema = {
  "@context": "https://schema.org",
  "@graph": [
    person,
    {
      "@type": "WebSite",
      "@id": "https://wkazisan.pro.bd/blog/#website",
      url: "https://wkazisan.pro.bd/blog/",
      name: "Ahmed Zisan — Blog",
      inLanguage: ["en", "bn"],
      author: { "@id": PERSON_ID },
      publisher: { "@id": PERSON_ID },
    },
    {
      "@type": "Blog",
      "@id": "https://wkazisan.pro.bd/blog/#blog",
      url: "https://wkazisan.pro.bd/blog/",
      name: "Ahmed Zisan — Blog",
      description:
        "Notebook of Waiz Kuruni Ahmed Zisan (Ahmed Zisan): industrial automation, PLC, VFD, HMI, WattWise, poetry and personal notes.",
      inLanguage: ["en", "bn"],
      author: { "@id": PERSON_ID },
    },
  ],
};
