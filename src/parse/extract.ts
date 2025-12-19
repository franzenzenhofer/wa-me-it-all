export interface RawCandidate {
  raw: string;
  source: 'wa.me' | 'tel' | 'text';
  hasExplicitPrefix: boolean;
}

const WAME_PATTERN = /wa\.me\/(\d+)/gi;
const TEL_PATTERN = /tel:([+\d\s()-]+)/gi;
const PHONE_PATTERN = /(?:\+|00)?[\d\s().-]{7,20}/g;

function cleanDigits(raw: string): string {
  return raw.replace(/[^\d+]/g, '');
}

function extractWaMe(text: string): RawCandidate[] {
  const matches = text.matchAll(WAME_PATTERN);
  const candidates: RawCandidate[] = [];

  for (const match of matches) {
    const digits = match[1];
    if (digits) {
      candidates.push({
        raw: '+' + digits,
        source: 'wa.me',
        hasExplicitPrefix: true,
      });
    }
  }

  return candidates;
}

function extractTel(text: string): RawCandidate[] {
  const matches = text.matchAll(TEL_PATTERN);
  const candidates: RawCandidate[] = [];

  for (const match of matches) {
    const raw = match[1];
    if (raw) {
      const cleaned = cleanDigits(raw);
      candidates.push({
        raw: cleaned,
        source: 'tel',
        hasExplicitPrefix: cleaned.startsWith('+') || cleaned.startsWith('00'),
      });
    }
  }

  return candidates;
}

function extractFromText(text: string): RawCandidate[] {
  const matches = text.match(PHONE_PATTERN) ?? [];
  const candidates: RawCandidate[] = [];

  for (const match of matches) {
    const cleaned = cleanDigits(match);
    if (cleaned.length >= 7 && cleaned.length <= 15) {
      candidates.push({
        raw: cleaned,
        source: 'text',
        hasExplicitPrefix: cleaned.startsWith('+') || cleaned.startsWith('00'),
      });
    }
  }

  return candidates;
}

export function extract(text: string): RawCandidate[] {
  const wameMatches = extractWaMe(text);
  if (wameMatches.length > 0) return wameMatches;

  const telMatches = extractTel(text);
  if (telMatches.length > 0) return telMatches;

  return extractFromText(text);
}
