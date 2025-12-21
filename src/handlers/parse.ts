import type { Context } from 'hono';
import type { Env, ParseRequest, ParseResult } from '../types';
import { CONFIG } from '../config';
import { inferCountry } from '../geo/infer';
import { extract } from '../parse/extract';
import { normalizeAll } from '../parse/normalize';
import { decide } from '../parse/decide';

function sanitizeInput(text: string): string {
  return text
    .replace(/[<>]/g, '')
    .trim();
}

export async function parseHandler(c: Context<{ Bindings: Env }>): Promise<Response> {
  let body: ParseRequest;

  try {
    body = await c.req.json<ParseRequest>();
  } catch {
    return c.json({ error: 'Invalid JSON body' }, 400);
  }

  if (!body.text || typeof body.text !== 'string') {
    return c.json({ error: 'Missing or invalid "text" field' }, 400);
  }

  const maxLen = parseInt(c.env.MAX_INPUT_LENGTH) || CONFIG.DEFAULT_MAX_INPUT_LENGTH;
  if (body.text.length > maxLen) {
    return c.json({ error: `Input exceeds ${maxLen} characters` }, 400);
  }

  const sanitized = sanitizeInput(body.text);
  const inferredCountry = body.countryOverride ?? inferCountry(c.req.raw);
  const maxAlternates = parseInt(c.env.MAX_ALTERNATES) || CONFIG.DEFAULT_MAX_ALTERNATES;

  const rawCandidates = extract(sanitized, inferredCountry);
  const normalized = normalizeAll(rawCandidates, inferredCountry);
  const result: ParseResult = decide(normalized, inferredCountry, maxAlternates);

  if (body.message && result.best) {
    result.best.waLink += `?text=${encodeURIComponent(body.message)}`;
  }

  return c.json(result);
}
