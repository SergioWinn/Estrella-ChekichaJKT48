"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";

export default function ArchiveError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    console.error(error);
    heading.current?.focus();
  }, [error]);

  return (
    <div className="page-wrap archive-workspace">
      <section className="archive-error" role="alert" aria-labelledby="archive-error-title">
        <h1 id="archive-error-title" ref={heading} tabIndex={-1}>This page didn’t load</h1>
        <p>The archive data couldn’t be fetched. This is usually a brief connection problem. Try again, or go back to the Timeline.</p>
        <div className="archive-error-actions">
          <button type="button" className="archive-primary-action" onClick={() => retry()}>Try again</button>
          <Link href="/" className="archive-secondary-action">Back to Timeline</Link>
        </div>
        {error.digest && <p className="archive-error-ref">Error reference: <code>{error.digest}</code></p>}
      </section>
    </div>
  );
}
