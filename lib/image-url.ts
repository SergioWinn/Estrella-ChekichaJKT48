/**
 * Right-sized archive images. Member portraits and event artwork are stored at 720px in
 * Supabase Storage but shown at 48–200px, so public storage URLs are rewritten to Supabase's
 * image-transformation endpoint (WebP when the browser accepts it) and offered as a srcset.
 * Any other URL (local files, blob previews, other hosts) is returned untouched.
 */

const OBJECT_PATH = "/storage/v1/object/public/";
const RENDER_PATH = "/storage/v1/render/image/public/";
export const IMAGE_WIDTHS = [96, 192, 360, 540] as const;
const QUALITY = 75;

export function resizedImageUrl(url: string, width: number): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (!parsed.pathname.includes(OBJECT_PATH)) return null;
  parsed.pathname = parsed.pathname.replace(OBJECT_PATH, RENDER_PATH);
  // Width alone keeps the original height (a 96×720 strip); a square box with `contain`
  // scales the whole image to fit and keeps its aspect ratio.
  parsed.searchParams.set("width", String(width));
  parsed.searchParams.set("height", String(width));
  parsed.searchParams.set("resize", "contain");
  parsed.searchParams.set("quality", String(QUALITY));
  return parsed.toString();
}

/** `src`/`srcSet` for an archive image, or null when the URL cannot be resized. */
export function responsiveImageSources(url: string, widths: readonly number[] = IMAGE_WIDTHS): { src: string; srcSet: string } | null {
  const candidates = widths.map((width) => [width, resizedImageUrl(url, width)] as const);
  if (candidates.some(([, candidate]) => candidate === null)) return null;
  const middle = candidates[Math.min(2, candidates.length - 1)][1] as string;
  return { src: middle, srcSet: candidates.map(([width, candidate]) => `${candidate} ${width}w`).join(", ") };
}

/*
 * `sizes` hints. Lazy images use `auto` so the browser picks from the size they are actually
 * laid out at, which follows the List/Grid choice. Eager images (above the fold) load before
 * layout, so they get a hint large enough for the grid card.
 */
export const CARD_SIZES_EAGER = "(min-width: 48rem) 11rem, 46vw";
export const CARD_SIZES = `auto, ${CARD_SIZES_EAGER}`;
export const ART_SIZES_EAGER = "(min-width: 48rem) 14rem, 46vw";
export const ART_SIZES = `auto, ${ART_SIZES_EAGER}`;
