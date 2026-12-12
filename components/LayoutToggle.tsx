"use client";
import { useSyncExternalStore } from "react";

export type ListLayout = "list" | "grid";

const STORAGE_KEY = "chekicha-list-layout";
const listeners = new Set<() => void>();

function readLayout(): ListLayout {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "grid" ? "grid" : "list";
  } catch {
    return "list";
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    document.documentElement.dataset.listLayout = readLayout();
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function setLayout(layout: ListLayout) {
  document.documentElement.dataset.listLayout = layout;
  try {
    window.localStorage.setItem(STORAGE_KEY, layout);
  } catch {
    // Storage can be unavailable (private mode); the choice still applies until reload.
  }
  for (const listener of listeners) listener();
}

/**
 * One layout preference shared by every list in the archive, remembered on this device.
 * Lists style themselves from `html[data-list-layout]`, set before first paint in app/layout.tsx,
 * so grid users never see a list flash during hydration.
 */
export function useListLayout(): ListLayout {
  return useSyncExternalStore(subscribe, readLayout, () => "list");
}

function ListIcon() {
  return (
    <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24">
      <path d="M9 6.5h11M9 12h11M9 17.5h11" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
      <rect x="3.5" y="5" width="3" height="3" rx="0.8" fill="currentColor" />
      <rect x="3.5" y="10.5" width="3" height="3" rx="0.8" fill="currentColor" />
      <rect x="3.5" y="16" width="3" height="3" rx="0.8" fill="currentColor" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24">
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.6" stroke="currentColor" strokeWidth="1.8" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" stroke="currentColor" strokeWidth="1.8" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" stroke="currentColor" strokeWidth="1.8" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export function LayoutToggle({ className = "" }: { className?: string }) {
  const layout = useListLayout();
  return (
    <div role="group" aria-label="Layout" className={`layout-toggle ${className}`.trim()}>
      <button type="button" aria-pressed={layout === "list"} aria-label="List layout" title="List" onClick={() => setLayout("list")}>
        <ListIcon />
      </button>
      <button type="button" aria-pressed={layout === "grid"} aria-label="Grid layout" title="Grid" onClick={() => setLayout("grid")}>
        <GridIcon />
      </button>
    </div>
  );
}
