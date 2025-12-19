export const CONFIG = {
  DEFAULT_COUNTRY: 'US',
  DEFAULT_MAX_INPUT_LENGTH: 10000,
  DEFAULT_MAX_ALTERNATES: 4,

  GEMINI_URL: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent',
  GEMINI_TIMEOUT_MS: 5000,

  RATE_LIMIT_PARSE_PER_MIN: 60,
  RATE_LIMIT_AI_PER_MIN: 10,

  CONFIDENCE_COLORS: {
    CONFIDENT: '#22c55e',
    LIKELY: '#eab308',
    UNCERTAIN: '#f97316',
    INVALID: '#ef4444',
  },
} as const;

export const COUNTRY_NAMES: Record<string, string> = {
  AT: 'Austria',
  DE: 'Germany',
  CH: 'Switzerland',
  US: 'United States',
  GB: 'United Kingdom',
  FR: 'France',
  IT: 'Italy',
  ES: 'Spain',
  NL: 'Netherlands',
  BE: 'Belgium',
  PL: 'Poland',
  CZ: 'Czech Republic',
  HU: 'Hungary',
  SK: 'Slovakia',
  SI: 'Slovenia',
};

export const COMMON_COUNTRIES = ['AT', 'DE', 'CH', 'US', 'GB', 'FR', 'IT', 'ES'];
