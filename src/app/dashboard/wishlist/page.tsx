import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { PublicProduct } from "@/lib/public-data";

export default async function DashboardWishlistPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let savedProducts: PublicProduct[] = [];

  if (user) {
    try {
      const { data: rows } = await supabase
        .from("wishlist")
        .select("product_id")
        .eq("user_id", user.id)
        .not("product_id", "is", null);

      const ids = (rows ?? [])
        .map((r) => r.product_id)
        .filter((id): id is string => Boolean(id));

      if (ids.length > 0) {
        const { data: prods } = await supabase
          .from("public_products")
          .select(
            "id, type, title, slug, cover_url, short_desc, long_desc, includes, price, sale_price, is_free, button_label, preview_url, tags, is_featured"
          )
          .in("id", ids);
        savedProducts = (prods as PublicProduct[] | null) ?? [];
      }
    } catch {
      savedProducts = [];
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#1A0B12]">
          Saved Products
        </h1>
        <p className="text-sm text-[#1A0B12]/70">
          Digital products you bookmarked from the Orvanta Store.
        </p>
      </div>

      {savedProducts.length === 0 ? (
        <div className="card-surface border border-[#FFB89A]/40 p-8 text-center">
          <p className="text-sm text-[#1A0B12]/65">
            No saved products yet.
          </p>
          <Link
            href="/store"
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2004F] hover:underline"
          >
            Explore Store
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {savedProducts.map((p) => (
            <Link
              key={p.id}
              href={`/store/${p.slug}`}
              className="card-surface flex flex-col justify-between border border-[#FFB89A]/40 p-5 hover:border-[#C2004F]"
            >
              <div>
                <span className="text-[10px] font-bold uppercase text-[#C2004F]">
                  {p.type.replace("_", " ")}
                </span>
                <h2 className="mt-1 font-display text-base font-bold text-[#1A0B12]">
                  {p.title}
                </h2>
              </div>
              <span className="mt-4 text-xs font-semibold text-[#C2004F]">
                View Product →
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
