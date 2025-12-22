// Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
// SPDX-License-Identifier: MIT

import { memo, useCallback, useEffect, useState } from "react";

import { cn } from "~/lib/utils";

import { Tooltip } from "./tooltip";

function Image({
  className,
  imageClassName,
  imageTransition,
  src,
  alt,
  fallback = null,
  decoding = "async",
  fetchPriority = "auto",
}: {
  className?: string;
  imageClassName?: string;
  imageTransition?: boolean;
  src: string;
  alt: string;
  fallback?: React.ReactNode;
  decoding?: "sync" | "async" | "auto";
  fetchPriority?: "high" | "low" | "auto";
}) {
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    setIsError(false);
    setIsLoading(true);
  }, [src]);

  const handleLoad = useCallback(() => {
    setIsError(false);
    setIsLoading(false);
  }, []);
  
  const handleError = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      e.currentTarget.style.display = "none";
      // Only log in development to reduce console noise
      if (process.env.NODE_ENV === "development") {
        console.warn(`Markdown: Image "${e.currentTarget.src}" failed to load`);
      }
      setIsError(true);
      setIsLoading(false);
    },
    [],
  );
  
  return (
    <span className={cn("block w-fit overflow-hidden relative", className)}>
      {isError || !src ? (
        fallback
      ) : (
        <>
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted/50">
              <div className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          )}
          <Tooltip title={alt ?? "Click to view full size"}>
            <img
              className={cn(
                "max-w-full h-auto object-contain",
                imageTransition && "transition-all duration-200 ease-out",
                isLoading && "opacity-0",
                imageClassName,
              )}
              src={src}
              alt={alt}
              onLoad={handleLoad}
              onError={handleError}
              loading="lazy"
              decoding={decoding}
              fetchPriority={fetchPriority}
              // Optimize image loading
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </Tooltip>
        </>
      )}
    </span>
  );
}

export default memo(Image);
