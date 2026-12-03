import { chromium } from '@playwright/test';
const OUT = 'C:/Users/gutsc/AppData/Local/Temp';
const states = ['working', 'searching', 'solving', 'listening', 'connecting', 'composing', 'breathing', 'weaving', 'shaping'];
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await browser.newPage({ viewport: { width: 1280, height: 980 }, deviceScaleFactor: 2 });
for (const state of states) {
  await page.goto(`http://127.0.0.1:5180/agents/thinking-orbs?state=${state}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1100);
  await page.locator('.thinking-orbs').first().screenshot({ path: `${OUT}/orb-${state}.png` });
}
await page.goto('http://127.0.0.1:5180/agents/voice-glow', { waitUntil: 'networkidle' });
await page.waitForTimeout(1400);
await page.locator('.demo-container').first().screenshot({ path: `${OUT}/vg-check.png` });
console.log('captured');
await browser.close();
