import { findPhoneNumbersInText, type CountryCode } from 'libphonenumber-js';

export interface RawCandidate {
  raw: string;
  source: 'wa.me' | 'tel' | 'libphonenumber' | 'text';
  hasExplicitPrefix: boolean;
  likelyFalsePositive?: boolean;
}

// Patterns that look like phone numbers but aren't
const FALSE_POSITIVE_PATTERNS = {
  // IP addresses: 192.168.1.1, 10.0.0.1
  IP_ADDRESS: /^(?:\d{1,3}\.){3}\d{1,3}$/,
  // IPv6 addresses: must have colons (and optionally hex letters)
  IPV6: /^[0-9a-f]*:[0-9a-f:]*$/i,
  // MAC addresses: 00:1A:2B:3C:4D:5E or 00-1A-2B-3C-4D-5E
  MAC_ADDRESS: /^(?:[0-9a-f]{2}[:-]){5}[0-9a-f]{2}$/i,
  // Dates: 2024-12-20, 20/12/2024, 12.20.2024
  DATE_ISO: /^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/,
  DATE_EU: /^\d{1,2}[-/.]\d{1,2}[-/.]\d{4}$/,
  DATE_COMPACT: /^(?:19|20)\d{6}$/, // 20241220
  // Order/reference numbers with preceding indicators
  ORDER_NUMBER: /(?:order|ref|reference|invoice|ticket|confirmation|tracking|id|no\.?|#)\s*[:.]?\s*\d+/i,
  // Pure numeric sequences that are too structured (like serial numbers)
  SERIAL_LIKE: /^\d{3,4}[-_.]\d{3,4}[-_.]\d{3,4}$/,
  // Version numbers: 1.2.3, 10.0.0
  VERSION: /^v?\d+\.\d+\.\d+$/i,
  // Time patterns: 12:30:45, 23:59
  TIME: /^\d{1,2}:\d{2}(?::\d{2})?$/,
  // Coordinates
  COORDINATES: /^-?\d+\.\d+,\s*-?\d+\.\d+$/,
};

function detectFalsePositivePattern(text: string): string | null {
  const trimmed = text.trim();

  // ORDER_NUMBER is special - it's a partial match pattern
  // Only reject if the entire input is PRIMARILY an order/reference number
  // (short text with order keyword + digits, no explicit phone prefix)
  if (FALSE_POSITIVE_PATTERNS.ORDER_NUMBER.test(trimmed)) {
    const hasPhonePrefix = /\+\d|\b00\d{2}/.test(trimmed);
    const wordCount = trimmed.split(/\s+/).length;
    // Reject if: no phone prefix, short text (likely just order info)
    if (!hasPhonePrefix && wordCount <= 5) {
      return 'ORDER_NUMBER';
    }
  }

  // Other patterns are exact matches (anchored with ^ and $)
  for (const [name, pattern] of Object.entries(FALSE_POSITIVE_PATTERNS)) {
    if (name === 'ORDER_NUMBER') continue; // Already handled above
    if (pattern.test(trimmed)) {
      return name;
    }
  }

  return null;
}

const WAME_PATTERN = /wa\.me\/(\d+)/gi;
const TEL_PATTERN = /tel:([+\d\s()-]+)/gi;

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
      if (cleaned.length >= 7) {
        candidates.push({
          raw: cleaned,
          source: 'tel',
          hasExplicitPrefix: cleaned.startsWith('+') || cleaned.startsWith('00'),
        });
      }
    }
  }

  return candidates;
}

function extractWithLibphonenumber(text: string, defaultCountry: string): RawCandidate[] {
  const candidates: RawCandidate[] = [];

  try {
    const phoneNumbers = findPhoneNumbersInText(text, defaultCountry as CountryCode);

    for (const result of phoneNumbers) {
      const number = result.number;
      const e164 = number.format('E.164');
      const originalText = text.substring(result.startsAt, result.endsAt);
      const hasExplicitPrefix = originalText.startsWith('+') || originalText.startsWith('00');

      candidates.push({
        raw: e164,
        source: 'libphonenumber',
        hasExplicitPrefix,
      });
    }
  } catch {
    // Fallback handled below
  }

  return candidates;
}

// Fallback regex for edge cases libphonenumber might miss
const PHONE_PATTERN = /(?:\+|00)?[\d\s().-]{7,20}/g;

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

export function extract(text: string, defaultCountry: string = 'US'): RawCandidate[] {
  // Pre-check: Is the entire input a known false positive pattern?
  const falsePositiveType = detectFalsePositivePattern(text);
  if (falsePositiveType) {
    // Return empty - this is not a phone number
    return [];
  }

  // Priority 1: wa.me links (already formatted)
  const wameMatches = extractWaMe(text);
  if (wameMatches.length > 0) return wameMatches;

  // Priority 2: tel: links
  const telMatches = extractTel(text);
  if (telMatches.length > 0) return telMatches;

  // Priority 3: Use libphonenumber's smart extraction
  const libMatches = extractWithLibphonenumber(text, defaultCountry);
  if (libMatches.length > 0) return libMatches;

  // Priority 4: Fallback to regex
  return extractFromText(text);
}
