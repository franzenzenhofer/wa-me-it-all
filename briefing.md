## wa-me-it-all.franzai.com — Cloudflare Worker App Spec (mobile-first, “paste anything → WhatsApp chat”)

### One-sentence goal

A fast mobile web app that turns **any pasted phone number (or messy text containing one)** into a **working WhatsApp `wa.me` link**, using Cloudflare Worker capabilities (geo, secrets, caching, validation, AI fallback) to maximize correctness and minimize friction.

---

## Product goals

### Primary goals

1. **Instant WhatsApp link creation**
   User pastes a number (any format) → app outputs a canonical link:
   `https://wa.me/<E164_DIGITS_ONLY>` (+ optional prefilled message).

2. **High-confidence normalization**
   The system should correctly handle the common real-world mess:

   * `+` and `00` international prefixes
   * spaces/dashes/parentheses
   * EU trunk `(0)`
   * extensions `ext/x/#`
   * numbers embedded in paragraphs
   * copied WhatsApp links (`wa.me/…`) and `tel:` links

3. **Zero-friction UX**
   The **country selector is hidden by default** and only appears if the system cannot confidently infer the country for a local-style number.

4. **Worker-powered intelligence**
   Use the Cloudflare environment to:

   * infer location/country without asking (where possible)
   * validate/resolve ambiguous cases
   * optionally ask Gemini (key stored in Worker `.env`) to decide among candidates when uncertain

### Non-goals

* Becoming a full contact manager / CRM
* Sending messages on behalf of the user (no automation beyond opening links)
* Storing phone numbers server-side by default (privacy-first)

---

## Hosting & platform constraints

* Hosted as a **Cloudflare Worker** bound to **`wa-me-it-all.franzai.com`**
* Secrets/API keys stored in Worker environment (`.env` / Wrangler secrets), **never exposed to the client**
* App must be **mobile-first**, single-page experience, fast on slow networks

---

## User experience (mobile-first)

### Core screen

* **Paste box** (supports long text)
* Optional **message field** (prefill WhatsApp chat text)
* Big primary CTA: **Open WhatsApp chat**
* Secondary actions: **Copy link**, **Copy digits**
* Status line: “Confident / Likely / Uncertain / Invalid”
* “Alternates” (only shown when uncertainty exists)

### When the country selector appears

Only show **Country** UI when:

* input does not contain explicit country (`+` / `00`) and isn’t already a usable `wa.me` link, **and**
* inferred country parsing is **not confidently valid** (or multiple plausible interpretations exist)

When it appears, it should:

* default to Worker-inferred country
* show 3–5 most likely countries (based on inference + locale + common dialing contexts) before “All countries”

---

## Worker-first architecture

### High-level components

1. **Edge UI** (HTML/JS/CSS served by Worker)
2. **Worker API** for parsing & decisioning (authoritative)
3. Optional storage for:

   * Rate limiting (Durable Object or KV)
   * Lightweight caching of geo inference (often not needed because CF already provides geo)

### Why server-side parsing now

* More consistent parsing behavior across devices
* Better control of heuristics
* Safe usage of Gemini (API key never reaches browser)
* Easier to add validation and logging controls centrally

---

## Endpoints & responsibilities (no code, just contract)

### `GET /`

Serves the mobile-first UI shell.

### `POST /api/parse`

**Input:** `{ text: string, message?: string, countryOverride?: string }`
**Output (example shape):**

* `status`: `CONFIDENT | LIKELY | UNCERTAIN | INVALID`
* `best`: `{ waLink, e164, digits, reason }`
* `alternates`: array of `{ waLink, e164, digits, reason }`
* `needsCountryPicker`: boolean
* `inferredCountry`: ISO country (e.g., `AT`)
* `debugHints` (optional, disabled by default)

This is the main endpoint: it extracts, normalizes, and selects the best link.

### `POST /api/ai-suggest` (optional / only called when needed)

Used only when status is `UNCERTAIN` and Gemini is enabled.
**Input:** minimal context (no more than needed): extracted candidates, inferred country, raw snippet around the number
**Output:** ranked selection with explanation + confidence.

**Important:** The UI must still present the result as a suggestion and allow the user to choose.

---

## Country inference strategy (Worker “to the max”)

### Inference order

1. **Cloudflare request geolocation** (best default, no permission prompt)
   Use the Worker’s request metadata (`cf` object) / headers to infer country.

2. **Client hint (optional)**
   Browser locale/region can be sent as a hint (e.g., `navigator.language`), used only if CF geo is missing.

3. **Geo-IP external API** (fallback only)
   Only if CF geo is unavailable (rare). Keep it optional and behind config.

### When to prompt for location permission

Ideally **never required**. Only consider explicit geolocation permission if you want city-level nuance, but country-level is typically enough for phone parsing.

---

## Phone extraction & normalization (decision logic)

### Step 1 — Detect existing WhatsApp links

If input contains `wa.me/<digits>`, sanitize digits and treat as a strong candidate.

### Step 2 — Extract phone-like sequences

From messy text, extract:

* the **longest phone-ish run** and/or
* multiple candidates if several numbers are present
  Then score them.

### Step 3 — Identify explicit international prefix

If candidate starts with `+` or `00` → parse as international (no country guess needed).

### Step 4 — National/local parsing

If no explicit country prefix:

* parse using inferred country
* if valid → `LIKELY/CONFIDENT` (depending on strictness)
* if invalid/ambiguous → create alternates using a small shortlist (inferred country + neighboring/common countries + client locale)

### Step 5 — Choose best & alternates

Best guess selection rules:

* Prefer **valid E.164** over “possible”
* Prefer candidates with explicit country prefix
* Prefer candidates that match inferred country when ambiguous
  Always include alternates when uncertainty remains.

### Output rules

* The canonical WhatsApp link is always digits-only: `https://wa.me/<digits>`
* Optional message becomes `?text=<urlencoded>`

---

## Gemini fallback behavior (Worker secrets in `.env`)

### When Gemini is used

Only when:

* parsing is `UNCERTAIN`, **and**
* feature flag `AI_ASSIST=true`, **and**
* a Gemini key exists in Worker env, **and**
* user has opted in (UI toggle), or the product policy says it’s always-on for uncertainty

### What Gemini does (and doesn’t do)

* **Does:** pick among already-generated structured candidates, or recommend a country assumption
* **Does NOT:** invent numbers, scrape, or make outbound contact decisions without showing the user

### Privacy stance

* Default: no AI calls
* AI calls: minimal payload, no storage, no logs of phone numbers

---

## Security, privacy, and compliance

### Data handling

* Do not persist phone numbers by default.
* If you add observability:

  * log only **anonymous counters** and error classes
  * if you must log inputs for debugging, do it behind an admin-only flag and redact digits

### Secrets

* Gemini API key stored as Worker secret (`wrangler secret put …` / `.env` during dev)
* Never returned to client

### Abuse controls

* Rate limit API endpoints (especially `/api/ai-suggest`)
* Consider Cloudflare Turnstile if abuse appears
* Hard payload limits (max input length)

---

## Performance requirements

* First interaction usable within ~1 second on mid-range mobile
* Parsing endpoint target p95 < 150ms at edge (excluding AI)
* AI endpoint is explicitly “secondary” and should never block the basic workflow

---

## Configuration knobs (must be configurable)

* `AI_ASSIST` on/off
* AI confidence threshold (when to call)
* Country shortlist strategy
* Strictness: “valid only” vs “possible allowed”
* Maximum alternates shown (default 4)
* Logging level (off by default)
* External geo-IP fallback provider (optional)

---

## Acceptance criteria (what “done” means)

1. Pasting `+`, `00`, `tel:` and `wa.me/` inputs produces a correct `wa.me/<digits>` link.
2. For local numbers, the app uses Worker-inferred country; **country selector stays hidden** if result is confident.
3. If uncertain, the UI shows alternates + reveals country selector.
4. Gemini (when enabled) only runs on uncertain cases and never exposes the key to the client.
5. Deployed on Cloudflare Worker and reachable at **wa-me-it-all.franzai.com**.

---

If you want, I can also write a **one-page “PRD-style” version** (Problem → Users → User stories → UX wireframe notes → API contracts → rollout plan), still without code, so it’s ready to hand to an engineer.
