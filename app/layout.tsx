import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { Geist, IBM_Plex_Mono } from "next/font/google";

import "./globals.css";
import "./archive.css";
import "./collector.css";

import { AuthIcon, LogoutIcon, SupportIcon } from "@/components/UiIcons";
import { SiteNav } from "@/components/SiteNav";
import { PendingSubmitButton } from "@/components/PendingSubmitButton";
import { ThemeToggle } from "@/components/ThemeToggle";
import { logoutAction } from "@/lib/v2-actions.ts";
import { getSessionContext } from "@/lib/v2-server.ts";

const geist = Geist({ subsets: ["latin"], display: "swap", variable: "--font-geist" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: "500", display: "swap", preload: false, variable: "--font-ibm-plex-mono" });

export const metadata: Metadata = {
  title: "JKT48 Chekicha! Archive by @estrellawin19",
  description: "Explore Chekicha! history from the JKT48 FIGHT! era: timelines, member statistics, and your collection. Archived by @estrellawin19 since January 2026.",
  icons: {
    icon: "/icon.svg",
    apple: "/apple-icon.png",
  },
};

const listLayoutInitScript = `try { if (window.localStorage.getItem("chekicha-list-layout") === "grid") document.documentElement.dataset.listLayout = "grid"; } catch (_error) {}`;

const themeInitScript = `(() => {
  try {
    const storageKey = "chekicha-theme";
    let savedTheme = null;
    try { savedTheme = window.localStorage.getItem(storageKey); } catch (_error) {}
    const theme = savedTheme === "light" || savedTheme === "dark"
      ? savedTheme
      : "light";

    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  } catch (_error) {}
})();`;

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const { user, profile } = await getSessionContext();
  const links = [
    { href: "/", label: "Timeline" },
    { href: "/members", label: "Members" },
    { href: "/collection", label: "My collection" },
    ...(profile?.role === "admin" ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  return (
    <html lang="en" data-theme="light" className={`${geist.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: listLayoutInitScript }} />
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[var(--z-toast)] focus:rounded-lg focus:bg-[var(--surface)] focus:px-4 focus:py-3 focus:text-[var(--foreground)]">Skip to content</a>
        <div className="site-frame mx-auto min-h-screen max-w-[110rem] px-4 py-4 sm:px-6 lg:px-8">
          <header className="site-header archive-header app-shell">
            <div className="archive-brand">
              <Link href="/" className="archive-wordmark"><span>JKT48</span> Chekicha! Archive</Link>
              <p className="archive-brand-credit">by <a href="https://x.com/estrellawin19" target="_blank" rel="noopener noreferrer">@estrellawin19</a></p>
            </div>
            <SiteNav links={links} />
            <div className="archive-header-actions flex items-center gap-2">
              <ThemeToggle />
              {user ? (
                <form action={logoutAction}>
                  <PendingSubmitButton pendingLabel="Signing out…" ariaLabel="Sign out" iconOnly className="site-icon-button inline-flex size-10 items-center justify-center border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)]">
                    <LogoutIcon className="size-5" />
                  </PendingSubmitButton>
                </form>
              ) : (
                <Link href="/login" className="site-icon-button inline-flex size-10 items-center justify-center border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)]" aria-label="Sign in or create an account" title="Sign in or create an account">
                  <AuthIcon className="size-5" />
                </Link>
              )}
            </div>
          </header>
          <main id="main-content" tabIndex={-1}>{children}</main>
          <footer className="archive-footer">
            <p>Developed by <a href="https://x.com/estrellawin19" target="_blank" rel="noopener noreferrer">@estrellawin19</a></p>
            <a href="https://tako.id/Sportagame19Win" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 whitespace-nowrap"><SupportIcon className="size-3.5" />Support via Tako</a>
          </footer>
        </div>
      </body>
    </html>
  );
}

