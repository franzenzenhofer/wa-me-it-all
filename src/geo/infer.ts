import { CONFIG } from '../config';

const LOCALE_TO_COUNTRY: Record<string, string> = {
  'de-AT': 'AT',
  'de-DE': 'DE',
  'de-CH': 'CH',
  'en-US': 'US',
  'en-GB': 'GB',
  'fr-FR': 'FR',
  'it-IT': 'IT',
  'es-ES': 'ES',
  'nl-NL': 'NL',
  'pl-PL': 'PL',
};

function parseAcceptLanguage(header: string | null): string | null {
  if (!header) return null;

  const locales = header.split(',').map((part) => {
    const [locale] = part.trim().split(';');
    return locale?.trim();
  });

  for (const locale of locales) {
    if (locale && LOCALE_TO_COUNTRY[locale]) {
      return LOCALE_TO_COUNTRY[locale] ?? null;
    }
    const lang = locale?.split('-')[0]?.toUpperCase();
    if (lang && lang.length === 2) {
      return lang;
    }
  }

  return null;
}

export function inferCountry(request: Request): string {
  const cf = (request as Request & { cf?: { country?: string } }).cf;
  const cfCountry = cf?.country;
  if (cfCountry) return cfCountry;

  const langHeader = request.headers.get('Accept-Language');
  const langCountry = parseAcceptLanguage(langHeader);
  if (langCountry) return langCountry;

  return CONFIG.DEFAULT_COUNTRY;
}
