import { describe, it, expect } from 'vitest';
import { extract } from '../src/parse/extract';
import { normalizeAll } from '../src/parse/normalize';
import { decide } from '../src/parse/decide';
import type { ConfidenceLevel } from '../src/types';
import testCases from './fixtures/phone-inputs.json';

interface TestCase {
  input: string;
  country: string;
  expected: {
    status: ConfidenceLevel;
    e164?: string;
  };
  note?: string;
}

function parseInput(text: string, country: string) {
  const rawCandidates = extract(text, country);
  const normalized = normalizeAll(rawCandidates, country);
  return decide(normalized, country, 4);
}

describe('Phone Parsing', () => {
  describe('Extract', () => {
    it('should extract wa.me links', () => {
      const result = extract('wa.me/436601234567');
      expect(result).toHaveLength(1);
      expect(result[0]?.raw).toBe('+436601234567');
      expect(result[0]?.source).toBe('wa.me');
    });

    it('should extract tel: links', () => {
      const result = extract('tel:+436601234567');
      expect(result).toHaveLength(1);
      expect(result[0]?.source).toBe('tel');
    });

    it('should extract phone numbers from text', () => {
      const result = extract('Call me at +43 660 123 4567');
      expect(result.length).toBeGreaterThan(0);
    });

    it('should return empty for non-phone text', () => {
      const result = extract('hello world');
      expect(result).toHaveLength(0);
    });
  });

  describe('Normalize', () => {
    it('should convert 00 prefix to +', () => {
      const raw = [{ raw: '0043660123456', source: 'text' as const, hasExplicitPrefix: true }];
      const result = normalizeAll(raw, 'AT');
      expect(result[0]?.e164).toMatch(/^\+43/);
    });

    it('should parse national numbers with inferred country', () => {
      const raw = [{ raw: '0660123456', source: 'text' as const, hasExplicitPrefix: false }];
      const result = normalizeAll(raw, 'AT');
      expect(result[0]?.region).toBe('AT');
    });

    it('should deduplicate identical e164 results', () => {
      const raw = [
        { raw: '+436601234567', source: 'text' as const, hasExplicitPrefix: true },
        { raw: '00436601234567', source: 'text' as const, hasExplicitPrefix: true },
      ];
      const result = normalizeAll(raw, 'AT');
      expect(result).toHaveLength(1);
    });
  });

  describe('Decide', () => {
    it('should return INVALID for empty candidates', () => {
      const result = decide([], 'AT', 4);
      expect(result.status).toBe('INVALID');
      expect(result.best).toBeNull();
    });

    it('should set needsCountryPicker for uncertain results', () => {
      const candidates = [
        { e164: '+11234567890', digitsOnly: '11234567890', region: 'US', confidence: 'UNCERTAIN' as const, reason: 'test' },
        { e164: '+441234567890', digitsOnly: '441234567890', region: 'GB', confidence: 'UNCERTAIN' as const, reason: 'test' },
      ];
      const result = decide(candidates, 'US', 4);
      expect(result.needsCountryPicker).toBe(true);
    });

    it('should not need country picker for confident results', () => {
      const candidates = [
        { e164: '+436601234567', digitsOnly: '436601234567', region: 'AT', confidence: 'CONFIDENT' as const, reason: 'test' },
      ];
      const result = decide(candidates, 'AT', 4);
      expect(result.needsCountryPicker).toBe(false);
    });
  });

  describe('Integration - Test Corpus', () => {
    const typedCases = testCases as TestCase[];

    for (const testCase of typedCases) {
      const description = testCase.note
        ? `${testCase.input.substring(0, 30)}... (${testCase.note})`
        : testCase.input.substring(0, 50);

      it(`should handle: ${description}`, () => {
        const result = parseInput(testCase.input, testCase.country);

        expect(result.status).toBe(testCase.expected.status);

        if (testCase.expected.e164 && result.best) {
          expect(result.best.e164).toBe(testCase.expected.e164);
        }
      });
    }
  });

  describe('wa.me Link Generation', () => {
    it('should generate correct wa.me links', () => {
      const result = parseInput('+43 660 123 4567', 'AT');
      expect(result.best?.waLink).toBe('https://wa.me/436601234567');
    });

    it('should only include digits in wa.me link', () => {
      const result = parseInput('+43 660 123 4567', 'AT');
      expect(result.best?.waLink).toMatch(/^https:\/\/wa\.me\/\d+$/);
    });
  });
});
