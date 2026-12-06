import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";

/**
 * Server-side external link resolver for Digital Store products.
 * Records click analytics in `product_clicks` and redirects without exposing
 * `external_url` in public page payloads.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return NextResponse.json(
      { error: "Store redirect service is not configured." },
      { status: 503 }
    );
  }

  const admin = createAdminClient();
  const { data: product, error } = await admin
    .from("products")
    .select("id, external_url, status, deleted_at")
    .eq("slug", slug)
    .single();

  if (error || !product || product.status !== "published" || product.deleted_at) {
    return NextResponse.redirect(new URL("/store", request.url));
  }

  let userId: string | null = null;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userId = user?.id ?? null;
  } catch {
    userId = null;
  }

  await admin.from("product_clicks").insert({
    product_id: product.id,
    user_id: userId,
    referrer: request.headers.get("referer"),
  });

  return NextResponse.redirect(product.external_url, { status: 302 });
}
