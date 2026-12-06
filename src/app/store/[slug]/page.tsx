import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, CheckCircle2, ExternalLink } from "lucide-react";
import { OrvantaSparkle } from "@/components/brand/orvanta-logo";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { WishlistButton } from "@/components/public/wishlist-button";
import { getPublicProducts, getRequestLocale } from "@/lib/public-data";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <OrvantaSparkle size={28} className="animate-pulse text-[#FF0A7B]" />
        </div>
      }
    >
      <ProductDetailContent params={params} />
    </Suspense>
  );
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, locale, products] = await Promise.all([
    params,
    getRequestLocale(),
    getPublicProducts(),
  ]);

  const product = products.find((p) => p.slug === slug);
  if (!product) {
    notFound();
  }

  const displayPrice = product.is_free
    ? "Free"
    : `₹${(product.sale_price ?? product.price).toLocaleString("en-IN")}`;

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar locale={locale} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-14 sm:px-6">
        <Link
          href="/store"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2004F] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Store
        </Link>

        <div className="mt-6 grid gap-10 md:grid-cols-5">
          <div className="md:col-span-2">
            {product.cover_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.cover_url}
                alt={product.title}
                className="w-full rounded-2xl border border-[#FFB89A]/50 object-cover"
              />
            ) : (
              <div className="flex aspect-4/3 items-center justify-center rounded-2xl border border-[#FFB89A]/50 bg-[#FFF7F5] font-display text-sm font-bold uppercase text-[#C2004F]">
                {product.type.replace("_", " ")}
              </div>
            )}
          </div>

          <div className="space-y-6 md:col-span-3">
            <div>
              <span className="rounded-full bg-[#FFF7F5] px-3 py-1 text-xs font-bold uppercase text-[#C2004F]">
                {product.type.replace("_", " ")}
              </span>
              <h1 className="mt-3 font-display text-3xl font-extrabold text-[#1A0B12]">
                {product.title}
              </h1>
              <p className="mt-3 text-base leading-relaxed text-[#1A0B12]/75">
                {product.long_desc || product.short_desc}
              </p>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="font-display text-3xl font-extrabold text-[#C2004F]">
                {displayPrice}
              </span>
              {!product.is_free &&
                product.sale_price !== null &&
                product.sale_price < product.price && (
                  <span className="text-base text-[#1A0B12]/45 line-through">
                    ₹{product.price.toLocaleString("en-IN")}
                  </span>
                )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`/go/${product.slug}`}
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#C2004F] px-7 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#8A0030]"
              >
                <span>{product.button_label || "Get access"}</span>
                <ExternalLink className="h-4 w-4" />
              </a>

              <WishlistButton productId={product.id} />
            </div>

            {product.includes && product.includes.length > 0 && (
              <div className="card-surface border border-[#FFB89A]/40 p-5">
                <h2 className="font-display text-sm font-bold uppercase tracking-wide text-[#1A0B12]">
                  What&apos;s Included
                </h2>
                <ul className="mt-3 space-y-2">
                  {product.includes.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-sm text-[#1A0B12]/80"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C2004F]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
