import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { anyStoreLive, notifyMailto, site } from '../../site';
import {
  displayPlace,
  displayTitle,
  excerpt,
  fetchPublicProperty,
  formatPrice,
  primaryImageUrl,
  propertyAppUrl,
  propertyUrl,
} from '../../lib/property';
import { OpenInAppButton } from './OpenInAppButton';

/* ISR: rendered on first request, then refreshed at most every 5 minutes. */
export const revalidate = 300;

/* Nothing is prerendered at build time, so `next build` needs no Supabase access. */
export function generateStaticParams(): { id: string }[] {
  return [];
}

type Props = { params: Promise<{ id: string }> };

/* generateMetadata and the page share one fetch per request. */
const getProperty = cache(fetchPublicProperty);
const getImage = cache(async (id: string) => {
  const property = await getProperty(id);
  return property ? primaryImageUrl(property) : null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const property = await getProperty(id);
  if (!property) {
    return { title: 'Listing not found', robots: { index: false, follow: true } };
  }

  const title = displayTitle(property);
  const price = formatPrice(property);
  const place = property.city?.trim() || displayPlace(property);
  const summary = [price, place].filter(Boolean).join(' · ');
  const description = excerpt(property.description, 160) || `${summary} on Homey.`;
  const image = await getImage(id);
  const url = propertyUrl(property.id);
  const images = image ? [{ url: image, alt: title }] : ['/brand/og-banner.png'];

  return {
    title: `${title} · ${summary}`,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      siteName: site.name,
      locale: 'en_MT',
      url,
      title,
      description: summary,
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: summary,
      images: image ? [image] : ['/brand/og-banner.png'],
    },
  };
}

function Fact({ value, label }: { value: string; label: string }) {
  return (
    <li>
      <strong>{value}</strong>
      <span>{label}</span>
    </li>
  );
}

export default async function PropertyPage({ params }: Props) {
  const { id } = await params;
  const property = await getProperty(id);
  if (!property) notFound();

  const title = displayTitle(property);
  const price = formatPrice(property);
  const place = displayPlace(property);
  const image = await getImage(id);
  const description = excerpt(property.description, 420);
  const url = propertyUrl(property.id);
  const { android, ios } = site.stores;

  const facts = [
    property.bedrooms != null
      ? { value: String(property.bedrooms), label: property.bedrooms === 1 ? 'bedroom' : 'bedrooms' }
      : null,
    property.bathrooms != null
      ? { value: String(property.bathrooms), label: property.bathrooms === 1 ? 'bathroom' : 'bathrooms' }
      : null,
    property.total_area ? { value: `${property.total_area} m²`, label: 'total area' } : null,
  ].filter((fact): fact is { value: string; label: string } => fact !== null);

  return (
    <main className="listing">
      <div className="wrap listing-grid">
        <div className="listing-photo">
          {image ? (
            <img src={image} alt={title} width={1080} height={810} fetchPriority="high" />
          ) : (
            <div className="listing-photo-empty">No photos yet</div>
          )}
        </div>

        <div className="listing-copy">
          <p className="eyebrow">
            {property.for_rent ? 'To rent' : 'For sale'} · {place}
          </p>
          <div className="rule" />
          <h1>{title}</h1>
          {price && <p className="listing-price">{price}</p>}

          {facts.length > 0 && (
            <ul className="listing-facts" aria-label="Key facts">
              {facts.map((fact) => <Fact key={fact.label} {...fact} />)}
            </ul>
          )}

          {description && <p className="listing-description">{description}</p>}

          <div className="listing-actions">
            <OpenInAppButton href={url} appHref={propertyAppUrl(property.id)} />
          </div>
          <p className="listing-note">
            See every photo, the map and message whoever listed it — in the Homey app.
          </p>
        </div>
      </div>

      <section className="cta listing-get" id="get">
        <div className="wrap">
          <img src="/brand/homey-icon-512.png" alt="" width={78} height={78} />
          {anyStoreLive ? (
            <>
              <p className="eyebrow">Get Homey</p>
              <h2>Don&rsquo;t have the app yet?</h2>
              <p>Download Homey, then open this link again to land on the listing.</p>
              <div className="cta-actions">
                {ios.live && ios.url && (
                  <a className="btn btn-primary" href={ios.url}>Download on the App Store</a>
                )}
                {android.live && (
                  <a className="btn btn-primary" href={android.url}>Get it on Google Play</a>
                )}
              </div>
            </>
          ) : (
            <>
              <p className="eyebrow">Launching soon</p>
              <h2>Homey is coming to iPhone and Android.</h2>
              <p>Email us and we will let you know when the app is live.</p>
              <div className="cta-actions">
                <a className="btn btn-primary" href={notifyMailto}>Let me know when it launches</a>
                <a className="btn btn-ghost" href={`mailto:${site.email}`}>Ask us something</a>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
