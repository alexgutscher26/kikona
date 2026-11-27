import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import process from 'node:process';
import { expect, test } from '@playwright/test';
import { getComponentCatalog } from '../../src/utils/catalog.js';
import { waitForApp } from './helpers.js';

/**
 * axe over the surfaces a visitor or crawler lands on: home, every category index, one component
 * page per category and the 404 page. Serious and critical violations fail the run unless they are
 * recorded in `a11y-baseline.json` — that way the suite ratchets down instead of blocking on the
 * backlog. Refresh the baseline deliberately with `A11Y_UPDATE=1 npm run test:e2e:a11y`.
 */
const BASELINE = new URL('./a11y-baseline.json', import.meta.url);

const catalog = getComponentCatalog();
const onePerCategory = [...new Map(catalog.map(item => [item.category, item])).values()];

const surfaces = [
  { name: 'home', path: '/' },
  ...['Text Animations', 'Animations', 'Components', 'Micro', 'Backgrounds'].map(category => ({
    name: `category:${category}`,
    path: `/c/${category.toLowerCase().replace(/\s+/g, '-')}`
  })),
  ...onePerCategory.map(item => ({ name: `component:${item.key}`, path: item.path })),
  { name: 'not-found', path: '/backgrounds/beams' }
];

const baseline = fs.existsSync(BASELINE) ? JSON.parse(fs.readFileSync(BASELINE, 'utf8')) : {};

test.describe('accessibility @a11y', () => {
  for (const surface of surfaces) {
    test(`${surface.name} has no new serious axe violations`, async ({ page }) => {
      await page.goto(surface.path, { waitUntil: 'domcontentloaded' });
      await waitForApp(page);
      // The sidebar and route transition mount after the first paint; scanning before they settle
      // makes `link-name`/`button-name` results flicker between runs.
      await page
        .locator('nav')
        .first()
        .waitFor({ state: 'visible', timeout: 10_000 })
        .catch(() => {});
      await page.waitForTimeout(800);

      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      const blocking = results.violations.filter(violation => ['critical', 'serious'].includes(violation.impact));
      const known = new Set(baseline[surface.name] ?? []);

      if (process.env.A11Y_UPDATE) {
        // Refresh mode records what exists today; run it with `--workers=1` so the writes do not race.
        // Drop entries whose surface no longer exists (the catalogue picks one component per category).
        const activeNames = new Set(surfaces.map(item => item.name));
        for (const name of Object.keys(baseline)) {
          if (!activeNames.has(name)) delete baseline[name];
        }
        baseline[surface.name] = blocking.map(violation => violation.id).sort();
        fs.writeFileSync(BASELINE, `${JSON.stringify(baseline, null, 2)}\n`);
        return;
      }

      expect(
        blocking
          .filter(violation => !known.has(violation.id))
          .map(violation => `${violation.id} (${violation.nodes.length} nodes): ${violation.help}`),
        `new accessibility violations on ${surface.path}`
      ).toEqual([]);
    });
  }
});
