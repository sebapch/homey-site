import Link from 'next/link';

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wrap">
        <Link href="/" className="brand">
          <img src="/brand/homey-icon-512.png" alt="" width={34} height={34} />
          Homey
        </Link>

        <nav className="site-nav" aria-label="Main navigation">
          <Link href="/#how">How it works</Link>
          <Link href="/#owners">For owners</Link>
          <Link href="/#faq">FAQ</Link>
        </nav>

        <Link className="btn btn-primary btn-sm header-download" href="/#get">
          Get the app
          <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 4v12m-5-5 5 5 5-5M5 20h14" />
          </svg>
        </Link>
      </div>
    </header>
  );
}
