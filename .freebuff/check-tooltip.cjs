const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1400, height: 1000 },
    colorScheme: 'light',
    deviceScaleFactor: 2
  });
  await page.addInitScript(() => {
    try {
      localStorage.setItem('kinora-theme', 'light');
    } catch {}
  });
  const errors = [];
  page.on('pageerror', error => errors.push(String(error)));
  await page.goto('http://127.0.0.1:5199/components/animated-tooltip', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);

  const boxes = await page.$$eval('.animated-tooltip__avatar', elements =>
    elements.map(element => {
      const rect = element.getBoundingClientRect();
      return {
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
        label: element.getAttribute('aria-label')
      };
    })
  );

  const second = boxes[1];
  await page.mouse.move(second.x + second.width * 0.55, second.y + second.height * 0.5);
  await page.waitForTimeout(700);
  const hoverTip = await page.$eval('[role="tooltip"]', element => {
    const rect = element.getBoundingClientRect();
    return {
      text: element.textContent,
      x: rect.x,
      y: rect.y,
      width: rect.width,
      count: document.querySelectorAll('[role="tooltip"]').length
    };
  });

  await page.focus('.animated-tooltip__avatar:nth-child(3)');
  await page.waitForTimeout(800);
  const focusTip = await page.$eval('[role="tooltip"]', element => element.textContent);

  await page.mouse.move(10, 10);
  await page.waitForTimeout(300);
  await page.$eval('.animated-tooltip__avatar:nth-child(3)', element => element.blur());
  const third = boxes[2];
  await page.mouse.move(third.x + third.width * 0.5, third.y + third.height * 0.5);
  await page.waitForTimeout(900);
  const panel = await page.$('.demo-container');
  const panelBox = await panel.boundingBox();
  await page.screenshot({
    path: '.freebuff/tooltip-light.png',
    clip: {
      x: panelBox.x + panelBox.width / 2 - 340,
      y: panelBox.y + 30,
      width: 680,
      height: 420
    }
  });

  console.log(JSON.stringify({ boxes, hoverTip, focusTip, errors }, null, 2));
  await browser.close();
})();
