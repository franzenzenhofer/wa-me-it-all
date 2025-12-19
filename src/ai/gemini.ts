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
  apiKey: string
): Promise<AiSuggestion | null> {
  const candidateSummary = candidates.map((c, i) => ({
    index: i,
    e164: c.e164,
    region: c.region,
    confidence: c.confidence,
  }));

  const prompt = `You are analyzing phone number candidates to determine the most likely correct one.

Inferred user country: ${inferredCountry}

Candidates:
${JSON.stringify(candidateSummary, null, 2)}

Pick the most likely correct phone number. Consider:
1. Valid numbers are better than possible-only
2. Numbers matching the inferred country are more likely for local input
3. Explicit international format (+) is most reliable

Respond with ONLY valid JSON (no markdown):
{"selectedIndex": <number>, "reason": "<brief explanation>"}`;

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
      parsed.selectedIndex < 0 ||
      parsed.selectedIndex >= candidates.length
    ) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}
