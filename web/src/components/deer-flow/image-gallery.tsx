// Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
// SPDX-License-Identifier: MIT

import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2 } from "lucide-react";
import { cn } from "~/lib/utils";
import Image from "./image";

interface ImageItem {
  image_url: string;
  image_description: string;
}

interface ImageGalleryProps {
  images: ImageItem[];
  maxVisible?: number;
  className?: string;
  onImageClick?: (url: string) => void;
  showInLoader?: boolean;
}

// Image preloading cache
const imageCache = new Map<string, { loaded: boolean; error: boolean }>();

// Preload images with optimization
const preloadImage = (src: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    // Check cache first
    const cached = imageCache.get(src);
    if (cached?.loaded) {
      resolve();
      return;
    }
    if (cached?.error) {
      reject(new Error("Image failed to load"));
      return;
    }

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    
    img.onload = () => {
      imageCache.set(src, { loaded: true, error: false });
      resolve();
    };
    
    img.onerror = () => {
      imageCache.set(src, { loaded: false, error: true });
      reject(new Error("Image failed to load"));
    };
    
    // Start loading
    img.src = src;
  });
};

// Batch preload images with concurrency limit
const preloadImagesBatch = async (
  images: ImageItem[],
  maxConcurrent = 3
): Promise<void> => {
  const queue = [...images];
  const inProgress = new Set<Promise<void>>();

  while (queue.length > 0 || inProgress.size > 0) {
    // Start new loads up to concurrency limit
    while (inProgress.size < maxConcurrent && queue.length > 0) {
      const item = queue.shift()!;
      const promise = preloadImage(item.image_url)
        .catch(() => {
          // Silently handle errors - we'll show fallback in UI
        })
        .finally(() => {
          inProgress.delete(promise);
        });
      inProgress.add(promise);
    }

    // Wait for at least one to complete
    if (inProgress.size > 0) {
      await Promise.race(Array.from(inProgress));
    }
  }
};

export const ImageGallery = memo(function ImageGallery({
  images,
  maxVisible = 10,
  className,
  onImageClick,
  showInLoader = false,
}: ImageGalleryProps) {
  const [preloadedCount, setPreloadedCount] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Limit visible images for performance
  const visibleImages = useMemo(
    () => images.slice(0, expanded ? images.length : maxVisible),
    [images, maxVisible, expanded]
  );

  // Preload images in background
  useEffect(() => {
    if (images.length === 0) return;

    let isMounted = true;
    let loaded = 0;

    // Preload first batch immediately, rest in background
    const firstBatch = images.slice(0, maxVisible);
    const restBatch = images.slice(maxVisible);

    const preloadFirst = async () => {
      await preloadImagesBatch(firstBatch, 3);
      if (isMounted) {
        loaded += firstBatch.length;
        setPreloadedCount(loaded);
      }
    };

    const preloadRest = async () => {
      if (restBatch.length > 0) {
        await preloadImagesBatch(restBatch, 2); // Lower concurrency for background
        if (isMounted) {
          setPreloadedCount(images.length);
        }
      }
    };

    void preloadFirst();
    // Preload rest after a delay to not block initial render
    const restTimer = setTimeout(() => {
      void preloadRest();
    }, 1000);

    return () => {
      isMounted = false;
      clearTimeout(restTimer);
    };
  }, [images, maxVisible]);

  const handleImageClick = useCallback(
    (url: string) => {
      setSelectedImage(url);
      onImageClick?.(url);
    },
    [onImageClick]
  );

  if (images.length === 0) return null;

  // Compact loader version
  if (showInLoader) {
    return (
      <div className={cn("mt-4", className)}>
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs text-muted-foreground">
            Found {images.length} image{images.length !== 1 ? "s" : ""}
            {preloadedCount < images.length && (
              <span className="ml-1">
                (loading {preloadedCount}/{images.length})
              </span>
            )}
          </span>
        </div>
        <div className="grid grid-cols-4 gap-2 max-h-32 overflow-hidden">
          {visibleImages.slice(0, 8).map((item, i) => (
            <motion.div
              key={item.image_url}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05, duration: 0.2 }}
              className="relative aspect-square rounded-md overflow-hidden bg-muted"
            >
              <Image
                src={item.image_url}
                alt={item.image_description}
                className="w-full h-full"
                imageClassName="object-cover"
                fallback={
                  <div className="w-full h-full flex items-center justify-center">
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  </div>
                }
              />
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  // Full gallery version
  return (
    <>
      <div className={cn("mt-4", className)}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-foreground">
            Research Images ({images.length})
          </span>
          {images.length > maxVisible && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              {expanded ? "Show Less" : `Show All (${images.length})`}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          <AnimatePresence mode="popLayout">
            {visibleImages.map((item, i) => {
              const shouldAnimate = i < 12; // Only animate first 12 for performance
              return (
                <motion.div
                  key={item.image_url}
                  initial={shouldAnimate ? { opacity: 0, y: 10 } : { opacity: 1, y: 0 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{
                    duration: 0.2,
                    delay: shouldAnimate ? Math.min(i * 0.03, 0.3) : 0,
                    ease: "easeOut",
                  }}
                  className="group relative aspect-square rounded-lg overflow-hidden bg-muted cursor-pointer"
                  onClick={() => handleImageClick(item.image_url)}
                >
                  <Image
                    src={item.image_url}
                    alt={item.image_description}
                    className="w-full h-full"
                    imageClassName="object-cover transition-transform duration-300 group-hover:scale-110"
                    fallback={
                      <div className="w-full h-full flex items-center justify-center">
                        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                      </div>
                    }
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Full screen image viewer */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="relative max-w-7xl max-h-full"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
              <img
                src={selectedImage}
                alt="Full size"
                className="max-w-full max-h-[90vh] object-contain rounded-lg"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
});

