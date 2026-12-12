import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-wrap archive-workspace">
      <section className="archive-error" aria-labelledby="not-found-title">
        <h1 id="not-found-title">Page not found</h1>
        <p>There’s no archive page at this address. It may have moved, or the link has a typo.</p>
        <div className="archive-error-actions">
          <Link href="/" className="archive-primary-action">Go to Timeline</Link>
          <Link href="/members" className="archive-secondary-action">Browse members</Link>
        </div>
      </section>
    </div>
  );
}
