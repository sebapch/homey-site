import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { AppStoreLinks } from '../../components/AppStoreLinks';
import { site } from '../../site';
import {
  displayListingPurpose,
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

/* Check visibility on every new page or social preview request. */
export const revalidate = 0;

type Props = { params: Promise<{ id: string }> };

/* generateMetadata and the page share one fetch per request. */
const getProperty = cache(fetchPublicProperty);
const getImage = cache(async (id: string) => {
  const property = await getProperty(id);
  return property ? primaryImageUrl(property) : null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  // The page reports backend failures through its retry boundary.
  const property = await getProperty(id).catch(() => undefined);
  if (property === undefined) {
    return { title: 'Listing temporarily unavailable', robots: { index: false, follow: true } };
  }
  if (!property) {
    return { title: 'Listing not found', robots: { index: false, follow: true } };
  }

  const title = displayTitle(property);
  const price = formatPrice(property);
  const place = property.city?.trim() || displayPlace(property);
  const purpose = property.is_short_stay ? displayListingPurpose(property) : null;
  const summary = [purpose, price, place].filter(Boolean).join(' · ');
  const copy = property.description?.trim();
  const description = copy
    ? excerpt(purpose ? `${summary}. ${copy}` : copy, 160)
    : `${summary} on Homey.`;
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
    <main className="listing" id="main-content" tabIndex={-1}>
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
            {displayListingPurpose(property)} · {place}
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
          <img className="cta-icon" src="/brand/homey-icon-512.png" alt="" width={78} height={78} />
          <h2>Download Homey</h2>
          <p>Get Homey to browse listings and contact advertisers.</p>
          <AppStoreLinks />
        </div>
      </section>
    </main>
  );
}
