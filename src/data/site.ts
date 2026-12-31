/**
 * Minden elerhetoseg EGY helyen.
 *
 * A regi oldalon a telefonszam es az e-mail cim szet volt szorva, es ket hibas
 * valtozat is bent maradt a sablonbol (info@relaxbridge.com, +31612595922).
 * Ezert van itt egyetlen forras: amit ide beirunk, az jelenik meg mindenhol.
 */

export const site = {
  name: 'Relax Bridge',
  url: 'https://www.relaxbridge.nl',

  // --- elerhetoseg ---
  phone: '+31653964923',
  phoneDisplay: '+31 6 53964923',
  whatsapp: 'https://wa.me/31653964923',
  googleReview: 'https://g.page/r/CXNtFuk0lC9HEAE/review',
  googleReviews: 'https://www.google.com/maps/search/?api=1&query=Relax%20Bridge&query_place_id=ChIJqzqaZ_q5lm8Rc20W6TSUL0c',
  introductionVideo: 'https://www.youtube.com/watch?v=34Dls7B6yTw',

  email: 'info@relaxbridge.nl' as string | null,

  // --- helyszin ---
  city: 'Tilburg',
  address: { street: 'Kruiningenstraat 85', postalCode: '5045 PT', city: 'Tilburg' },
  /** Studio location for local search data. */
  areaServed: ['Tilburg'],

  /**
   * TODO: nyitvatartas. Formatum: ['Mo-Fr 09:00-20:00', 'Sa 10:00-16:00']
   * Amig ures, nem kerul bele a strukturalt adatba.
   */
  openingHours: [] as string[],

  // --- kozossegi media ---
  social: {
    facebook: 'https://www.facebook.com/profile.php?id=61579145392339',
    instagram: 'https://www.instagram.com/relax.bridge/',
  },

  playlists: {
    spotify: 'https://open.spotify.com/playlist/48B3JI7mVp0KF00hZtzEOF',
    youtubeMusic:
      'https://music.youtube.com/playlist?list=PL4HcFjoIe4UJcTqO5hikAMxrE524mIvdh',
  },
} as const;

/** A nyilvános stúdiócím egységes alakja a honlapon és a visszaigazolásokban. */
export const studioAddress = `${site.address.street}, ${site.address.postalCode} ${site.address.city}`;

export type Locale = 'nl' | 'en' | 'hu';

export const locales: Locale[] = ['nl', 'en', 'hu'];
export const defaultLocale: Locale = 'nl';

/** Only the default Dutch locale may appear in search results. */
export function isSearchIndexableLocale(locale: Locale): boolean {
  return locale === defaultLocale;
}

export const localeNames: Record<Locale, string> = {
  nl: 'Nederlands',
  en: 'English',
  hu: 'Magyar',
};

/** A <html lang="..."> es a hreflang ertekei. */
export const localeTags: Record<Locale, string> = {
  nl: 'nl-NL',
  en: 'en',
  hu: 'hu-HU',
};

/** Egy utvonal eleje az adott nyelven: '' | '/en' | '/hu' */
export function localePrefix(locale: Locale): string {
  return locale === defaultLocale ? '' : `/${locale}`;
}

/** Nyelvfuggetlen ut -> teljes utvonal. pathFor('en', 'massage/relax-massage') */
export function pathFor(locale: Locale, path = ''): string {
  const clean = path.replace(/^\/+/, '');
  const prefix = localePrefix(locale);
  if (!clean) return prefix || '/';
  return `${prefix}/${clean}`;
}

/** A sajat foglalasi oldal teljes, lokalizalt utvonala. */
export function bookingPath(locale: Locale): string {
  return pathFor(locale, 'booking');
}

/** Általános foglalási felhívás: előbb a két kezelési út közül választhat a vendég. */
export function bookingChoicePath(locale: Locale): string {
  return `${pathFor(locale)}#choice`;
}

export function aboutPath(locale: Locale): string {
  if (locale === 'nl') return '/over-mij';
  if (locale === 'en') return '/en/about';
  return '/hu/rolam';
}

/** Négy önálló stúdiókezelés, a meglévő szolgáltatás-adatforrásból. */
export function treatmentsPath(locale: Locale): string {
  if (locale === 'nl') return '/behandelingen';
  if (locale === 'en') return '/en/treatments';
  return '/hu/kezelesek';
}

/** A háromnyelvű, összesített árlista helyi útvonala. */
export function pricesPath(locale: Locale): string {
  if (locale === 'nl') return '/prijzen';
  if (locale === 'en') return '/en/prices';
  return '/hu/arak';
}

export function blogPath(locale: Locale): string {
  return pathFor(locale, 'blog');
}

export function blogTopicPath(locale: Locale, id: string): string {
  return `${blogPath(locale)}/topic/${encodeURIComponent(id)}`;
}

export function blogArticlePath(locale: Locale, slug: string): string {
  return `${blogPath(locale)}/${encodeURIComponent(slug)}`;
}

/** A Studio Visit kezelési mód választóoldala. */
export function studioVisitBookingPath(locale: Locale): string {
  return pathFor(locale, 'studio-visit');
}

/** A Studio Visit Massage Creator lépésenkénti összeállítója. */
export function massageCreatorPath(locale: Locale): string {
  return pathFor(locale, 'massage-creator');
}

/** A lokalizalt adatvedelmi tajekoztato utvonala. */
export function privacyPath(locale: Locale): string {
  return pathFor(locale, 'privacy');
}

/** A kerdoiv nyelvenkent lokalizalt utvonala. */
export function questionnairePath(locale: Locale): string {
  if (locale === 'nl') return '/vragenlijst';
  if (locale === 'en') return '/en/questionnaire';
  return '/hu/kerdoiv';
}
