"use client";

import type { ImageLoaderProps } from "next/image";

// Unsplash can resize at the source. Serve pre-encoded assets and thumbnails directly.
export default function imageLoader({ src, width, quality }: ImageLoaderProps) {
  if (!src.startsWith("https://images.unsplash.com/photo-")) return src;

  const url = new URL(src);
  const params = url.searchParams;
  const maxWidth = Number(params.get("w")) || width;
  const target = Math.min(width, maxWidth);
  const height = Number(params.get("h"));
  if (height) params.set("h", String(Math.round(height * target / maxWidth)));
  params.set("w", String(target));
  params.delete("fm");
  params.set("auto", "format");
  params.set("q", String(quality ?? 75));
  return url.href;
}
