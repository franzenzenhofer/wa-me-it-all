# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**wa-me-it-all** is a mobile-first Cloudflare Worker app that converts any pasted phone number (or messy text containing one) into a working WhatsApp `wa.me` link.

**Domain:** `wa-me-it-all.franzai.com`

## Tech Stack

- **Runtime:** Cloudflare Workers
- **Language:** TypeScript (strict mode)
- **Deployment:** Wrangler CLI
- **AI Fallback:** Google Gemini (API key in Worker secrets)

## Commands

```bash
# Development
npm install              # Install dependencies
npm run dev              # Local dev server (wrangler dev)
npm run typecheck        # TypeScript check
npm run lint             # Run linter
npm run test             # Run tests

# Deployment
wrangler deploy          # Deploy to Cloudflare
wrangler secret put GEMINI_API_KEY  # Set Gemini API secret
```

## Architecture

### Worker-First Design

```
Client (HTML/JS) → Worker API → Response
                      ↓
              [CF Geo Headers]
                      ↓
              [Gemini AI - optional fallback]
```

### API Endpoints

- `GET /` — Serves mobile-first UI shell
- `POST /api/parse` — Main parsing endpoint (extract, normalize, select best link)
- `POST /api/ai-suggest` — Optional AI disambiguation (only for UNCERTAIN cases)

### Module Structure (target)

```
src/
├── index.ts           # Worker entry, routing
├── ui/                # HTML/CSS/JS served to client
├── parse/             # Phone extraction & normalization
│   ├── extract.ts     # Extract phone-like sequences from text
│   ├── normalize.ts   # E.164 normalization
│   └── decide.ts      # Best guess selection logic
├── geo/               # Country inference
├── ai/                # Gemini integration (optional)
└── config.ts          # All configurable defaults
```

### Core Types

```typescript
interface NumberCandidate {
  e164: string;
  digitsOnly: string;
  region: string;
  confidence: 'CONFIDENT' | 'LIKELY' | 'UNCERTAIN' | 'INVALID';
}

interface ParseResult {
  status: 'CONFIDENT' | 'LIKELY' | 'UNCERTAIN' | 'INVALID';
  best: { waLink: string; e164: string; digits: string; reason: string };
  alternates: Array<{ waLink: string; e164: string; digits: string; reason: string }>;
  needsCountryPicker: boolean;
  inferredCountry: string;
}
```

## Coding Standards

### File Size
- **Max 75 lines per file** — split by responsibility

### State Machine
Use explicit states: `Idle → Extracted → Parsed → Resolved → Ready | Error`

### Confidence Levels
Standardize across UI and logic: `CONFIDENT | LIKELY | UNCERTAIN | INVALID`

### Provider Abstraction
Geo-IP and AI are interfaces (`GeoProvider`, `AiHelper`) for vendor swapping.

### Error Types
Standard errors: `NoNumberFound`, `ParseFailed`, `Ambiguous`, `NetworkUnavailable`, `PermissionDenied`

## Key Behaviors

### Country Inference (in order)
1. Cloudflare `cf` request object (best, no permission needed)
2. Client `navigator.language` hint
3. External geo-IP API (fallback, rarely needed)

### Country Selector
Hidden by default. Only appears when:
- Input lacks explicit country code (`+` or `00`)
- AND inferred parsing is not confident

### Gemini AI Usage
Only called when:
- Status is `UNCERTAIN`
- `AI_ASSIST=true` feature flag
- User opted in (or policy says always-on for uncertainty)
- Gemini key exists in Worker env

AI picks among pre-generated candidates — never invents numbers.

## Configuration Knobs

All in `config.ts`:
- `AI_ASSIST` — on/off
- AI confidence threshold
- Country shortlist strategy
- Strictness: "valid only" vs "possible allowed"
- Max alternates (default 4)
- Logging level (off by default)
- External geo-IP fallback provider

## Testing

Maintain a test corpus of 50+ "ugly real-world phone formats":
- `+` and `00` international prefixes
- Spaces, dashes, parentheses
- EU trunk `(0)`
- Extensions `ext/x/#`
- Embedded in paragraphs
- Existing `wa.me/` and `tel:` links

Use snapshot testing: same input + inferred region → same best/alternates.

## Security & Privacy

- Phone numbers are **never logged** or persisted
- Gemini API key stays in Worker secrets (never sent to client)
- Sanitize/limit input length
- Rate limit API endpoints (especially `/api/ai-suggest`)
- CSP headers, no inline script injection
