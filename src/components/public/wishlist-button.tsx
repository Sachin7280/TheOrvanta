"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark } from "lucide-react";

export function WishlistButton({
  productId,
  initialSaved = false,
}: {
  productId: string;
  initialSaved?: boolean;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: productId }),
      });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const json = await res.json();
      if (res.ok) {
        setSaved(Boolean(json.saved));
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition-colors ${
        saved
          ? "border-[#C2004F] bg-[#FFF7F5] text-[#C2004F]"
          : "border-[#FFB89A] bg-white text-[#1A0B12] hover:bg-[#FFF7F5]"
      }`}
    >
      <Bookmark className={`h-4 w-4 ${saved ? "fill-[#C2004F]" : ""}`} />
      <span>{saved ? "Saved" : "Save"}</span>
    </button>
  );
}
