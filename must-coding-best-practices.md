Here’s a **coding-standards checklist** that fits a small, mobile-first, Cloudflare-hosted “paste → wa.me” app. No code, just rules you can hand to anyone implementing it.

## Core principles (your must-haves)

1. **KISS**: simplest thing that works; no clever parsing hacks if a library solves it.
2. **DRY**: centralize logic (parsing, normalization, link building) so it exists once.
3. **Modular**: separate “extract → parse → decide → render” into distinct modules/functions.
4. **Small files**: **no code file > 75 lines** (split by responsibility, not by whim).
5. **Configurability first**: defaults (country order, geo providers, feature flags, AI usage) live in config—not scattered literals.

## 25 best-practice standards for this app

6. **Single source of truth for “canonical number”**
   Internally represent phone as `{e164, digitsOnly, region, confidence}` and never re-derive inconsistently.

7. **Deterministic outcomes**
   Same input + same config must yield the same “best guess” every time (no randomness).

8. **Progressive enhancement**
   App works offline-ish / without permissions; geolocation, geo-IP, and AI are optional layers.

9. **Permission-minimizing UX**
   Never ask for location permission on load. Ask only when needed (local number + low confidence).

10. **Graceful degradation**
    If geo-IP fails, fall back to browser locale. If AI fails, show alternates. No dead ends.

11. **Explicit confidence states**
    Standardize: `CONFIDENT / LIKELY / UNCERTAIN / INVALID`. UI and logic use the same enum.

12. **Zero-trust input handling**
    Treat pasted text as hostile: sanitize, limit length, and never interpolate raw input into HTML.

13. **No silent network calls**
    Do not call geo-IP or Gemini until user action requires it (or at least a clearly communicated setting).

14. **Strict privacy boundary**
    Phone numbers must not be logged, analytics’d, or sent to third parties unless user opted in.

15. **Feature flags**
    Everything “extra” behind toggles: AI assist, geo-IP provider, advanced extraction, multi-number detection.

16. **Provider abstraction**
    Geo-IP and AI are interfaces (e.g., `GeoProvider`, `AiHelper`) so you can swap vendors without rewrites.

17. **Config validation on startup**
    Validate config (domain, providers enabled, limits, allowed regions) and fail fast with a clear error screen.

18. **Clear error taxonomy**
    Standard errors: `NoNumberFound`, `ParseFailed`, `Ambiguous`, `NetworkUnavailable`, `PermissionDenied`.

19. **User-visible fallbacks**
    When ambiguous, always show top alternatives (and why) rather than forcing guesswork.

20. **No blocking UI**
    Use non-blocking interactions: spinner states for geo-IP/AI; never freeze typing/paste.

21. **Idempotent actions**
    “Build link” should be safe to press repeatedly; “Open” should open exactly what’s shown.

22. **A11y-first**
    Large tap targets, proper focus states, ARIA labels, high contrast, readable font sizing, keyboard support.

23. **Mobile performance budget**
    Keep initial bundle tiny; avoid heavy dependencies; lazy-load optional AI logic.

24. **Edge-safe networking**
    Timeouts and retries are bounded. Never infinite retry loops. Show “Try again” explicitly.

25. **Rate-limit awareness**
    Cache geo-IP results (per session) and debounce requests. Respect free-tier quotas.

26. **Testing philosophy: “inputs from hell”**
    Maintain a shared test corpus of ugly real-world phone formats and ensure parsing stays stable.

27. **Snapshot testing for decisions**
    Given input + inferred region, the app’s chosen “best” and alternates must match expected snapshots.

28. **Strict linting + formatting**
    Enforced via CI: consistent formatting, no unused vars, no implicit any, no floating promises.

29. **Type-driven design**
    Use types/interfaces for NumberCandidate, ParseResult, and AppState to prevent glue-code bugs.

30. **No magic numbers**
    Length cutoffs, retry counts, timeout ms, max candidates—all are named config constants.

31. **One responsibility per module**
    E.g., extraction module doesn’t touch UI; UI module doesn’t parse; worker routing doesn’t do business logic.

32. **Separation of “domain logic” from “view”**
    Domain functions are pure and testable; UI only renders state + wires events.

33. **Explicit state machine**
    States like `Idle → Extracted → Parsed → Resolved → Ready` and `Error` states; no ad-hoc booleans.

34. **Immutable state updates**
    Avoid mutating shared objects; state transitions create new state (reduces UI weirdness).

35. **Security headers & CSP mindset**
    Cloudflare-hosted: use CSP, no inline script injection paths, lock down external origins (geo-IP/AI).

---

## A simple “definition of done” for reviews

* No file exceeds **75 lines**
* Config drives behavior (providers, toggles, defaults)
* Works with **no permissions** and **no network**
* Shows selector **only when needed**
* Never logs phone numbers
* Test corpus covers 50+ messy inputs
* CI enforces formatting, linting, and tests

If you want, I can turn this into a short **team “Engineering Standards” doc** with severity labels (Must/Should/Nice) and a PR checklist tailored to Cloudflare Workers + mobile web.
