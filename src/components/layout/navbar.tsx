"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { OrvantaLogo } from "@/components/brand/orvanta-logo";
import { dictionary, LOCALE_COOKIE, type Locale } from "@/lib/i18n";

export function Navbar({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const t = dictionary[locale].nav;

  const toggleLocale = () => {
    const next: Locale = locale === "en" ? "hi" : "en";
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    router.refresh();
  };

  const links = [
    { href: "/services", label: t.services },
    { href: "/portfolio", label: t.portfolio },
    { href: "/store", label: t.store },
    { href: "/team", label: t.team },
    { href: "/contact", label: t.contact },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#FFB89A]/30 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" aria-label="Orvanta Home">
          <OrvantaLogo size={32} />
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#1A0B12]/80 transition-colors hover:text-[#C2004F]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={toggleLocale}
            className="rounded-full border border-[#FFB89A] bg-[#FFF7F5] px-3 py-1.5 text-xs font-semibold text-[#C2004F] transition-colors hover:bg-[#FFB89A]/30"
          >
            {locale === "en" ? "EN / हिं" : "हिं / EN"}
          </button>
          <Link
            href="/login"
            className="rounded-full bg-[#C2004F] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#8A0030]"
          >
            {t.login}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-[#1A0B12] md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[#FFB89A]/30 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="text-sm font-medium text-[#1A0B12] hover:text-[#C2004F]"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={toggleLocale}
                className="rounded-full border border-[#FFB89A] bg-[#FFF7F5] px-3 py-1.5 text-xs font-semibold text-[#C2004F]"
              >
                {locale === "en" ? "Switch to Hinglish" : "Switch to English"}
              </button>
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="rounded-full bg-[#C2004F] px-4 py-1.5 text-sm font-semibold text-white"
              >
                {t.login}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
