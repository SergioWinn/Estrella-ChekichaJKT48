"use client";
import type { ImgHTMLAttributes, SyntheticEvent } from "react";
import { responsiveImageSources } from "@/lib/image-url.ts";

type ArchiveImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet"> & {
  src: string;
  /** Rendered width hint for the srcset; `auto` lets lazy images use their laid-out size. */
  sizes: string;
};

/**
 * A stored portrait or artwork served at the size it is shown. If the resized version fails
 * (for example the transformation quota is exhausted), it falls back to the original file.
 */
export function ArchiveImage({ src, sizes, alt = "", onError, ...rest }: ArchiveImageProps) {
  const resized = responsiveImageSources(src);

  function fallBack(event: SyntheticEvent<HTMLImageElement>) {
    const image = event.currentTarget;
    if (resized && !image.dataset.fallback) {
      image.dataset.fallback = "true";
      image.removeAttribute("srcset");
      image.removeAttribute("sizes");
      image.src = src;
    }
    onError?.(event);
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...rest}
      alt={alt}
      src={resized?.src ?? src}
      srcSet={resized?.srcSet}
      sizes={resized ? sizes : undefined}
      onError={fallBack}
    />
  );
}
