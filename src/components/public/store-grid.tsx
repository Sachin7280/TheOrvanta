"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import type { PublicProduct } from "@/lib/public-data";
import type { Locale } from "@/lib/i18n";

const PRODUCT_TYPES = [
  { key: "all", label: "All" },
  { key: "course", label: "Courses" },
  { key: "ebook", label: "E-books" },
  { key: "video", label: "Video Packs" },
  { key: "source_code", label: "Source Code" },
] as const;

export function StoreGrid({
  products,
  locale,
}: {
  products: PublicProduct[];
  locale: Locale;
}) {
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return products.filter((p) => {
      if (typeFilter !== "all" && p.type !== typeFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.short_desc.toLowerCase().includes(q)
      );
    });
  }, [products, typeFilter, search]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {PRODUCT_TYPES.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTypeFilter(t.key)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                typeFilter === t.key
                  ? "bg-[#C2004F] text-white"
                  : "border border-[#FFB89A] bg-[#FFF7F5] text-[#C2004F] hover:bg-[#FFB89A]/30"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute top-2.5 left-3.5 h-4 w-4 text-[#1A0B12]/40" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={locale === "hi" ? "Store search..." : "Search store..."}
            className="w-full rounded-full border border-[#FFB89A] bg-white py-2 pr-4 pl-10 text-sm outline-none focus:border-[#C2004F]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card-surface border border-[#FFB89A]/40 p-10 text-center">
          <p className="font-display text-lg font-bold text-[#1A0B12]">
            {locale === "hi"
              ? "Abhi koi product published nahi hai"
              : "No products published yet"}
          </p>
          <p className="mt-1 text-sm text-[#1A0B12]/70">
            {locale === "hi"
              ? "Admin panel (/admin/products) se products add karte hi yahan dikhenge."
              : "Add and publish products from /admin/products to display them here."}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => {
            const displayPrice = product.is_free
              ? "Free"
              : `₹${(product.sale_price ?? product.price).toLocaleString("en-IN")}`;

            return (
              <Link
                key={product.id}
                href={`/store/${product.slug}`}
                className={`group flex flex-col justify-between overflow-hidden transition-transform hover:-translate-y-0.5 ${
                  product.is_featured
                    ? "featured-gradient-border"
                    : "card-surface border border-[#FFB89A]/40"
                }`}
              >
                {product.cover_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.cover_url}
                    alt={product.title}
                    className="h-44 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-44 items-center justify-center bg-[#FFF7F5] text-xs font-semibold uppercase tracking-wider text-[#C2004F]">
                    {product.type.replace("_", " ")}
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <span className="rounded-full bg-[#FFF7F5] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#C2004F]">
                      {product.type.replace("_", " ")}
                    </span>
                    <h2 className="mt-2 font-display text-lg font-bold text-[#1A0B12] group-hover:text-[#C2004F]">
                      {product.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#1A0B12]/70">
                      {product.short_desc}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#FFB89A]/25 pt-3">
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-base font-bold text-[#C2004F]">
                        {displayPrice}
                      </span>
                      {!product.is_free &&
                        product.sale_price !== null &&
                        product.sale_price < product.price && (
                          <span className="text-xs text-[#1A0B12]/45 line-through">
                            ₹{product.price.toLocaleString("en-IN")}
                          </span>
                        )}
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#C2004F]">
                      {locale === "hi" ? "Dekhein" : "View"}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
