'use client';

export default function ListingError({ retry }: { retry: () => void }) {
  return (
    <main className="page" id="main-content" tabIndex={-1}>
      <h1>We couldn’t load this listing</h1>
      <p className="intro">Please check your connection and try again.</p>
      <button className="button" type="button" onClick={retry}>Try again</button>
    </main>
  );
}
