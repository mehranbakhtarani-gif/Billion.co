import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const baseUrl = process.env.PREVIEW_URL || 'http://127.0.0.1:4173/Billion.co/';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const pageErrors = [];

page.on('pageerror', (error) => pageErrors.push(error.message));

try {
  const response = await page.goto(baseUrl, { waitUntil: 'networkidle', timeout: 60000 });
  assert.ok(response && response.ok(), `App route did not load successfully: ${response?.status()}`);

  await page.waitForFunction(() => {
    const root = document.querySelector('#root');
    return Boolean(root && root.children.length > 0);
  }, undefined, { timeout: 60000 });

  const appState = await page.evaluate(() => ({
    direction: document.documentElement.dir || getComputedStyle(document.documentElement).direction,
    title: document.title,
    textLength: document.body.innerText.trim().length,
    manifestHref: document.querySelector('link[rel="manifest"]')?.href ?? null,
    viewportWidth: document.documentElement.clientWidth,
    contentWidth: document.documentElement.scrollWidth,
  }));

  assert.equal(appState.direction, 'rtl', 'The app should render in RTL direction');
  assert.ok(appState.textLength > 20, 'The app should render visible UI content');
  assert.ok(appState.manifestHref, 'The PWA manifest link should be present');
  assert.ok(appState.contentWidth <= appState.viewportWidth + 2, 'The mobile layout should not overflow horizontally');

  const manifestResponse = await page.request.get(appState.manifestHref);
  assert.ok(manifestResponse.ok(), 'The PWA manifest should be reachable');
  const manifest = await manifestResponse.json();
  assert.ok(manifest.name, 'The PWA manifest should define an app name');
  assert.ok(manifest.icons?.some((icon) => icon.sizes === '192x192'), 'The PWA manifest should include a 192px icon');

  await page.waitForFunction(
    () => 'serviceWorker' in navigator,
    undefined,
    { timeout: 10000 },
  );

  assert.deepEqual(pageErrors, [], `Browser runtime errors: ${pageErrors.join('; ')}`);
  console.log(JSON.stringify({ status: 'passed', url: baseUrl, title: appState.title, manifest: manifest.name, viewport: '390x844' }, null, 2));
} finally {
  await browser.close();
}
