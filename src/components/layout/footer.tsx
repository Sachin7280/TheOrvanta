import Link from "next/link";
import { OrvantaLogo } from "@/components/brand/orvanta-logo";
import { dictionary, type Locale } from "@/lib/i18n";

export function Footer({ locale }: { locale: Locale }) {
  const t = dictionary[locale].footer;

  return (
    <footer className="mt-auto bg-[#8A0030] text-[#FFF7F5]">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-3">
          <div className="inline-flex rounded-xl bg-white px-3 py-1.5">
            <OrvantaLogo size={26} />
          </div>
          <p className="max-w-sm text-sm text-[#FFB89A]">{t.tagline}</p>
        </div>

        <div className="flex flex-wrap gap-6 text-sm">
          <Link href="/services" className="hover:text-[#FFB89A]">
            Services
          </Link>
          <Link href="/store" className="hover:text-[#FFB89A]">
            Store
          </Link>
          <Link href="/team" className="hover:text-[#FFB89A]">
            Team
          </Link>
          <Link href="/privacy" className="hover:text-[#FFB89A]">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-[#FFB89A]">
            Terms
          </Link>
          <Link href="/refund" className="hover:text-[#FFB89A]">
            Refund Policy
          </Link>
        </div>
      </div>
      <div className="border-t border-white/15 px-4 py-4 text-center text-xs text-[#FFB89A]/90">
        © {new Date().getFullYear()} Orvanta. {t.rights}
      </div>
    </footer>
  );
}
