import { chromium } from '@playwright/test';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await browser.newPage({ viewport: { width: 1280, height: 980 }, deviceScaleFactor: 1 });
await page.goto('http://127.0.0.1:5180/agents/voice-glow', { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
const info = await page.evaluate(() => {
  const canvas = document.querySelector('.voice-glow canvas');
  const ctx = canvas.getContext('2d');
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const rows = [];
  for (let y = 0; y < height; y += 6) {
    let max = 0;
    for (let x = 0; x < width; x += 4) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > max) max = alpha;
    }
    rows.push(`${y}:${max}`);
  }
  return { width, height, rows: rows.join(' ') };
});
console.log(JSON.stringify(info));
await browser.close();
