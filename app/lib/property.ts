/**
 * Public property data for the shareable listing page (/property/<id>).
 *
 * Reads the `public_properties` view through Supabase REST with the anon key.
 * That view already hides the exact street and rounds the coordinates when the
 * owner turned "show exact location" off; this file only asks for columns that
 * are safe on a public page (no owner id, no coordinates, no street).
 */

import { site } from '../site';

/** Same revalidation window as the page, in seconds. */
export const PROPERTY_REVALIDATE_SECONDS = 300;

const PUBLIC_COLUMNS = [
  'id',
  'title',
  'description',
  'price',
  'type',
  'for_rent',
  'status',
  'bedrooms',
  'bathrooms',
  'total_area',
  'city',
  'province',
  'image_urls',
].join(',');

export interface PublicProperty {
  id: string;
  title: string | null;
  description: string | null;
  price: number | null;
  type: string | null;
  for_rent: boolean | null;
  is_short_stay?: boolean | null;
  status: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  total_area: number | null;
  city: string | null;
  province: string | null;
  image_urls: string[] | null;
}

/** Property ids are Postgres UUIDs. Anything else is a 404 without a network call. */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isPropertyId(value: string): boolean {
  return UUID.test(value);
}

export function propertyUrl(id: string): string {
  return `${site.url}/property/${id}`;
}

/** Custom-scheme fallback the app registers (`scheme: 'homey'` in app.config.js). */
export function propertyAppUrl(id: string): string {
  return `homey://property/${id}`;
}

function supabaseConfig(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, '');
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return url && key ? { url, key } : null;
}

async function missingShortStayColumn(response: Response): Promise<boolean> {
  if (response.status !== 400) return false;
  const error = await response.json().catch(() => null) as { code?: unknown; message?: unknown } | null;
  return (error?.code === '42703' || error?.code === 'PGRST204')
    && typeof error.message === 'string' && /\bis_short_stay\b/.test(error.message);
}

/**
 * The listing, or null when it does not exist, is not active, or Supabase is
 * not configured. Network and server errors throw so Next keeps serving the
 * last good version instead of caching a 404.
 */
export async function fetchPublicProperty(id: string): Promise<PublicProperty | null> {
  if (!isPropertyId(id)) return null;
  const config = supabaseConfig();
  if (!config) {
    console.error('[property] NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY are not set');
    return null;
  }

  const request = (columns: string) => fetch(
    `${config.url}/rest/v1/public_properties?select=${columns}&id=eq.${encodeURIComponent(id)}&limit=1`,
    {
      headers: {
        apikey: config.key,
        Authorization: `Bearer ${config.key}`,
        Accept: 'application/json',
        'X-Client-Info': 'homey-web/short-stays-v1',
      },
      next: { revalidate: PROPERTY_REVALIDATE_SECONDS, tags: [`property:${id}`] },
    },
  );
  let res = await request(`${PUBLIC_COLUMNS},is_short_stay`);
  if (!res.ok && await missingShortStayColumn(res)) res = await request(PUBLIC_COLUMNS);
  if (!res.ok) {
    throw new Error(`Supabase responded ${res.status} for property ${id}`);
  }

  const rows = (await res.json()) as PublicProperty[];
  const property = rows[0];
  if (!property) return null;
  // Rows without a status predate the column and are treated as live, like the app's map index.
  if (property.status != null && property.status !== 'active') return null;
  return property;
}

// ── Formatting ────────────────────────────────────────────────────────────────

const EUR = new Intl.NumberFormat('en-MT', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 0, maximumFractionDigits: 2,
});

type ListingPurpose = Pick<PublicProperty, 'for_rent' | 'is_short_stay'>;

export function displayListingPurpose(property: ListingPurpose): string {
  if (property.is_short_stay) return 'Short stay';
  return property.for_rent ? 'To rent' : 'For sale';
}

export function formatPrice(property: ListingPurpose & Pick<PublicProperty, 'price'>): string | null {
  if (typeof property.price !== 'number' || !Number.isFinite(property.price)) return null;
  const amount = (Number.isInteger(property.price) ? EUR : new Intl.NumberFormat('en-MT', {
    style: 'currency', currency: 'EUR',
  })).format(property.price);
  if (property.is_short_stay) return `${amount} / night`;
  return property.for_rent ? `${amount} / month` : amount;
}

export function displayTitle(property: Pick<PublicProperty, 'title'>): string {
  return property.title?.trim() || 'Property in Malta';
}

/** "Sliema" or "Sliema, Northern Harbour"; falls back to the country. */
export function displayPlace(property: Pick<PublicProperty, 'city' | 'province'>): string {
  const city = property.city?.trim();
  const province = property.province?.trim();
  if (city && province && province.toLowerCase() !== city.toLowerCase()) return `${city}, ${province}`;
  return city || province || 'Malta';
}

/** Cut on a word boundary so a share preview never ends mid-word. */
export function excerpt(text: string | null | undefined, max = 280): string {
  const clean = (text ?? '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:—-]+$/, '')}…`;
}

// ── Photos ────────────────────────────────────────────────────────────────────

/*
 * Same convention as the app's lib/imageUrl.ts: new uploads store
 * `<file>__w1080.jpg` next to the original in the `property-images` bucket.
 * Older photos have no variant yet, so it is checked before use.
 */
const PROPERTY_BUCKET_SEGMENT = '/storage/v1/object/public/property-images/';
const JPG_SUFFIX = /\.jpe?g$/i;
const VARIANT_SUFFIX = /__w\d+\.jpe?g$/i;

/**
 * image_urls is written by the listing owner. Only trust https URLs inside our
 * own Supabase project's property-images bucket: anything else is never
 * fetched server-side (no HEAD to arbitrary hosts) nor rendered or put in og:image.
 */
export function isOwnPropertyImage(url: string): boolean {
  const origin = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!origin) return false;
  try {
    const image = new URL(url);
    return image.protocol === 'https:' && image.origin === new URL(origin).origin
      && image.pathname.startsWith(PROPERTY_BUCKET_SEGMENT);
  } catch {
    return false;
  }
}

export function variant1080Url(url: string): string | null {
  if (!isOwnPropertyImage(url)) return null;
  const [base, query] = url.split('?');
  if (!base.includes(PROPERTY_BUCKET_SEGMENT)) return null;
  if (!JPG_SUFFIX.test(base) || VARIANT_SUFFIX.test(base)) return null;
  const variant = base.replace(JPG_SUFFIX, '__w1080.jpg');
  return query ? `${variant}?${query}` : variant;
}

/** The 1080px variant when it exists, otherwise the original upload. */
export async function primaryImageUrl(property: Pick<PublicProperty, 'image_urls'>): Promise<string | null> {
  const original = property.image_urls?.find((url) => typeof url === 'string' && isOwnPropertyImage(url.trim()))?.trim() ?? null;
  if (!original) return null;
  const variant = variant1080Url(original);
  if (!variant) return original;
  try {
    const res = await fetch(variant, {
      method: 'HEAD',
      next: { revalidate: PROPERTY_REVALIDATE_SECONDS },
    });
    return res.ok ? variant : original;
  } catch {
    return original;
  }
}
