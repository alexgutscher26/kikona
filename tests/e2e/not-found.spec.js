import { expect, test } from '@playwright/test';
import { trackErrors, waitForApp } from './helpers.js';

/**
 * Regression for the 404 gallery: `categoryPreviews` used to read `metadata.name` off a component
 * that had been deleted, which crashed the page. Any removed slug must render the 404 shell.
 */
const deletedSlugs = ['/backgrounds/beams', '/backgrounds/aurora', '/text-animations/ascii-text', '/misc/nope'];

test.describe('unknown routes', () => {
  for (const route of deletedSlugs) {
    test(`404 renders for ${route}`, async ({ page }) => {
      const errors = trackErrors(page);
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await waitForApp(page);

      await expect(page.locator('h1').first()).toContainText(/doesn/i);
      await expect(page.locator('#root')).not.toHaveText('');
      expect(errors, `uncaught errors on ${route}`).toEqual([]);
    });
  }
});
