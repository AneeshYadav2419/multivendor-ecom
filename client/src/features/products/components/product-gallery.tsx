"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, ZoomIn, X } from "lucide-react";
import { SafeImage } from "@/components/ui/safe-image";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export const ProductGallery: React.FC<ProductGalleryProps> = ({
  images,
  productName,
}) => {
  const galleryImages = images.length > 0 ? images : [""];
  const [activeIndex, setActiveIndex] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  const safeIndex = activeIndex < galleryImages.length ? activeIndex : 0;
  const activeImage = galleryImages[safeIndex];
  const hasMultiple = galleryImages.length > 1;

  const goPrev = () => {
    setActiveIndex((prev) => (prev === 0 ? galleryImages.length - 1 : prev - 1));
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev === galleryImages.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    if (!isZoomOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsZoomOpen(false);
      if (e.key === "ArrowLeft" && hasMultiple) {
        setActiveIndex((prev) =>
          prev === 0 ? galleryImages.length - 1 : prev - 1
        );
      }
      if (e.key === "ArrowRight" && hasMultiple) {
        setActiveIndex((prev) =>
          prev === galleryImages.length - 1 ? 0 : prev + 1
        );
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isZoomOpen, hasMultiple, galleryImages.length]);

  return (
    <>
      <div className="space-y-4">
        <div className="group relative aspect-[4/5] overflow-hidden rounded-3xl border border-white/10 bg-slate-900/50 sm:aspect-square">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeImage}-${safeIndex}`}
              initial={{ opacity: 0, scale: 1.01 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0"
            >
              <SafeImage
                src={activeImage}
                alt={`${productName} — view ${safeIndex + 1}`}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </motion.div>
          </AnimatePresence>

          {activeImage && (
            <button
              type="button"
              onClick={() => setIsZoomOpen(true)}
              aria-label="Zoom product image"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-slate-950/75 text-white backdrop-blur-md transition-all hover:scale-105 hover:bg-slate-900"
            >
              <ZoomIn className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-slate-950/75 text-white opacity-90 backdrop-blur-md transition-all hover:bg-slate-900 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next image"
                className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-slate-950/75 text-white opacity-90 backdrop-blur-md transition-all hover:bg-slate-900 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        {hasMultiple && (
          <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none">
            {galleryImages.map((src, index) => (
              <button
                key={`${src}-${index}`}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Select image ${index + 1}`}
                aria-current={safeIndex === index ? "true" : undefined}
                className={cn(
                  "relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-slate-950 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500",
                  safeIndex === index
                    ? "border-indigo-500 ring-2 ring-indigo-500/30"
                    : "border-slate-800 opacity-70 hover:opacity-100"
                )}
              >
                <SafeImage
                  src={src}
                  alt={`${productName} thumbnail ${index + 1}`}
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {isZoomOpen && activeImage && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${productName} zoomed view`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
            onClick={() => setIsZoomOpen(false)}
          >
            <button
              type="button"
              aria-label="Close zoom view"
              onClick={() => setIsZoomOpen(false)}
              className="absolute right-5 top-5 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-slate-900 text-white hover:bg-slate-800"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div
              className="relative h-[80vh] w-full max-w-4xl"
              onClick={(e) => e.stopPropagation()}
            >
              <SafeImage
                src={activeImage}
                alt={productName}
                fill
                className="object-contain"
                sizes="90vw"
              />
              {hasMultiple && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-slate-900/80 text-white hover:bg-slate-800"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-slate-900/80 text-white hover:bg-slate-800"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
