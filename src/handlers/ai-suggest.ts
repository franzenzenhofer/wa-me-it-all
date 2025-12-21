import type { Context } from 'hono';
import type { Env, AiSuggestRequest } from '../types';
import { askGemini } from '../ai/gemini';

export async function aiSuggestHandler(c: Context<{ Bindings: Env }>): Promise<Response> {
  if (c.env.AI_ASSIST !== 'true') {
    return c.json({ error: 'AI assist is disabled' }, 403);
  }

  if (!c.env.GEMINI_API_KEY) {
    return c.json({ error: 'AI not configured' }, 503);
  }

  let body: AiSuggestRequest;

  try {
    body = await c.req.json<AiSuggestRequest>();
  } catch {
    return c.json({ error: 'Invalid JSON body' }, 400);
  }

  if (!Array.isArray(body.candidates) || body.candidates.length === 0) {
    return c.json({ error: 'Missing or empty candidates array' }, 400);
  }

  if (!body.inferredCountry || typeof body.inferredCountry !== 'string') {
    return c.json({ error: 'Missing inferredCountry' }, 400);
  }

  const result = await askGemini(
    body.candidates,
    body.inferredCountry,
    c.env.GEMINI_API_KEY,
    body.originalInput
  );

  if (!result) {
    return c.json({ error: 'AI suggestion unavailable' }, 503);
  }

  return c.json(result);
}
