import test from "node:test";
import assert from "node:assert/strict";

import { resizedImageUrl, responsiveImageSources } from "../lib/image-url.ts";

const stored = "https://example.supabase.co/storage/v1/object/public/chekicha-assets/members2/Abigail_Rachel.webp";

test("stored public images are rewritten to the transformation endpoint", () => {
  assert.equal(
    resizedImageUrl(stored, 96),
    "https://example.supabase.co/storage/v1/render/image/public/chekicha-assets/members2/Abigail_Rachel.webp?width=96&height=96&resize=contain&quality=75",
  );
});

test("srcset lists every width and uses a mid-size fallback src", () => {
  const sources = responsiveImageSources(stored);
  assert.ok(sources);
  assert.match(sources.src, /width=360/);
  assert.deepEqual(sources.srcSet.split(", ").map((entry) => entry.split(" ")[1]), ["96w", "192w", "360w", "540w"]);
});

test("other URLs are left alone", () => {
  for (const url of ["blob:https://example.com/abc", "/icon.svg", "https://cdn.example.com/a.webp", "not a url"]) {
    assert.equal(responsiveImageSources(url), null);
  }
});
