import { chromium } from '@playwright/test';
const OUT = 'C:/Users/gutsc/AppData/Local/Temp';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await browser.newPage({ viewport: { width: 1280, height: 980 }, deviceScaleFactor: 1.5 });
await page.addInitScript(() => window.localStorage.setItem('kinora-theme', 'light'));
for (const [path, name] of [['/agents/voice-glow?state=processing', 'vg-light'], ['/agents/thinking-orbs?state=solving', 'to-light']]) {
  await page.goto(`http://127.0.0.1:5180${path}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1400);
  await page.locator('.demo-container').first().screenshot({ path: `${OUT}/${name}.png` });
}
console.log('light captured');
await browser.close();
