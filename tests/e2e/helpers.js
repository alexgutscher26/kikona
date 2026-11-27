import { expect } from '@playwright/test';

/**
 * The app sets `data-rb-boot` on `<html>` before React mounts and removes it once the first paint
 * is ready, so it is the only reliable readiness signal across routes.
 */
export const waitForApp = async page => {
  await page.waitForFunction(() => !document.documentElement.hasAttribute('data-rb-boot'));
  await expect(page.locator('#root')).not.toBeEmpty();
};

/** Collects uncaught exceptions and unhandled rejections raised while a page is open. */
export const trackErrors = page => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error' && /is not a function|Cannot read|undefined is not/.test(message.text())) {
      errors.push(message.text());
    }
  });
  return errors;
};

/** The element that actually holds the component demo, falling back to the page body. */
export const demoStage = page => page.locator('.demo-container, [class*="preview-stage"], main').first();
