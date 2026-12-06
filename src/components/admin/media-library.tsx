"use client";

import { useState } from "react";
import { Copy, Trash2 } from "lucide-react";
import { ImageUpload } from "@/components/admin/image-upload";
import { createClient } from "@/lib/supabase/client";

export interface MediaFile {
  bucket: "covers" | "team" | "site";
  name: string;
  url: string;
}

export function MediaLibrary({
  initialFiles,
}: {
  initialFiles: MediaFile[];
}) {
  const [files, setFiles] = useState<MediaFile[]>(initialFiles);
  const [bucket, setBucket] = useState<"covers" | "team" | "site">("covers");
  const [uploadedUrl, setUploadedUrl] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  function handleUploaded(url: string) {
    setUploadedUrl("");
    if (!url) return;
    const name = url.split("/").pop() ?? "image.webp";
    setFiles((prev) => [{ bucket, name, url }, ...prev]);
  }

  async function handleCopy(url: string) {
    await navigator.clipboard.writeText(url);
    setCopied(url);
    setTimeout(() => setCopied(null), 2000);
  }

  async function handleDelete(file: MediaFile) {
    if (!window.confirm(`Delete ${file.name} from ${file.bucket}?`)) return;
    const supabase = createClient();
    const { error } = await supabase.storage
      .from(file.bucket)
      .remove([file.name]);
    if (!error) {
      setFiles((prev) =>
        prev.filter(
          (item) => !(item.bucket === file.bucket && item.name === file.name)
        )
      );
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#1A0B12]">
          Media Library
        </h1>
        <p className="text-sm text-[#1A0B12]/70">
          Upload WebP-compressed images to Supabase Storage buckets (2 MB max).
        </p>
      </div>

      <div className="card-surface space-y-4 border border-[#FFB89A]/40 p-6">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold uppercase text-[#1A0B12]/70">
            Target Bucket:
          </span>
          {(["covers", "team", "site"] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBucket(b)}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
                bucket === b
                  ? "bg-[#C2004F] text-white"
                  : "border border-[#FFB89A] bg-[#FFF7F5] text-[#C2004F]"
              }`}
            >
              {b}
            </button>
          ))}
        </div>

        <ImageUpload
          bucket={bucket}
          label={`Upload to ${bucket}`}
          value={uploadedUrl}
          onChange={handleUploaded}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {files.map((file) => (
          <div
            key={`${file.bucket}-${file.name}`}
            className="card-surface overflow-hidden border border-[#FFB89A]/40"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={file.url}
              alt={file.name}
              className="h-36 w-full object-cover"
            />
            <div className="space-y-2 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-medium text-[#1A0B12]">
                  {file.name}
                </span>
                <span className="rounded-full bg-[#FFF7F5] px-2 py-0.5 text-[10px] font-bold text-[#C2004F]">
                  {file.bucket}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleCopy(file.url)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#C2004F] hover:underline"
                >
                  <Copy className="h-3 w-3" />
                  {copied === file.url ? "Copied!" : "Copy URL"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(file)}
                  className="rounded-lg p-1 text-red-600 hover:bg-red-50"
                  aria-label="Delete image"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {files.length === 0 && (
          <p className="text-sm text-[#1A0B12]/55">
            No uploaded files found yet.
          </p>
        )}
      </div>
    </div>
  );
}
