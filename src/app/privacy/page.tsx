import { Suspense } from "react";
import { OrvantaSparkle } from "@/components/brand/orvanta-logo";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getRequestLocale } from "@/lib/public-data";

export const metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <OrvantaSparkle size={28} className="animate-pulse text-[#FF0A7B]" />
        </div>
      }
    >
      <PrivacyContent />
    </Suspense>
  );
}

async function PrivacyContent() {
  const locale = await getRequestLocale();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar locale={locale} />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-5 px-4 py-14 text-sm leading-relaxed text-[#1A0B12]/80 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold text-[#1A0B12]">
          Privacy Policy
        </h1>
        <p>
          Orvanta collects only the minimal personal data required to respond to
          project inquiries, manage registered user accounts, and deliver
          platform services in accordance with India&apos;s Digital Personal Data
          Protection (DPDP) Act.
        </p>
        <h2 className="font-display text-lg font-bold text-[#1A0B12]">
          Data Collection & Retention
        </h2>
        <p>
          When you submit an inquiry or create an account, we store your name,
          email, optional phone/WhatsApp number, and inquiry details securely in
          Supabase Postgres with Row-Level Security enabled.
        </p>
        <h2 className="font-display text-lg font-bold text-[#1A0B12]">
          Data Deletion
        </h2>
        <p>
          Registered users can request account deletion and data export from
          their dashboard or by contacting <strong>hello@orvanta.in</strong>.
        </p>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
