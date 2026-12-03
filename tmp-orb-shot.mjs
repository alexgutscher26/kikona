import { chromium } from '@playwright/test';

const OUT = 'C:/Users/gutsc/AppData/Local/Temp';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await browser.newPage({ viewport: { width: 1280, height: 980 }, deviceScaleFactor: 1.5 });
page.on('pageerror', error => console.log('PAGEERROR', String(error).slice(0, 400)));
page.on('console', message => {
  if (message.type() === 'error') console.log('CONSOLE', message.text().slice(0, 300));
});

const shots = [
  ['/agents/voice-glow', 'vg-listening'],
  ['/agents/voice-glow?state=processing&palette=ocean', 'vg-processing'],
  ['/agents/thinking-orbs', 'to-working'],
  ['/agents/thinking-orbs?state=connecting', 'to-connecting'],
  ['/agents/thinking-orbs?state=weaving', 'to-weaving']
];

for (const [path, name] of shots) {
  await page.goto(`http://127.0.0.1:5180${path}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1600);
  const stage = page.locator('.demo-container').first();
  await stage.screenshot({ path: `${OUT}/${name}.png` });
  console.log(name, await stage.boundingBox());
}

const probe = await page.evaluate(() => {
  const canvas = document.querySelector('.thinking-orbs canvas');
  const context = canvas.getContext('2d');
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  let lit = 0;
  for (let index = 3; index < data.length; index += 64) if (data[index] > 10) lit += 1;
  return { lit, label: document.querySelector('.thinking-orbs')?.getAttribute('aria-label') };
});
console.log('orbs', JSON.stringify(probe));

await browser.close();
