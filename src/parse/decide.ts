import type { NumberCandidate, ParseResult, LinkResult, ConfidenceLevel } from '../types';

const CONFIDENCE_SCORE: Record<ConfidenceLevel, number> = {
  CONFIDENT: 4,
  LIKELY: 3,
  UNCERTAIN: 2,
  INVALID: 1,
};

function scoreCandidate(candidate: NumberCandidate, inferredCountry: string): number {
  let score = CONFIDENCE_SCORE[candidate.confidence];
  if (candidate.region === inferredCountry) score += 1;
  return score;
}

function toLink(candidate: NumberCandidate): LinkResult {
  return {
    waLink: `https://wa.me/${candidate.digitsOnly}`,
    e164: candidate.e164,
    digits: candidate.digitsOnly,
    reason: candidate.reason,
  };
}

function determineOverallStatus(candidates: NumberCandidate[]): ConfidenceLevel {
  if (candidates.length === 0) return 'INVALID';

  const best = candidates[0];
  if (!best) return 'INVALID';

  if (best.confidence === 'CONFIDENT') return 'CONFIDENT';
  if (best.confidence === 'LIKELY' && candidates.length === 1) return 'LIKELY';
  if (candidates.length > 1) return 'UNCERTAIN';

  return best.confidence;
}

export function decide(
  candidates: NumberCandidate[],
  inferredCountry: string,
  maxAlternates: number
): ParseResult {
  if (candidates.length === 0) {
    return {
      status: 'INVALID',
      best: null,
      alternates: [],
      needsCountryPicker: false,
      inferredCountry,
    };
  }

  const sorted = [...candidates].sort(
    (a, b) => scoreCandidate(b, inferredCountry) - scoreCandidate(a, inferredCountry)
  );

  const best = sorted[0];
  if (!best) {
    return {
      status: 'INVALID',
      best: null,
      alternates: [],
      needsCountryPicker: false,
      inferredCountry,
    };
  }

  const alternates = sorted.slice(1, maxAlternates + 1).map(toLink);
  const status = determineOverallStatus(sorted);
  const needsCountryPicker =
    status === 'UNCERTAIN' || (status === 'LIKELY' && alternates.length > 0);

  return {
    status,
    best: toLink(best),
    alternates,
    needsCountryPicker,
    inferredCountry,
  };
}
