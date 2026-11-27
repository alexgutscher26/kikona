import { expect, test } from '@playwright/test';
import { getComponentCatalog } from '../../src/utils/catalog.js';
import { demoStage, trackErrors, waitForApp } from './helpers.js';

/**
 * Drives the controls every demo exposes (sliders, selects, colour switches, reset) and asserts the
 * component keeps rendering. This is the cheap guard against "prop change throws on the next click".
 */
const catalog = getComponentCatalog();

const resetControl = page => page.getByRole('button', { name: /reset|refresh/i }).first();

test.describe('demo interactions @interactions', () => {
  for (const item of catalog) {
    test(`controls stay stable on ${item.key}`, async ({ page }) => {
      const errors = trackErrors(page);
      await page.goto(item.path, { waitUntil: 'domcontentloaded' });
      await waitForApp(page);

      const sliders = page.locator('input[type="range"]');
      const sliderCount = await sliders.count();
      for (const index of [0, sliderCount - 1].filter(value => value >= 0 && value < sliderCount)) {
        const slider = sliders.nth(index);
        if (!(await slider.isVisible().catch(() => false))) continue;
        const min = Number((await slider.getAttribute('min')) ?? 0);
        const max = Number((await slider.getAttribute('max')) ?? 100);
        await slider.fill(String(min + (max - min) * 0.75)).catch(() => {});
        await slider.dispatchEvent('input').catch(() => {});
      }

      const selects = page.locator('select');
      const selectCount = await selects.count();
      for (let index = 0; index < Math.min(selectCount, 2); index += 1) {
        const select = selects.nth(index);
        const options = await select.locator('option').all();
        if (options.length < 2) continue;
        await select.selectOption(await options[1].getAttribute('value')).catch(() => {});
      }

      const reset = resetControl(page);
      if (await reset.isVisible().catch(() => false)) await reset.click().catch(() => {});

      await expect(demoStage(page)).toBeVisible();
      expect(errors, `uncaught errors while driving ${item.key}`).toEqual([]);
    });
  }
});
