"use client";

import React, { useState } from "react";
import Image, { ImageProps } from "next/image";
import { Package } from "lucide-react";
import { cn } from "@/lib/utils";

interface SafeImageProps extends Omit<ImageProps, "src" | "alt"> {
  src?: string | null;
  alt: string;
  fallbackClassName?: string;
}

function isValidImageUrl(url?: string | null): url is string {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Resilient product/avatar image wrapper.
 * Falls back cleanly if the URL is empty, malformed, or fails to load.
 */
export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className,
  fallbackClassName,
  fill,
  ...props
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const valid = isValidImageUrl(src) && failedSrc !== src;

  if (!valid) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "flex items-center justify-center bg-slate-950 text-slate-600",
          fill ? "absolute inset-0 h-full w-full" : "h-full w-full",
          fallbackClassName
        )}
      >
        <Package className="h-8 w-8 opacity-60" aria-hidden="true" />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      className={className}
      unoptimized={src.startsWith("http://")}
      onError={() => setFailedSrc(src)}
      {...props}
    />
  );
};
