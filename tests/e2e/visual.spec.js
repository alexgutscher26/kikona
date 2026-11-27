import { expect, test } from '@playwright/test';
import { getComponentCatalog } from '../../src/utils/catalog.js';
import { demoStage, waitForApp } from './helpers.js';

/**
 * Screenshot baseline per component, meant for the nightly job (`npm run test:e2e:visual`).
 * Run with `--update-snapshots` to accept an intended visual change.
 */
const catalog = getComponentCatalog();

test.describe('visual regression @visual', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'baselines are kept for chromium only');

  for (const item of catalog) {
    test(`screenshot ${item.key}`, async ({ page }) => {
      await page.mouse.move(0, 0);
      await page.goto(item.path, { waitUntil: 'domcontentloaded' });
      await waitForApp(page);

      const stage = demoStage(page);
      await expect(stage).toBeVisible();
      // Let shader/text animations settle on a deterministic frame.
      await page.waitForTimeout(1200);

      await expect(stage).toHaveScreenshot(`${item.categorySlug}--${item.slug}.png`);
    });
  }
});
