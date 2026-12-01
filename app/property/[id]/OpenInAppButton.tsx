'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * The href is the page's own https URL — the universal / app link — so it works
 * without JavaScript and copies as a normal link. A tap on a link to the page
 * you are already on is not handed to the app by iOS or Android, though, so the
 * click switches to the `homey://` scheme. If the page is still visible a
 * moment later the app is most likely not installed, and a hint appears.
 */
export function OpenInAppButton({ href, appHref }: { href: string; appHref: string }) {
  const [showHint, setShowHint] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  return (
    <>
      <a
        className="btn btn-primary"
        href={href}
        onClick={(event) => {
          event.preventDefault();
          setShowHint(false);
          window.location.href = appHref;
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => {
            if (document.visibilityState === 'visible') setShowHint(true);
          }, 1500);
        }}
      >
        Open in the Homey app
      </a>
      {showHint && (
        <p className="listing-hint" role="status">
          Nothing happened? You may not have Homey yet — see below.
        </p>
      )}
    </>
  );
}
