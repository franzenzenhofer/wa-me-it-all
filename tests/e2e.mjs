#!/usr/bin/env node

/**
 * E2E tests for wa-me-it-all
 * Tests the live deployed endpoint
 */

const BASE_URL = 'https://wa-me-it-all.franzai.com';

const tests = [
  {
    name: 'Health check',
    method: 'GET',
    path: '/health',
    expectedStatus: 200,
    validate: (data) => data.status === 'ok',
  },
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
    name: 'Parse German number with 00 prefix',
    method: 'POST',
    path: '/api/parse',
    body: { text: '0049 170 1234567' },
    expectedStatus: 200,
    validate: (data) =>
      data.status === 'CONFIDENT' &&
      data.best?.e164 === '+491701234567',
  },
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
    name: 'Parse with message',
    method: 'POST',
    path: '/api/parse',
    body: { text: '+43 660 123 4567', message: 'Hello!' },
    expectedStatus: 200,
    validate: (data) =>
      data.best?.waLink === 'https://wa.me/436601234567?text=Hello!',
  },
  {
    name: 'Invalid input returns INVALID status',
    method: 'POST',
    path: '/api/parse',
    body: { text: 'hello world' },
    expectedStatus: 200,
    validate: (data) => data.status === 'INVALID',
  },
  {
    name: 'Missing text field returns 400',
    method: 'POST',
    path: '/api/parse',
    body: {},
    expectedStatus: 400,
    validate: (data) => data.error !== undefined,
  },
  {
    name: 'HTML page loads',
    method: 'GET',
    path: '/',
    expectedStatus: 200,
    validateRaw: (text) =>
      text.includes('wa.me it all') &&
      text.includes('WhatsApp') &&
      text.includes('<textarea'),
  },
];

async function runTest(test) {
  const url = `${BASE_URL}${test.path}`;
  const options = {
    method: test.method,
    headers: {},
  };

  if (test.body) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(test.body);
  }

  try {
    const response = await fetch(url, options);

    if (response.status !== test.expectedStatus) {
      return {
        passed: false,
        error: `Expected status ${test.expectedStatus}, got ${response.status}`,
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
