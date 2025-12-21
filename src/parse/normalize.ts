import {
  parsePhoneNumber,
  isValidPhoneNumber,
  isPossiblePhoneNumber,
  getNumberType,
  getCountryCallingCode,
  type CountryCode,
} from 'libphonenumber-js';
import type { NumberCandidate, ConfidenceLevel } from '../types';
import type { RawCandidate } from './extract';
import { UNKNOWN_COUNTRY, COMMON_COUNTRIES } from '../config';

// Phone types that work with WhatsApp
const WHATSAPP_COMPATIBLE_TYPES = ['MOBILE', 'FIXED_LINE_OR_MOBILE'];

function convertOOPrefix(raw: string, inferredCountry: string): string {
  // Standard 00 prefix → +
  if (raw.startsWith('00')) {
    return '+' + raw.slice(2);
  }

  // Single 0 + country code (e.g., "043..." → "+43...")
  // Only convert if:
  // 1. Number is long enough (12+ digits)
  // 2. The country code matches the INFERRED country (respect user's choice)
  if (raw.startsWith('0') && !raw.startsWith('00') && raw.length >= 12) {
    const afterZero = raw.slice(1);

    // Get the calling code for the inferred country
    let inferredCode: string | undefined;
    try {
      inferredCode = getCountryCallingCode(inferredCountry as CountryCode);
    } catch {
      inferredCode = undefined;
    }

    // Only convert if it matches the inferred country's code
    if (inferredCode && afterZero.startsWith(inferredCode) && afterZero.length >= inferredCode.length + 6) {
      return '+' + afterZero;
    }
  }

  return raw;
}

function getPhoneType(phoneNumber: string, country: CountryCode): string | undefined {
  try {
    return getNumberType(phoneNumber, country);
  } catch {
    return undefined;
  }
}

function determineConfidence(
  region: string,
  inferredCountry: string,
  hasExplicitPrefix: boolean,
  isValid: boolean,
  isPossible: boolean,
  phoneType: string | undefined,
  source: string,
  e164Length: number
): ConfidenceLevel {
  // E.164 max is 15 digits - reject longer numbers
  if (!isPossible || e164Length > 15) return 'INVALID';
  if (!isValid) return 'UNCERTAIN';

  // wa.me and libphonenumber sources are pre-validated
  if (source === 'wa.me' || source === 'libphonenumber') return 'CONFIDENT';

  // Explicit + or 00 prefix = high confidence
  if (hasExplicitPrefix) return 'CONFIDENT';

  // Mobile numbers in matching country = likely
  if (region === inferredCountry) {
    if (phoneType && WHATSAPP_COMPATIBLE_TYPES.includes(phoneType)) {
      return 'CONFIDENT';
    }
    return 'LIKELY';
  }

  return 'UNCERTAIN';
}

function formatPhoneType(phoneType: string | undefined): string {
  if (!phoneType) return '';

  const typeMap: Record<string, string> = {
    'MOBILE': 'Mobile',
    'FIXED_LINE': 'Landline',
    'FIXED_LINE_OR_MOBILE': 'Mobile/Landline',
    'TOLL_FREE': 'Toll-free',
    'PREMIUM_RATE': 'Premium',
    'SHARED_COST': 'Shared cost',
    'VOIP': 'VoIP',
    'PERSONAL_NUMBER': 'Personal',
    'PAGER': 'Pager',
    'UAN': 'UAN',
    'VOICEMAIL': 'Voicemail',
  };

  return typeMap[phoneType] ?? phoneType;
}

function getReason(
  confidence: ConfidenceLevel,
  region: string,
  hasExplicitPrefix: boolean,
  phoneType: string | undefined,
  source: string
): string {
  const typeStr = formatPhoneType(phoneType);
  const typeInfo = typeStr ? ` (${typeStr})` : '';

  if (source === 'wa.me') {
    return `From wa.me link${typeInfo}`;
  }

  switch (confidence) {
    case 'CONFIDENT':
      if (hasExplicitPrefix) {
        return `International format for ${region}${typeInfo}`;
      }
      return `Valid ${region} number${typeInfo}`;
    case 'LIKELY':
      return `${region} number${typeInfo}`;
    case 'UNCERTAIN':
      return `Multiple interpretations possible${typeInfo}`;
    case 'INVALID':
      return `Not a valid phone number`;
  }
}

export function normalize(
  candidate: RawCandidate,
  inferredCountry: string
): NumberCandidate | null {
  const withPrefix = convertOOPrefix(candidate.raw, inferredCountry);

  try {
    const parsed = parsePhoneNumber(withPrefix, inferredCountry as CountryCode);
    if (!parsed) return null;

    const e164 = parsed.format('E.164');
    const region = parsed.country ?? inferredCountry;
    const isValid = isValidPhoneNumber(withPrefix, inferredCountry as CountryCode);
    const isPossible = isPossiblePhoneNumber(withPrefix, inferredCountry as CountryCode);
    const phoneType = getPhoneType(withPrefix, inferredCountry as CountryCode);

    const digitsOnly = e164.replace(/\D/g, '');
    const confidence = determineConfidence(
      region,
      inferredCountry,
      candidate.hasExplicitPrefix,
      isValid,
      isPossible,
      phoneType,
      candidate.source,
      digitsOnly.length
    );

    return {
      e164,
      digitsOnly: e164.replace(/\D/g, ''),
      region,
      confidence,
      reason: getReason(confidence, region, candidate.hasExplicitPrefix, phoneType, candidate.source),
    };
  } catch {
    return null;
  }
}

export function normalizeAll(
  candidates: RawCandidate[],
  inferredCountry: string
): NumberCandidate[] {
  const results: NumberCandidate[] = [];

  // If country is unknown, try parsing with multiple common countries
  if (inferredCountry === UNKNOWN_COUNTRY) {
    for (const candidate of candidates) {
      // If it has explicit prefix (+), parse without country context
      if (candidate.hasExplicitPrefix) {
        const normalized = normalize(candidate, 'US'); // US as fallback for parsing
        if (normalized) {
          // Mark as uncertain since country is unknown
          normalized.confidence = normalized.confidence === 'INVALID' ? 'INVALID' : 'UNCERTAIN';
          normalized.reason = `${normalized.region} number (verify country)`;
          results.push(normalized);
        }
      } else {
        // Try each common country and collect valid interpretations
        for (const country of COMMON_COUNTRIES) {
          const normalized = normalize(candidate, country);
          if (normalized && normalized.confidence !== 'INVALID') {
            normalized.confidence = 'UNCERTAIN';
            normalized.reason = `Could be ${normalized.region} number`;
            results.push(normalized);
          }
        }
      }
    }
  } else {
    // Normal case: use inferred country
    for (const candidate of candidates) {
      const normalized = normalize(candidate, inferredCountry);
      if (normalized) {
        results.push(normalized);
      }
    }
  }

  // Deduplicate by e164
  const seen = new Set<string>();
  return results.filter((c) => {
    if (seen.has(c.e164)) return false;
    seen.add(c.e164);
    return true;
  });
}
