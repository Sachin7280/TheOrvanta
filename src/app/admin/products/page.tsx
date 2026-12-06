import { createAdminClient } from "@/lib/supabase/server";
import {
  ProductsManager,
  type ProductRow,
} from "@/components/admin/products-manager";

export default async function AdminProductsPage() {
  let products: ProductRow[] = [];

  try {
    const admin = createAdminClient();
    const [productsRes, clicksRes] = await Promise.all([
      admin
        .from("products")
        .select(
          "id, type, title, slug, cover_url, short_desc, long_desc, includes, price, sale_price, is_free, external_url, button_label, preview_url, tags, is_featured, status"
        )
        .is("deleted_at", null)
        .order("created_at", { ascending: false }),
      admin.from("product_clicks").select("product_id"),
    ]);

    const clickMap = new Map<string, number>();
    for (const c of clicksRes.data ?? []) {
      clickMap.set(c.product_id, (clickMap.get(c.product_id) ?? 0) + 1);
    }

    products = ((productsRes.data as ProductRow[] | null) ?? []).map((p) => ({
      ...p,
      clicks: clickMap.get(p.id) ?? 0,
    }));
  } catch {
    products = [];
  }

  return <ProductsManager initialProducts={products} />;
}
