export const CONFIG = {
  DEFAULT_COUNTRY: 'US',
  DEFAULT_MAX_INPUT_LENGTH: 10000,
  DEFAULT_MAX_ALTERNATES: 4,

  GEMINI_URL: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent',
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
  // Europe
  AT: 'Austria', DE: 'Germany', CH: 'Switzerland', GB: 'United Kingdom',
  FR: 'France', IT: 'Italy', ES: 'Spain', PT: 'Portugal', NL: 'Netherlands',
  BE: 'Belgium', LU: 'Luxembourg', IE: 'Ireland', PL: 'Poland', CZ: 'Czechia',
  HU: 'Hungary', SK: 'Slovakia', SI: 'Slovenia', HR: 'Croatia', RS: 'Serbia',
  RO: 'Romania', BG: 'Bulgaria', GR: 'Greece', SE: 'Sweden', NO: 'Norway',
  DK: 'Denmark', FI: 'Finland', EE: 'Estonia', LV: 'Latvia', LT: 'Lithuania',
  UA: 'Ukraine', BY: 'Belarus', RU: 'Russia', TR: 'Turkey',
  // Americas
  US: 'United States', CA: 'Canada', MX: 'Mexico', BR: 'Brazil', AR: 'Argentina',
  CO: 'Colombia', CL: 'Chile', PE: 'Peru', VE: 'Venezuela', EC: 'Ecuador',
  // Asia Pacific
  CN: 'China', JP: 'Japan', KR: 'South Korea', IN: 'India', ID: 'Indonesia',
  TH: 'Thailand', VN: 'Vietnam', PH: 'Philippines', MY: 'Malaysia', SG: 'Singapore',
  AU: 'Australia', NZ: 'New Zealand', PK: 'Pakistan', BD: 'Bangladesh',
  // Middle East / Africa
  SA: 'Saudi Arabia', AE: 'UAE', IL: 'Israel', EG: 'Egypt', ZA: 'South Africa',
  NG: 'Nigeria', KE: 'Kenya', MA: 'Morocco',
};

export const UNKNOWN_COUNTRY = '??';

export const COMMON_COUNTRIES = ['AT', 'DE', 'CH', 'US', 'GB', 'FR', 'IT', 'ES'];
