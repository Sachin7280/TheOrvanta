"use client";

import { useState } from "react";
import { Upload, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface ImageUploadProps {
  bucket: "covers" | "team" | "site";
  value: string;
  onChange: (url: string) => void;
  label?: string;
}

async function compressToWebP(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const maxWidth = 1600;
  const scale = bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable");

  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.85)
  );
  if (!blob) throw new Error("WebP conversion failed");
  if (blob.size > 2 * 1024 * 1024) {
    throw new Error("Compressed image still exceeds 2 MB limit");
  }
  return blob;
}

export function ImageUpload({
  bucket,
  value,
  onChange,
  label = "Cover Image",
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const webpBlob = await compressToWebP(file);
      const safeBase = file.name
        .replace(/\.[^.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, "-")
        .slice(0, 40);
      const path = `${Date.now()}-${safeBase || "image"}.webp`;

      const supabase = createClient();
      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(path, webpBlob, {
          contentType: "image/webp",
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from(bucket).getPublicUrl(path);
      onChange(data.publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold uppercase tracking-wide text-[#1A0B12]/70">
        {label}
      </label>

      {value ? (
        <div className="relative inline-block overflow-hidden rounded-xl border border-[#FFB89A]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt={label}
            className="h-32 w-52 object-cover"
          />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute top-2 right-2 rounded-full bg-white/90 p-1 text-[#C2004F] shadow-xs hover:bg-white"
            aria-label="Remove image"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#FFB89A] bg-[#FFF7F5] px-4 py-2 text-xs font-semibold text-[#C2004F] hover:bg-[#FFB89A]/30">
          <Upload className="h-3.5 w-3.5" />
          <span>{uploading ? "Converting & uploading..." : "Upload WebP"}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
          />
        </label>

        <input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Or paste image URL..."
          className="min-w-[220px] flex-1 rounded-xl border border-[#FFB89A] bg-white px-3 py-2 text-xs text-[#1A0B12] outline-none focus:border-[#C2004F]"
        />
      </div>

      {error && <p className="text-xs font-medium text-[#C2004F]">{error}</p>}
    </div>
  );
}
