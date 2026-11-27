const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1400, height: 1000 },
    colorScheme: 'light',
    deviceScaleFactor: 2,
    reducedMotion: 'reduce'
  });
  await page.addInitScript(() => {
    try {
      localStorage.setItem('kinora-theme', 'light');
    } catch {}
  });
  const errors = [];
  page.on('pageerror', error => errors.push(String(error)));
  await page.goto('http://127.0.0.1:5199/components/globe-3d', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);

  const globe = await page.$('.globe3d');
  const box = await globe.boundingBox();
  await globe.screenshot({ path: '.freebuff/globe-new-light.png' });

  const name = await page.$$eval('.globe3d__marker', elements => {
    const visible = elements.find(element => getComputedStyle(element).visibility === 'visible');
    return visible ? visible.dataset.globeMarker : null;
  });
  const marker = await page.$(`.globe3d__marker[data-globe-marker="${name}"]`);
  const before = await marker.evaluate(element => element.style.transform);
  const markerBox = await marker.boundingBox();
  await page.mouse.move(markerBox.x + markerBox.width / 2, markerBox.y + markerBox.height / 2);
  await page.waitForTimeout(500);
  const after = await marker.evaluate(element => element.style.transform);
  const tipOpacity = await marker.evaluate(element => getComputedStyle(element.querySelector('.globe3d__tip')).opacity);

  await page.evaluate(() => localStorage.setItem('kinora-theme', 'dark'));
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  const darkGlobe = await page.$('.globe3d');
  await darkGlobe.screenshot({ path: '.freebuff/globe-new-dark.png' });

  const scale = value => Number((value.match(/scale\(([\d.]+)\)/) || [])[1] || 0);
  console.log(
    JSON.stringify(
      { box, marker: name, scaleBefore: scale(before), scaleAfter: scale(after), tipOpacity, errors },
      null,
      2
    )
  );
  await browser.close();
})();
