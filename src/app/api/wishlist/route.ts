import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const wishlistBodySchema = z.object({
  product_id: z.string().uuid().optional(),
  sample_id: z.string().uuid().optional(),
});

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Please login to save items." }, { status: 401 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = wishlistBodySchema.safeParse(json);
  if (
    !parsed.success ||
    (!parsed.data.product_id && !parsed.data.sample_id)
  ) {
    return NextResponse.json({ error: "Missing product_id or sample_id" }, { status: 400 });
  }

  const column = parsed.data.product_id ? "product_id" : "sample_id";
  const targetId = parsed.data.product_id ?? parsed.data.sample_id!;

  const { data: existing } = await supabase
    .from("wishlist")
    .select("id")
    .eq("user_id", user.id)
    .eq(column, targetId)
    .maybeSingle();

  if (existing) {
    await supabase.from("wishlist").delete().eq("id", existing.id);
    return NextResponse.json({ saved: false });
  }

  const { error } = await supabase.from("wishlist").insert({
    user_id: user.id,
    [column]: targetId,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ saved: true });
}
