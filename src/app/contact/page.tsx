import { Suspense } from "react";
import { Mail, MessageCircle } from "lucide-react";
import { OrvantaSparkle } from "@/components/brand/orvanta-logo";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { InquiryForm } from "@/components/public/inquiry-form";
import { getPublicServices, getRequestLocale } from "@/lib/public-data";

export const metadata = {
  title: "Contact",
  description: "Start a project or send an inquiry to the Orvanta team.",
};

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <OrvantaSparkle size={28} className="animate-pulse text-[#FF0A7B]" />
        </div>
      }
    >
      <ContactContent />
    </Suspense>
  );
}

async function ContactContent() {
  const [locale, services] = await Promise.all([
    getRequestLocale(),
    getPublicServices(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar locale={locale} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-14 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF0A7B]">
              <OrvantaSparkle size={14} />
              Contact Orvanta
            </span>
            <h1 className="font-display text-3xl font-extrabold text-[#1A0B12]">
              {locale === "hi"
                ? "Apna Project Discuss Karein"
                : "Let’s Build Something Great"}
            </h1>
            <p className="text-sm leading-relaxed text-[#1A0B12]/75">
              {locale === "hi"
                ? "Form bharein ya direct email karein — hum 24 ghante ke andar reply karte hain."
                : "Fill out the inquiry form with your goals and budget, and we will respond within 24 hours."}
            </p>

            <div className="space-y-3 pt-2 text-sm">
              <div className="flex items-center gap-3 text-[#1A0B12]">
                <Mail className="h-4 w-4 text-[#C2004F]" />
                <span>hello@orvanta.in</span>
              </div>
              <div className="flex items-center gap-3 text-[#1A0B12]">
                <MessageCircle className="h-4 w-4 text-[#C2004F]" />
                <span>WhatsApp support available via inquiry</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            <InquiryForm
              services={services.map((s) => ({ id: s.id, title: s.title }))}
              locale={locale}
            />
          </div>
        </div>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
