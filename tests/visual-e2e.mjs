#!/usr/bin/env node

/**
 * Visual E2E tests - takes screenshots and verifies UI rendering
 */

import { checkRecipient } from './recipient.mjs';
import { chromium } from 'playwright';

const BASE_URL = 'https://wa-me-it-all.franzai.com';

async function runVisualTests() {
  console.log('🎭 Starting Visual E2E Tests...\n');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, // iPhone 14 Pro size
  });
  const page = await context.newPage();

  try {
    // Test 1: Initial page load
    console.log('📱 Loading page...');
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'screenshots/01-initial-load.png', fullPage: true });
    console.log('✅ Screenshot: 01-initial-load.png');

    // Verify initial UI elements
    const header = await page.locator('h1').textContent();
    console.log(`   Header: "${header}"`);

    const textarea = await page.locator('#phone-input');
    const isVisible = await textarea.isVisible();
    console.log(`   Textarea visible: ${isVisible}`);

    // Test 2: Enter a phone number
    console.log('\n📝 Entering phone number: +43 660 123 4567');
    await page.fill('#phone-input', '+43 660 123 4567');

    // Wait for the API response and UI update
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'screenshots/02-after-input.png', fullPage: true });
    console.log('✅ Screenshot: 02-after-input.png');

    // Check if result section is visible
    const resultSection = page.locator('#result-section');
    const resultVisible = await resultSection.isVisible();
    console.log(`   Result section visible: ${resultVisible}`);

    // Check the generated link
    const linkElement = page.locator('#result-link');
    const linkVisible = await linkElement.isVisible();
    console.log(`   Link element visible: ${linkVisible}`);

    if (linkVisible) {
      const linkText = await linkElement.textContent();
      console.log(`   Generated link: ${linkText}`);

      if (linkText !== 'https://wa.me/436601234567') {
        console.log(`   ❌ WRONG LINK! Expected: https://wa.me/436601234567`);
      } else {
        console.log(`   ✅ Link is correct!`);
      }
    } else {
      console.log('   ❌ LINK NOT VISIBLE - THIS IS THE BUG!');
    }

    // Check buttons
    const openBtn = page.locator('#open-btn');
    const openBtnVisible = await openBtn.isVisible();
    console.log(`   "Open WhatsApp" button visible: ${openBtnVisible}`);

    const copyLinkBtn = page.locator('#copy-link-btn');
    const copyLinkBtnVisible = await copyLinkBtn.isVisible();
    console.log(`   "Copy Link" button visible: ${copyLinkBtnVisible}`);

    // Test 3: Check status badge
    const statusBadge = page.locator('#status-badge');
    const statusVisible = await statusBadge.isVisible();
    console.log(`   Status badge visible: ${statusVisible}`);

    if (statusVisible) {
      const statusText = await page.locator('#status-text').textContent();
      console.log(`   Status: ${statusText}`);
    }

    // Test 4: Test with message
    console.log('\n📝 Adding message...');
    await page.fill('#message-input', 'Hello from test!');
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'screenshots/03-with-message.png', fullPage: true });
    console.log('✅ Screenshot: 03-with-message.png');

    if (await linkElement.isVisible()) {
      const linkWithMsg = await linkElement.textContent();
      console.log(`   Link with message: ${linkWithMsg}`);
    }

    // Test 5: Console errors
    console.log('\n🔍 Checking for console errors...');
    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    // Reload and check for errors
    await page.reload();
    await page.waitForLoadState('networkidle');

    if (consoleErrors.length > 0) {
      console.log('   ❌ Console errors found:');
      consoleErrors.forEach(err => console.log(`      ${err}`));
    } else {
      console.log('   ✅ No console errors');
    }

    await page.evaluate(checkRecipient);
    console.log('✅ Recipient selection and stale response checks passed');

    console.log('\n📸 All screenshots saved to ./screenshots/');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    await page.screenshot({ path: 'screenshots/error.png', fullPage: true });
    throw error;
  } finally {
    await browser.close();
  }
}

// Create screenshots directory
import { mkdirSync } from 'fs';
try {
  mkdirSync('screenshots', { recursive: true });
} catch {
  // Directory already exists
}

runVisualTests()
  .then(() => {
    console.log('\n🎉 Visual E2E tests completed!');
  })
  .catch((err) => {
    console.error('\n💥 Visual E2E tests failed:', err.message);
    process.exit(1);
  });
