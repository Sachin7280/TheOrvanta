import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { OrvantaSparkle } from "@/components/brand/orvanta-logo";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getRequestLocale } from "@/lib/public-data";

export const metadata = {
  title: "About",
  description: "The story, mission, and values behind Orvanta.",
};

export default function AboutPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <OrvantaSparkle size={28} className="animate-pulse text-[#FF0A7B]" />
        </div>
      }
    >
      <AboutContent />
    </Suspense>
  );
}

async function AboutContent() {
  const locale = await getRequestLocale();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar locale={locale} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-14 sm:px-6">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF0A7B]">
          <OrvantaSparkle size={14} />
          About Orvanta
        </span>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-[#1A0B12] sm:text-5xl">
          {locale === "hi"
            ? "Ek platform jahan agency services aur digital products ek saath milte hain"
            : "One home for full-stack agency execution and digital products"}
        </h1>

        <p className="mt-6 text-base leading-relaxed text-[#1A0B12]/80">
          {locale === "hi"
            ? "Orvanta ko isliye banaya gaya taaki clients ek hi jagah apni zarurat ke hisaab se Web/App development, AI automation, social media aur video editing services le sakein — aur learners curated courses, e-books aur production-ready source code access kar sakein."
            : "Orvanta brings together five specialized agency capabilities—Web Development, App Development, AI Automation, Social Media Management, and Video Editing—alongside a curated digital store of courses, e-books, and source code."}
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {[
            {
              title: "Speed & Clarity",
              desc: "Fast Next.js architecture, clean UI, and transparent starting prices.",
            },
            {
              title: "Security First",
              desc: "Row-Level Security, server-side link protection, and zero bloat.",
            },
            {
              title: "Built to Scale",
              desc: "Practical workflows and reusable digital assets for creators & founders.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="card-surface border border-[#FFB89A]/40 p-6"
            >
              <h2 className="font-display text-lg font-bold text-[#C2004F]">
                {item.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#1A0B12]/75">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-[#C2004F] px-6 py-3 text-sm font-semibold text-white hover:bg-[#8A0030]"
          >
            {locale === "hi" ? "Humse Baat Karein" : "Work With Us"}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
