import { cookies } from "next/headers";
import { LOCALE_COOKIE, normalizeLocale, type Locale } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";

export interface PublicService {
  id: string;
  title: string;
  slug: string;
  short_desc: string;
  long_desc: string;
  icon: string;
  cover_url: string | null;
  starting_price: number | null;
  process: Array<{ title: string; description: string }>;
  faqs: Array<{ question: string; answer: string }>;
  translations?: {
    hi?: { title?: string; short_desc?: string; long_desc?: string };
  };
}

export interface PublicSample {
  id: string;
  service_id: string | null;
  title: string;
  slug: string;
  cover_url: string | null;
  description: string;
  video_url: string | null;
  live_url: string | null;
  tags: string[];
  client_name: string | null;
  is_featured: boolean;
}

export interface PublicTeamMember {
  id: string;
  name: string;
  slug: string;
  role_title: string;
  photo_url: string | null;
  short_bio: string;
  bio: string;
  skills: string[];
  socials: Record<string, string>;
  email: string | null;
  show_email: boolean;
  is_featured: boolean;
}

export interface PublicProduct {
  id: string;
  type: "course" | "ebook" | "video" | "source_code";
  title: string;
  slug: string;
  cover_url: string | null;
  short_desc: string;
  long_desc: string;
  includes: string[];
  price: number;
  sale_price: number | null;
  is_free: boolean;
  button_label: string;
  preview_url: string | null;
  tags: string[];
  is_featured: boolean;
}

export const FALLBACK_SERVICES: PublicService[] = [
  {
    id: "00000000-0000-0000-0000-000000000001",
    title: "Web Development",
    slug: "web-development",
    short_desc:
      "High-speed Next.js websites, SaaS dashboards, and conversion-focused landing pages.",
    long_desc:
      "We design and engineer fast, SEO-ready web applications using Next.js, TypeScript, and modern cloud backends.",
    icon: "globe",
    cover_url: null,
    starting_price: 24999,
    process: [
      { title: "Discovery & Wireframe", description: "Goals, sitemap, and conversion architecture." },
      { title: "Design & Build", description: "Next.js + Tailwind UI with clean database integration." },
      { title: "Speed & Launch", description: "Lighthouse 90+ optimization, SEO, and deployment." },
    ],
    faqs: [
      { question: "How long does a website take?", answer: "Typical landing pages take 1–2 weeks; full-stack platforms take 3–5 weeks." },
    ],
    translations: {
      hi: {
        short_desc:
          "Fast Next.js websites, SaaS dashboards aur conversion-ready landing pages.",
      },
    },
  },
  {
    id: "00000000-0000-0000-0000-000000000002",
    title: "App Development",
    slug: "app-development",
    short_desc:
      "Cross-platform mobile apps for Android & iOS with clean UI and reliable backends.",
    long_desc:
      "From MVP to Play Store and App Store launch, we build responsive mobile applications tailored to your business.",
    icon: "smartphone",
    cover_url: null,
    starting_price: 39999,
    process: [],
    faqs: [],
    translations: {
      hi: {
        short_desc: "Android aur iOS ke liye fast cross-platform mobile apps.",
      },
    },
  },
  {
    id: "00000000-0000-0000-0000-000000000003",
    title: "AI Automation",
    slug: "ai-automation",
    short_desc:
      "Smart workflows with n8n, Make, and custom AI agents that save hours every week.",
    long_desc:
      "Automate lead capture, CRM updates, customer support, and internal reporting with reliable AI pipelines.",
    icon: "bot",
    cover_url: null,
    starting_price: 19999,
    process: [],
    faqs: [],
    translations: {
      hi: {
        short_desc:
          "n8n, Make aur custom AI agents se business workflows automate karein.",
      },
    },
  },
  {
    id: "00000000-0000-0000-0000-000000000004",
    title: "Social Media Management",
    slug: "social-media-management",
    short_desc:
      "Content strategy, reels, and growth campaigns built to turn followers into leads.",
    long_desc:
      "Consistent brand storytelling, calendar planning, and analytics-driven growth across Instagram, LinkedIn, and YouTube.",
    icon: "megaphone",
    cover_url: null,
    starting_price: 14999,
    process: [],
    faqs: [],
    translations: {
      hi: {
        short_desc:
          "Content strategy, reels aur growth campaigns jo leads laayein.",
      },
    },
  },
  {
    id: "00000000-0000-0000-0000-000000000005",
    title: "Video Editing",
    slug: "video-editing",
    short_desc:
      "High-retention YouTube videos, reels, and product demos with crisp motion graphics.",
    long_desc:
      "Scroll-stopping hooks, clean pacing, sound design, and color grading for creators and brands.",
    icon: "film",
    cover_url: null,
    starting_price: 7999,
    process: [],
    faqs: [],
    translations: {
      hi: {
        short_desc:
          "High-retention YouTube videos, reels aur motion graphics editing.",
      },
    },
  },
];

export async function getRequestLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  return normalizeLocale(cookieStore.get(LOCALE_COOKIE)?.value);
}

export async function getPublicServices(): Promise<PublicService[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("services")
      .select(
        "id, title, slug, short_desc, long_desc, icon, cover_url, starting_price, process, faqs, translations"
      )
      .eq("is_active", true)
      .is("deleted_at", null)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return FALLBACK_SERVICES;
    }
    return data as PublicService[];
  } catch {
    return FALLBACK_SERVICES;
  }
}

export async function getPublicSamples(): Promise<PublicSample[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("samples")
      .select(
        "id, service_id, title, slug, cover_url, description, video_url, live_url, tags, client_name, is_featured"
      )
      .eq("status", "published")
      .order("sort_order", { ascending: true });

    return (data as PublicSample[] | null) ?? [];
  } catch {
    return [];
  }
}

export async function getPublicTeam(): Promise<PublicTeamMember[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("team_members")
      .select(
        "id, name, slug, role_title, photo_url, short_bio, bio, skills, socials, email, show_email, is_featured"
      )
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    return (data as PublicTeamMember[] | null) ?? [];
  } catch {
    return [];
  }
}

/**
 * Reads strictly from `public_products` view so `external_url` is NEVER exposed.
 */
export async function getPublicProducts(): Promise<PublicProduct[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("public_products")
      .select(
        "id, type, title, slug, cover_url, short_desc, long_desc, includes, price, sale_price, is_free, button_label, preview_url, tags, is_featured"
      )
      .order("is_featured", { ascending: false });

    return (data as PublicProduct[] | null) ?? [];
  } catch {
    return [];
  }
}
