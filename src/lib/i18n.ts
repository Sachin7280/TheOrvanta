export type Locale = "en" | "hi";

export const LOCALE_COOKIE = "orvanta_locale";

export function normalizeLocale(value?: string | null): Locale {
  return value === "hi" ? "hi" : "en";
}

export const dictionary = {
  en: {
    nav: {
      services: "Services",
      portfolio: "Portfolio",
      store: "Store",
      team: "Team",
      contact: "Contact",
      login: "Login",
      dashboard: "Dashboard",
    },
    hero: {
      badge: "Full-Stack Agency & Digital Store",
      title: "Build faster. Automate smarter. Launch products.",
      subtitle:
        "From custom Web & App Development, AI Automation, Social Media & Video Editing to ready-to-use courses, e-books, and source code.",
      ctaPrimary: "Explore Services",
      ctaSecondary: "Browse Store",
    },
    services: {
      heading: "5 Core Services",
      subheading: "Everything your brand needs under one roof.",
      startingFrom: "Starting from",
      getQuote: "Get a Quote",
    },
    footer: {
      tagline: "Agency services & digital products built for speed and clarity.",
      rights: "All rights reserved.",
    },
  },
  hi: {
    nav: {
      services: "Services",
      portfolio: "Samples",
      store: "Store",
      team: "Team",
      contact: "Contact",
      login: "Login",
      dashboard: "Dashboard",
    },
    hero: {
      badge: "Full-Stack Agency aur Digital Store",
      title: "Tez build karein. Smart automate karein. Products launch karein.",
      subtitle:
        "Custom Web & App Development, AI Automation, Social Media & Video Editing se lekar ready-to-use courses, e-books aur source code tak — sab ek jagah.",
      ctaPrimary: "Services Dekhein",
      ctaSecondary: "Store Explore Karein",
    },
    services: {
      heading: "5 Core Services",
      subheading: "Aapke brand ki har digital zarurat ek hi platform par.",
      startingFrom: "Shuruat",
      getQuote: "Quote Lein",
    },
    footer: {
      tagline: "Tez, clean aur secure agency services aur digital products.",
      rights: "All rights reserved.",
    },
  },
} as const;
