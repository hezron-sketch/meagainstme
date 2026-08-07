"use client";

import * as React from "react";
import Image from "next/image";
import { upload } from "@vercel/blob/client";
import { Loader2, Upload, X } from "lucide-react";

interface PhotoUploaderProps {
  name: string;
  defaultImages?: string[];
}

/** Multi-file picker that uploads straight to Vercel Blob and keeps the result
 * synced into a hidden `name` input as comma-separated URLs, so it drops into
 * any existing FormData-based server action untouched. */
export function PhotoUploader({ name, defaultImages = [] }: PhotoUploaderProps) {
  const [images, setImages] = React.useState<string[]>(defaultImages);
  const [uploading, setUploading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;

    setUploading(true);
    setError(null);
    try {
      const uploaded = await Promise.all(
        files.map((file) =>
          upload(file.name, file, {
            access: "public",
            handleUploadUrl: "/api/listings/upload",
          }),
        ),
      );
      setImages((prev) => [...prev, ...uploaded.map((blob) => blob.url)]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  function removeImage(url: string) {
    setImages((prev) => prev.filter((image) => image !== url));
  }

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">Photos</label>
      <input type="hidden" name={name} value={images.join(",")} />

      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {images.map((url) => (
            <div key={url} className="group relative aspect-square overflow-hidden rounded-lg bg-muted">
              <Image src={url} alt="" fill sizes="150px" className="object-cover" />
              <button
                type="button"
                onClick={() => removeImage(url)}
                aria-label="Remove photo"
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-foreground opacity-0 shadow transition-opacity group-hover:opacity-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <label className="flex h-11 w-fit cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border px-4 text-sm font-medium text-muted-foreground hover:border-foreground/30 hover:text-foreground">
        {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
        {uploading ? "Uploading…" : "Add photos"}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={handleFiles}
          disabled={uploading}
        />
      </label>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
