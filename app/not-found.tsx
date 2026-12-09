import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="page" id="main-content" tabIndex={-1}>
      <h1>Page not found</h1>
      <p className="intro">The page may have moved or the listing may have been removed.</p>
      <Link className="button" href="/">Back to Homey</Link>
    </main>
  );
}
