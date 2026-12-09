# Homey — Design System

The contract every page on this site follows. Change tokens here first, then in `app/globals.css`.

## 1. Position

Homey is a property marketplace for **Malta and Gozo**. The site draws on the
local architecture, landscape and app identity.

- **Malta limestone.** Buildings here are globigerina limestone — warm, sandy, sun-bleached.
  Every neutral on this site is warm. There is no cool gray, no slate, no zinc anywhere.
  This is the single decision that keeps the page from looking like every other AI landing page.
- **The app's coral.** `#FF385C`, taken verbatim from `constants/Colors.ts`. Used as an
  accent only — buttons, one rule, one badge per section. Never as a background wash.

Rejected on purpose: gradient mesh blobs, glassmorphism, floating 3D shapes, dark-mode-first
hero, "trusted by" logo walls (there are none), fake testimonials, invented metrics.

## 2. Color tokens

| Token | Value | Use |
|---|---|---|
| `--paper` | `#FBF8F3` | Page background. Warm limestone, never `#fff`. |
| `--paper-2` | `#F4EDE3` | Alternating section bands, input fills. |
| `--paper-3` | `#EBE1D3` | Hairline borders, dividers. |
| `--ink` | `#1C1917` | Headlines, body. Warm near-black. |
| `--ink-2` | `#57534E` | Secondary prose. |
| `--ink-3` | `#6F6862` | Captions, legal small print. |
| `--coral` | `#FF385C` | Icons, rules, borders. The app's exact brand red. |
| `--coral-deep` | `#E31C5F` | Filled buttons. From the app. |
| `--coral-link` | `#C0164F` | Links in prose, button hover. |
| `--coral-wash` | `#FFF1F3` | Icon chips, quiet highlights. |
| `--sea` | `#12303D` | The one dark section. Deep Mediterranean, warm-shifted. |
| `--sea-2` | `#1B4557` | Borders and cards inside the dark section. |

### Contrast, measured

Every text token clears WCAG AA (4.5:1), measured in the browser rather than assumed:

| Pair | Ratio |
|---|---|
| `--ink` on `--paper` | 16.5:1 |
| `--ink-2` on `--paper` | 7.2:1 |
| `--ink-3` on `--paper` | 5.2:1 |
| `--ink-3` on `--paper-2` (worst case) | 4.7:1 |
| white on `--coral-deep` (filled buttons) | 4.6:1 |
| `--coral-link` on `--paper` | 5.7:1 |

Two traps this rules out, both of which the first draft walked into:

- **The app's `#8A817A` grey is not accessible on paper** — 3.6:1, and this token carries
  13px captions. `--ink-3` is deliberately darker on the web than in the app.
- **White on `#FF385C` is 3.5:1**, which fails on a 16px button label. The brand red stays
  for icons and rules; anything filled with white text on it uses `--coral-deep`.

## 3. Typography

Three families, three jobs. Never mix jobs.

- **Poppins** (700/800) — display only: h1, h2, the wordmark, stat numerals.
  Same face as the app and the logo lockup, so the site and the app read as one brand.
  Always tracked tight: `-0.03em` at display sizes.
- **Instrument Sans** (400/500/600) — everything a person actually reads: body, nav, buttons,
  labels, FAQ. Poppins is too wide for paragraphs; this is the fix.
- **Instrument Serif** (400 italic) — accents in editorial headings and the listing price line.

Scale (fluid, `clamp`): display `44 → 84px` · h2 `30 → 46px` · h3 `19px` · body `17px`
· small `15px` · caption `13px`. Body line-height `1.62`, display `1.02`.

## 4. Layout

- Landing, navigation and footer width `1296px`, listing width `1160px`, prose width `720px`.
- Gutters are `24px` on desktop and `18px` up to `640px`. Section padding scales with the viewport.
- Radii: `--r-sm 12px`, `--r 20px`, `--r-lg 28px`, pill buttons `999px`. Device frame radii scale with the screen.
- Shadows are warm and low: `0 1px 2px rgba(28,25,23,.05), 0 12px 32px -12px rgba(28,25,23,.14)`.
  No blue-black shadows, no glow.

## 5. Signature mechanics

1. **Photography and real device screens.** The hero sets exploration in Valletta. The listing section shows the app’s owner flow.
2. **Hairline dividers.** Use `--paper-3` to separate informational rows and a coral segment to mark the listing header.
3. **One dark band.** The no-commission statement uses `--sea` with warm text and a light coral accent.
4. **Official store badges.** Apple and Google badges use the same visible height, with the App Store first. Accessible names describe the download destination.

## 6. Assets

Only real material ships:

- `public/screens/*.jpeg` — real screenshots from `maltainmo/screenshots/`.
- `public/screens/explore.webp` — the December 2026 Android release capture from `outputs/homey-store-20261207/captures/android/explore.png`, cropped to the app interface.
- `public/brand/*` — the real app icon and logo lockup.
- `public/brand/stores/` — badges from [Apple Marketing Tools](https://developer.apple.com/app-store/marketing/guidelines/) and [Google Play](https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png). The Google badge’s outer transparent padding is trimmed to align the artwork.
- `public/places/valletta.webp` — [Valletta skyline by Briangotts](https://commons.wikimedia.org/wiki/File:Valletta.jpg), released into the public domain. Resized and brightened for the site.
- **Excluded on purpose:** the profile screenshot (`4.jpeg`), which shows a real user's
  email address. It must not appear on a public site.

## 7. Copy rules

Written against the "copy slop killer" checklist:

- **Name the pain before the feature.** The headline is about the middleman, not about "a
  modern property experience".
- **One job per section.** If a section is arguing two things, it is two sections.
- **Concrete nouns, real place names.** "Sliema", "Ta' Xbiex", "20 photos", "€" — not
  "properties across the region".
- **No claim the app cannot back.** No user counts, no listing counts, no testimonials, no
  "trusted by". The commission claim is worded exactly as the Terms of Service words it.
- **Banned words:** seamless, elevate, unlock, empower, revolutionise, effortless, journey,
  cutting-edge, "not just X — it's Y", "in today's fast-paced".
- Sentences run short. Contractions are fine. British spelling, because Malta.
