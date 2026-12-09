/**
 * Single source of truth for anything that changes when the app ships or the
 * domain moves. Nothing else in the site should hardcode a URL or an address.
 */

export const site = {
  name: 'Homey',
  tagline: 'Buy, sell and rent property in Malta — direct with the person who listed it.',

  /** Canonical origin for sitemap, robots and Open Graph. */
  url: 'https://www.homeyappmlt.com',

  email: 'heyhomeymlt@gmail.com',
  legalEmail: 'heyhomeymlt@gmail.com',

  stores: {
    ios: {
      url: 'https://apps.apple.com/mt/app/homey-real-estate-malta/id6776709789',
      label: 'Download on the App Store',
    },
    android: {
      url: 'https://play.google.com/store/apps/details?id=com.maltainmo.homey',
      label: 'Get it on Google Play',
    },
  },
} as const;
