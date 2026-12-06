import { Suspense } from "react";
import { OrvantaSparkle } from "@/components/brand/orvanta-logo";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getRequestLocale } from "@/lib/public-data";

export const metadata = {
  title: "Refund Policy",
};

export default function RefundPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <OrvantaSparkle size={28} className="animate-pulse text-[#FF0A7B]" />
        </div>
      }
    >
      <RefundContent />
    </Suspense>
  );
}

async function RefundContent() {
  const locale = await getRequestLocale();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar locale={locale} />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-5 px-4 py-14 text-sm leading-relaxed text-[#1A0B12]/80 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold text-[#1A0B12]">
          Refund Policy
        </h1>
        <p>
          Because digital products (courses, e-books, video packs, and source
          code) provide immediate access upon purchase, all digital product
          sales are final once access is delivered.
        </p>
        <h2 className="font-display text-lg font-bold text-[#1A0B12]">
          Duplicate Charges & Access Issues
        </h2>
        <p>
          If you experience a duplicate payment or broken access link, contact{" "}
          <strong>hello@orvanta.in</strong> within 7 days with your transaction
          details and we will resolve or refund promptly.
        </p>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
