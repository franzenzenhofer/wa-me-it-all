#!/usr/bin/env node

/**
 * E2E tests for wa-me-it-all
 * Tests the live deployed endpoint
 */

const BASE_URL = 'https://wa-me-it-all.franzai.com';

const tests = [
  // Basic health and page checks
  {
    name: 'Health check',
    method: 'GET',
    path: '/health',
    expectedStatus: 200,
    validate: (data) => data.status === 'ok',
  },
  {
    name: 'HTML page loads with all elements',
    method: 'GET',
    path: '/',
    expectedStatus: 200,
    validateRaw: (text) =>
      text.includes('wa.me it all') &&
      text.includes('WhatsApp') &&
      text.includes('<textarea') &&
      text.includes('feedback-section') &&
      text.includes('result-section') &&
      text.includes('country-picker') &&
      text.includes('install-section') &&
      text.includes('install-btn'),
  },

  // Austrian numbers
  {
    name: 'Parse Austrian number with + prefix',
    method: 'POST',
    path: '/api/parse',
    body: { text: '+43 660 123 4567' },
    expectedStatus: 200,
    validate: (data) =>
      data.status === 'CONFIDENT' &&
      data.best?.waLink === 'https://wa.me/436601234567' &&
      data.best?.e164 === '+436601234567',
  },
  {
    name: 'Parse Austrian number with 00 prefix',
    method: 'POST',
    path: '/api/parse',
    body: { text: '0043 660 1234567' },
    expectedStatus: 200,
    validate: (data) =>
      data.status === 'CONFIDENT' &&
      data.best?.e164 === '+436601234567',
  },
  {
    name: 'Parse Austrian local number',
    method: 'POST',
    path: '/api/parse',
    body: { text: '0660 123 4567', countryOverride: 'AT' },
    expectedStatus: 200,
    validate: (data) =>
      data.status === 'CONFIDENT' &&
      data.best?.e164 === '+436601234567',
  },

  // German numbers
  {
    name: 'Parse German number with + prefix',
    method: 'POST',
    path: '/api/parse',
    body: { text: '+49 170 1234567' },
    expectedStatus: 200,
    validate: (data) =>
      data.status === 'CONFIDENT' &&
      data.best?.e164 === '+491701234567',
  },
  {
    name: 'Parse German number with 00 prefix',
    method: 'POST',
    path: '/api/parse',
    body: { text: '0049 170 1234567' },
    expectedStatus: 200,
    validate: (data) =>
      data.status === 'CONFIDENT' &&
      data.best?.e164 === '+491701234567',
  },

  // Swiss numbers
  {
    name: 'Parse Swiss number',
    method: 'POST',
    path: '/api/parse',
    body: { text: '+41 79 123 45 67' },
    expectedStatus: 200,
    validate: (data) =>
      data.status === 'CONFIDENT' &&
      data.best?.e164 === '+41791234567',
  },

  // US numbers
  {
    name: 'Parse US number',
    method: 'POST',
    path: '/api/parse',
    body: { text: '+1 212 555 1234' },
    expectedStatus: 200,
    validate: (data) =>
      data.status === 'CONFIDENT' &&
      data.best?.e164 === '+12125551234',
  },

  // wa.me and tel: links
  {
    name: 'Parse wa.me link',
    method: 'POST',
    path: '/api/parse',
    body: { text: 'wa.me/436601234567' },
    expectedStatus: 200,
    validate: (data) =>
      data.status === 'CONFIDENT' &&
      data.best?.waLink === 'https://wa.me/436601234567',
  },
  {
    name: 'Parse https wa.me link',
    method: 'POST',
    path: '/api/parse',
    body: { text: 'https://wa.me/491701234567' },
    expectedStatus: 200,
    validate: (data) =>
      data.status === 'CONFIDENT' &&
      data.best?.e164 === '+491701234567',
  },
  {
    name: 'Parse tel: link',
    method: 'POST',
    path: '/api/parse',
    body: { text: 'tel:+436601234567' },
    expectedStatus: 200,
    validate: (data) =>
      data.status === 'CONFIDENT' &&
      data.best?.e164 === '+436601234567',
  },

  // Message parameter
  {
    name: 'Parse with message',
    method: 'POST',
    path: '/api/parse',
    body: { text: '+43 660 123 4567', message: 'Hello!' },
    expectedStatus: 200,
    validate: (data) =>
      data.best?.waLink === 'https://wa.me/436601234567?text=Hello!',
  },
  {
    name: 'Parse with URL-encoded message',
    method: 'POST',
    path: '/api/parse',
    body: { text: '+43 660 123 4567', message: 'Hello World!' },
    expectedStatus: 200,
    validate: (data) =>
      data.best?.waLink === 'https://wa.me/436601234567?text=Hello%20World!',
  },

  // Phone in text
  {
    name: 'Extract phone from text',
    method: 'POST',
    path: '/api/parse',
    body: { text: 'Call me at +43 660 123 4567 anytime' },
    expectedStatus: 200,
    validate: (data) =>
      data.status === 'CONFIDENT' &&
      data.best?.e164 === '+436601234567',
  },

  // Country override
  {
    name: 'Country override works',
    method: 'POST',
    path: '/api/parse',
    body: { text: '0170 1234567', countryOverride: 'DE' },
    expectedStatus: 200,
    validate: (data) =>
      data.status === 'CONFIDENT' &&
      data.best?.e164 === '+491701234567',
  },

  // Invalid inputs
  {
    name: 'Invalid input returns INVALID status',
    method: 'POST',
    path: '/api/parse',
    body: { text: 'hello world' },
    expectedStatus: 200,
    validate: (data) => data.status === 'INVALID',
  },
  {
    name: 'Empty text returns error',
    method: 'POST',
    path: '/api/parse',
    body: { text: '' },
    expectedStatus: 400,
    validate: (data) => data.error !== undefined,
  },
  {
    name: 'Too short number returns INVALID',
    method: 'POST',
    path: '/api/parse',
    body: { text: '12345' },
    expectedStatus: 200,
    validate: (data) => data.status === 'INVALID',
  },

  // Error handling
  {
    name: 'Missing text field returns 400',
    method: 'POST',
    path: '/api/parse',
    body: {},
    expectedStatus: 400,
    validate: (data) => data.error !== undefined,
  },
  {
    name: 'Invalid JSON returns 400',
    method: 'POST',
    path: '/api/parse',
    rawBody: 'not json',
    expectedStatus: 400,
    validate: (data) => data.error !== undefined,
  },

  // AI endpoint tests
  {
    name: 'AI suggest endpoint exists',
    method: 'POST',
    path: '/api/ai-suggest',
    body: {
      candidates: [
        { e164: '+436601234567', region: 'AT', confidence: 'LIKELY', reason: 'test' },
      ],
      inferredCountry: 'AT',
    },
    expectedStatus: [200, 503], // 200 if AI works, 503 if unavailable
    validate: (data) =>
      data.selectedIndex !== undefined || data.error !== undefined,
  },
  {
    name: 'AI suggest rejects missing candidates',
    method: 'POST',
    path: '/api/ai-suggest',
    body: { inferredCountry: 'AT' },
    expectedStatus: 400,
    validate: (data) => data.error !== undefined,
  },
  {
    name: 'AI suggest rejects missing country',
    method: 'POST',
    path: '/api/ai-suggest',
    body: { candidates: [] },
    expectedStatus: 400,
    validate: (data) => data.error !== undefined,
  },

  // Response structure validation
  {
    name: 'Response includes all expected fields',
    method: 'POST',
    path: '/api/parse',
    body: { text: '+43 660 123 4567' },
    expectedStatus: 200,
    validate: (data) =>
      'status' in data &&
      'best' in data &&
      'alternates' in data &&
      'needsCountryPicker' in data &&
      'inferredCountry' in data,
  },
  {
    name: 'Best result has all fields',
    method: 'POST',
    path: '/api/parse',
    body: { text: '+43 660 123 4567' },
    expectedStatus: 200,
    validate: (data) =>
      data.best &&
      'waLink' in data.best &&
      'e164' in data.best &&
      'digits' in data.best &&
      'reason' in data.best,
  },
];

async function runTest(test) {
  const url = `${BASE_URL}${test.path}`;
  const options = {
    method: test.method,
    headers: {},
  };

  if (test.rawBody) {
    options.headers['Content-Type'] = 'application/json';
    options.body = test.rawBody;
  } else if (test.body) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(test.body);
  }

  try {
    const response = await fetch(url, options);

    // Handle array of expected statuses
    const expectedStatuses = Array.isArray(test.expectedStatus)
      ? test.expectedStatus
      : [test.expectedStatus];

    if (!expectedStatuses.includes(response.status)) {
      return {
        passed: false,
        error: `Expected status ${expectedStatuses.join(' or ')}, got ${response.status}`,
      };
    }

    if (test.validateRaw) {
      const text = await response.text();
      const valid = test.validateRaw(text);
      return {
        passed: valid,
        error: valid ? null : 'Raw response validation failed',
      };
    }

    const data = await response.json();

    if (test.validate) {
      const valid = test.validate(data);
      return {
        passed: valid,
        error: valid ? null : `Validation failed: ${JSON.stringify(data)}`,
      };
    }

    return { passed: true };
  } catch (err) {
    return { passed: false, error: err.message };
  }
}

async function main() {
  console.log('🧪 Running E2E tests against', BASE_URL);
  console.log('');

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    const result = await runTest(test);

    if (result.passed) {
      console.log(`✅ ${test.name}`);
      passed++;
    } else {
      console.log(`❌ ${test.name}`);
      console.log(`   Error: ${result.error}`);
      failed++;
    }
  }

  console.log('');
  console.log(`Results: ${passed} passed, ${failed} failed`);

  if (failed > 0) {
    process.exit(1);
  }

  console.log('');
  console.log('🎉 All E2E tests passed!');
}

main();
