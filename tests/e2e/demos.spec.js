import { expect, test } from '@playwright/test';
import { getComponentCatalog } from '../../src/utils/catalog.js';
import { demoStage, trackErrors, waitForApp } from './helpers.js';

/**
 * Mounts every component demo in a real browser (WebGL included) and checks it reaches a painted
 * first render: the stage is visible, it either draws to a canvas/video or renders text, and no
 * uncaught exception escapes.
 */
const catalog = getComponentCatalog();

test.describe('demo mount', () => {
  for (const item of catalog) {
    test(`mounts ${item.key}`, async ({ page }) => {
      const errors = trackErrors(page);
      await page.goto(item.path, { waitUntil: 'domcontentloaded' });
      await waitForApp(page);

      const stage = demoStage(page);
      await expect(stage).toBeVisible();

      const painted = (await stage.locator('canvas, video, img, svg').count()) > 0;
      const text = (await stage.innerText().catch(() => '')).trim();
      expect(painted || text.length > 0, `${item.key} rendered nothing`).toBeTruthy();

      expect(errors, `uncaught errors mounting ${item.key}`).toEqual([]);
    });
  }
});
