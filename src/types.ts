export type ConfidenceLevel = 'CONFIDENT' | 'LIKELY' | 'UNCERTAIN' | 'INVALID';

export interface NumberCandidate {
  e164: string;
  digitsOnly: string;
  region: string;
  confidence: ConfidenceLevel;
  reason: string;
}

export interface LinkResult {
  waLink: string;
  e164: string;
  digits: string;
  reason: string;
}

export interface ParseResult {
  status: ConfidenceLevel;
  best: LinkResult | null;
  alternates: LinkResult[];
  needsCountryPicker: boolean;
  inferredCountry: string;
}

export interface ParseRequest {
  text: string;
  message?: string;
  countryOverride?: string;
}

export interface AiSuggestRequest {
  candidates: NumberCandidate[];
  inferredCountry: string;
  originalInput?: string;
}

export interface AiSuggestion {
  selectedIndex: number;
  reason: string;
}

export interface Env {
  GEMINI_API_KEY: string;
  AI_ASSIST: string;
  MAX_INPUT_LENGTH: string;
  MAX_ALTERNATES: string;
}
