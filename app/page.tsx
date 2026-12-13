import Image from 'next/image';
import Link from 'next/link';
import { AppStoreLinks } from './components/AppStoreLinks';
import { site } from './site';

const places = ['Valletta', 'Sliema', 'St Julian’s', 'Gżira', 'Mosta', 'Mellieħa', 'Gozo'];

const faq = [
  {
    q: 'Is Homey free?',
    a: 'Yes. Browsing, listing and messaging are free. Homey takes no commission from sales or lets.',
  },
  {
    q: 'Where can I download Homey?',
    a: 'Homey is available for iPhone on the App Store and for Android on Google Play.',
  },
  {
    q: 'How do Short Stays work?',
    a: 'In app versions that support Short Stays, choose that category to see available listings. Enter your dates to check the nightly rate and total, then message the host. A request does not confirm a booking. Agree on the details and payment directly with the host.',
  },
  {
    q: 'Who lists properties on Homey?',
    a: 'Owners and people handling a property directly. View the property and make your own checks before paying a deposit or signing an agreement.',
  },
  {
    q: 'Which areas does Homey cover?',
    a: 'Homey covers Malta and Gozo. Browse by locality or use the map to see properties near the places you know.',
  },
];

const features = [
  {
    title: 'Search by what matters',
    description: 'Filter by locality, budget and property type, or look around on the map.',
    path: 'm20 20-4.2-4.2M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  },
  {
    title: 'Save a shortlist',
    description: 'Keep the homes you like in one place so you can come back to them.',
    path: 'M19 21 12 16l-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z',
  },
  {
    title: 'Message the person who listed it',
    description: 'Ask about the deposit, confirm the details or arrange a viewing in the app.',
    path: 'M21 11.5a8 8 0 0 1-8 8H8l-5 2 1.4-4.2A8 8 0 1 1 21 11.5Z',
  },
];

const ownerBenefits = [
  'Add up to 20 property photos',
  'Receive enquiries in Homey',
  'Edit or remove your listing at any time',
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'MobileApplication',
      name: 'Homey',
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Android, iOS',
      description: 'A property app for Malta and Gozo. Browse, list and message directly.',
      url: site.url,
      installUrl: Object.values(site.stores).map(({ url }) => url),
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
      areaServed: { '@type': 'Country', name: 'Malta' },
    },
    {
      '@type': 'FAQPage',
      mainEntity: faq.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    },
  ],
};

export default function HomePage() {
  return (
    <main className="landing" id="main-content" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="hero wrap" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2.2" />
            </svg>
            Rent, buy or list a home
          </p>
          <h1 id="hero-title">Find your place <em>in Malta &amp; Gozo.</em></h1>
          <p className="hero-intro">
            Browse homes to buy or rent, save your favourites and message the person who listed them.
          </p>
          <AppStoreLinks />
          <p className="hero-note">Free to browse, list and message</p>
        </div>

        <figure className="hero-stage">
          <Image
            className="hero-photo"
            src="/places/valletta.webp"
            alt="Valletta’s limestone skyline across the harbour."
            fill
            sizes="(max-width: 760px) calc(100vw - 36px), (max-width: 1279px) 55vw, 678px"
            preload
          />
          <div className="device hero-device">
            <Image
              src="/screens/homey-buy.png"
              alt="Homey showing a one-bedroom penthouse for sale in Għargħur."
              width={1080}
              height={2400}
              sizes="(max-width: 520px) 160px, (max-width: 1000px) 195px, 220px"
              loading="eager"
            />
          </div>
          <figcaption className="hero-caption">
            <a href="https://commons.wikimedia.org/wiki/File:Valletta.jpg" aria-label="Valletta, Malta. Photograph by Briangotts, public domain.">
              Valletta, Malta
            </a>
          </figcaption>
        </figure>
      </section>

      <section className="localities wrap" aria-label="Areas covered">
        <p>Across Malta &amp; Gozo</p>
        <ul>
          {places.map((place) => <li key={place}>{place}</li>)}
        </ul>
      </section>

      <section className="feature-section" id="how" aria-labelledby="feature-title">
        <div className="wrap feature-grid">
          <div className="section-copy">
            <p className="eyebrow">How it works</p>
            <h2 id="feature-title">From first look to <em>first viewing.</em></h2>
          </div>
          <ul className="feature-list">
            {features.map(({ title, description, path }) => (
              <li key={title}>
                <span className="feature-icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={path} /></svg>
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="owner-section wrap" id="owners" aria-labelledby="owner-title">
        <div className="owner-stage">
          <div className="device owner-device">
            <Image src="/screens/list.jpeg" alt="Choosing whether a home is for sale or rent in Homey." width={720} height={1600} sizes="(max-width: 520px) 140px, 205px" />
          </div>
          <div className="device owner-device">
            <Image src="/screens/photos.jpeg" alt="The photo upload step when listing a home in Homey." width={720} height={1600} sizes="(max-width: 520px) 140px, 205px" />
          </div>
        </div>
        <div className="section-copy owner-copy">
          <p className="eyebrow">For owners</p>
          <h2 id="owner-title">List it from <em>your phone.</em></h2>
          <p>Add the details, upload your photos and pin the location. Publish your property for sale or to let anywhere in Malta or Gozo.</p>
          <ul className="owner-benefits">
            {ownerBenefits.map((benefit) => (
              <li key={benefit}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4 10-10" /></svg>
                {benefit}
              </li>
            ))}
          </ul>
          <Link className="text-link" href="#get">
            Get Homey to list a property <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      <section className="commission" aria-labelledby="commission-title">
        <div className="wrap commission-grid">
          <h2 id="commission-title">No commission.<br /><em>No hidden fees.</em></h2>
          <div>
            <p>Speak directly and agree the price, deposit and terms between you. Homey is free for buyers, renters and the people listing properties.</p>
            <Link className="text-link" href="/terms">
              Read the terms <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="faq-section" id="faq" aria-labelledby="faq-title">
        <div className="wrap faq-grid">
          <div className="section-copy">
            <h2 id="faq-title">Frequently asked <em>questions.</em></h2>
          </div>
          <div className="faq">
            {faq.map(({ q, a }) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap download-section" id="get" aria-labelledby="download-title">
        <div className="download-panel">
          <Image src="/brand/homey-icon-512.png" alt="" width={72} height={72} className="download-icon" />
          <div>
            <h2 id="download-title">Download Homey</h2>
            <p>Browse or list a property in Malta and Gozo.</p>
          </div>
          <AppStoreLinks />
        </div>
      </section>
    </main>
  );
}
