import { CONFIG } from '../config';
import type { NumberCandidate, AiSuggestion } from '../types';

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
}

export async function askGemini(
  candidates: NumberCandidate[],
  inferredCountry: string,
  apiKey: string,
  originalInput?: string
): Promise<AiSuggestion | null> {
  const candidateSummary = candidates.map((c, i) => ({
    index: i,
    e164: c.e164,
    region: c.region,
    confidence: c.confidence,
  }));

  const prompt = `Analyze if this input is actually a phone number or something else (IP address, order number, date, etc).

Original input: "${originalInput || 'unknown'}"
Inferred country: ${inferredCountry}

Candidates extracted:
${JSON.stringify(candidateSummary, null, 2)}

IMPORTANT: If the input is NOT a phone number (like IP addresses, order numbers, dates, random digits), respond with selectedIndex: -1

If it IS a phone number, pick the best candidate considering:
1. Valid numbers over possible-only
2. Numbers matching inferred country for local input
3. Explicit + prefix is most reliable

Respond with ONLY valid JSON:
{"selectedIndex": <number or -1 if not a phone>, "reason": "<brief explanation>"}`;

  try {
    const response = await fetch(`${CONFIG.GEMINI_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 100,
        },
      }),
      signal: AbortSignal.timeout(CONFIG.GEMINI_TIMEOUT_MS),
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as GeminiResponse;
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;

    const cleaned = text.replace(/```json\n?|\n?```/g, '').trim();
    const parsed = JSON.parse(cleaned) as AiSuggestion;

    if (
      typeof parsed.selectedIndex !== 'number' ||
      parsed.selectedIndex < -1 ||
      parsed.selectedIndex >= candidates.length
    ) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}
