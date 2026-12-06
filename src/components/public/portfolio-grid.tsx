"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import type { PublicSample, PublicService } from "@/lib/public-data";
import type { Locale } from "@/lib/i18n";

export function PortfolioGrid({
  samples,
  services,
  locale,
}: {
  samples: PublicSample[];
  services: PublicService[];
  locale: Locale;
}) {
  const [selectedService, setSelectedService] = useState<string>("all");
  const serviceMap = useMemo(
    () => new Map(services.map((s) => [s.id, s.title])),
    [services]
  );

  const filtered = useMemo(() => {
    if (selectedService === "all") return samples;
    return samples.filter((s) => s.service_id === selectedService);
  }, [samples, selectedService]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedService("all")}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
            selectedService === "all"
              ? "bg-[#C2004F] text-white"
              : "border border-[#FFB89A] bg-[#FFF7F5] text-[#C2004F] hover:bg-[#FFB89A]/30"
          }`}
        >
          {locale === "hi" ? "Sabhi" : "All"}
        </button>
        {services.map((service) => (
          <button
            key={service.id}
            type="button"
            onClick={() => setSelectedService(service.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              selectedService === service.id
                ? "bg-[#C2004F] text-white"
                : "border border-[#FFB89A] bg-[#FFF7F5] text-[#C2004F] hover:bg-[#FFB89A]/30"
            }`}
          >
            {service.title}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card-surface border border-[#FFB89A]/40 p-10 text-center">
          <p className="font-display text-lg font-bold text-[#1A0B12]">
            {locale === "hi"
              ? "Abhi koi published sample nahi hai"
              : "No published samples yet"}
          </p>
          <p className="mt-1 text-sm text-[#1A0B12]/70">
            {locale === "hi"
              ? "Admin panel se naya sample publish karte hi yahan dikhega."
              : "Publish samples from the Admin Panel to showcase them here."}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((sample) => (
            <Link
              key={sample.id}
              href={`/portfolio/${sample.slug}`}
              className={`group flex flex-col justify-between overflow-hidden transition-transform hover:-translate-y-0.5 ${
                sample.is_featured
                  ? "featured-gradient-border"
                  : "card-surface border border-[#FFB89A]/40"
              }`}
            >
              {sample.cover_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={sample.cover_url}
                  alt={sample.title}
                  className="h-44 w-full object-cover"
                />
              ) : (
                <div className="flex h-44 items-center justify-center bg-[#FFF7F5] text-xs font-semibold text-[#C2004F]">
                  Orvanta Showcase
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF0A7B]">
                    {sample.service_id
                      ? serviceMap.get(sample.service_id) ?? "Project"
                      : "Project"}
                  </span>
                  <h2 className="mt-1 font-display text-lg font-bold text-[#1A0B12] group-hover:text-[#C2004F]">
                    {sample.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#1A0B12]/70">
                    {sample.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#FFB89A]/25 pt-3 text-xs font-semibold text-[#C2004F]">
                  <span>{locale === "hi" ? "Case Study Dekhein" : "View Sample"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
