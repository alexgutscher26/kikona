import { expect, test } from '@playwright/test';
import { getSeoRoutes } from '../../scripts/seoRoutes.js';
import { trackErrors, waitForApp } from './helpers.js';

/**
 * Every canonical route must render without an uncaught exception. The route error boundary keeps a
 * crash from blanking the page, so this also asserts that its fallback was not rendered;
 * otherwise a caught render failure would look like a pass.
 */
const routes = getSeoRoutes()
  .filter(page => !page.robots?.includes('noindex'))
  .map(page => page.path)
  .sort();

test.describe('route smoke', () => {
  for (const route of routes) {
    test(`renders ${route}`, async ({ page }) => {
      const errors = trackErrors(page);
      const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
      expect(response?.status(), `HTTP status for ${route}`).toBeLessThan(400);

      await waitForApp(page);
      await expect(page.getByTestId('route-error'), `route error fallback on ${route}`).toHaveCount(0);
      await expect(page.locator('h1').first()).toBeVisible();
      await expect(page.locator('#root')).not.toHaveText('');
      expect(errors, `uncaught errors on ${route}`).toEqual([]);
    });
  }
});
