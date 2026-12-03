import { chromium } from '@playwright/test';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await browser.newPage({ viewport: { width: 1280, height: 980 }, deviceScaleFactor: 1 });
await page.goto('http://127.0.0.1:5180/agents/voice-glow', { waitUntil: 'networkidle' });
await page.waitForTimeout(900);
const info = await page.evaluate(() => {
  const wrap = document.querySelector('.voice-glow');
  const canvas = wrap.querySelector('canvas');
  const content = wrap.querySelector('.voice-glow__content');
  const style = getComputedStyle(wrap);
  const canvasStyle = getComputedStyle(canvas);
  return {
    wrap: wrap.getBoundingClientRect().toJSON(),
    content: content.getBoundingClientRect().toJSON(),
    canvas: canvas.getBoundingClientRect().toJSON(),
    attrs: { width: canvas.width, height: canvas.height },
    position: style.position,
    display: style.display,
    canvasPosition: canvasStyle.position,
    canvasWidth: canvasStyle.width,
    canvasBottom: canvasStyle.bottom,
    canvasLeft: canvasStyle.left
  };
});
console.log(JSON.stringify(info, null, 1));
await browser.close();
