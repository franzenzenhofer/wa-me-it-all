import {
  parsePhoneNumber,
  isValidPhoneNumber,
  isPossiblePhoneNumber,
  type CountryCode,
} from 'libphonenumber-js';
import type { NumberCandidate, ConfidenceLevel } from '../types';
import type { RawCandidate } from './extract';

function convertOOPrefix(raw: string): string {
  if (raw.startsWith('00')) {
    return '+' + raw.slice(2);
  }
  return raw;
}

function determineConfidence(
  _e164: string,
  region: string,
  inferredCountry: string,
  hasExplicitPrefix: boolean,
  isValid: boolean,
  isPossible: boolean
): ConfidenceLevel {
  if (!isPossible) return 'INVALID';
  if (!isValid) return 'UNCERTAIN';
  if (hasExplicitPrefix) return 'CONFIDENT';
  if (region === inferredCountry) return 'LIKELY';
  return 'UNCERTAIN';
}

function getReason(
  confidence: ConfidenceLevel,
  region: string,
  hasExplicitPrefix: boolean
): string {
  switch (confidence) {
    case 'CONFIDENT':
      return hasExplicitPrefix
        ? `Explicit international format for ${region}`
        : `Valid number for ${region}`;
    case 'LIKELY':
      return `Parsed as ${region} number based on location`;
    case 'UNCERTAIN':
      return `Multiple interpretations possible`;
    case 'INVALID':
      return `Not a valid phone number`;
  }
}

export function normalize(
  candidate: RawCandidate,
  inferredCountry: string
): NumberCandidate | null {
  const withPrefix = convertOOPrefix(candidate.raw);

  try {
    const parsed = parsePhoneNumber(withPrefix, inferredCountry as CountryCode);
    if (!parsed) return null;

    const e164 = parsed.format('E.164');
    const region = parsed.country ?? inferredCountry;
    const isValid = isValidPhoneNumber(withPrefix, inferredCountry as CountryCode);
    const isPossible = isPossiblePhoneNumber(withPrefix, inferredCountry as CountryCode);

    const confidence = determineConfidence(
      e164,
      region,
      inferredCountry,
      candidate.hasExplicitPrefix,
      isValid,
      isPossible
    );

    return {
      e164,
      digitsOnly: e164.replace(/\D/g, ''),
      region,
      confidence,
      reason: getReason(confidence, region, candidate.hasExplicitPrefix),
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

  for (const candidate of candidates) {
    const normalized = normalize(candidate, inferredCountry);
    if (normalized) {
      results.push(normalized);
    }
  }

  const seen = new Set<string>();
  return results.filter((c) => {
    if (seen.has(c.e164)) return false;
    seen.add(c.e164);
    return true;
  });
}
