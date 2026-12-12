import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

test('capture and measure dashboard against Figma frame 44:2', async ({ page }, testInfo) => {
  const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
  expect(response?.ok(), 'app should return a successful document response').toBeTruthy();

  const dashboard = page.locator('[data-figma-dashboard]');
  await expect(dashboard, 'dashboard root must be rendered for visual verification').toBeVisible({ timeout: 60_000 });
  // The app renders behind its branded boot splash. Do not capture until the splash is removed.
  await expect(page.locator('#billion-splash'), 'boot splash must be dismissed before screenshot capture').toHaveCount(0, { timeout: 15_000 });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  });
  await expect(page.locator('body')).toHaveCSS('direction', 'rtl');

  const actualPath = testInfo.outputPath('dashboard-44-2.actual.png');
  const diffPath = testInfo.outputPath('dashboard-44-2.diff.png');
  await page.screenshot({ path: actualPath, fullPage: false, animations: 'disabled' });

  const baselinePath = path.join(process.cwd(), 'tests/visual/baselines/dashboard-44-2.png');
  const baseline = PNG.sync.read(fs.readFileSync(baselinePath));
  const actual = PNG.sync.read(fs.readFileSync(actualPath));
  expect(actual.width, 'viewport width must match the Figma frame').toBe(baseline.width);
  expect(actual.height, 'viewport height must match the Figma frame').toBe(baseline.height);

  const diff = new PNG({ width: baseline.width, height: baseline.height });
  const differentPixels = pixelmatch(baseline.data, actual.data, diff.data, baseline.width, baseline.height, {
    threshold: 0.12,
    includeAA: false,
  });
  const totalPixels = baseline.width * baseline.height;
  const mismatchPercent = Number((differentPixels / totalPixels * 100).toFixed(2));
  fs.writeFileSync(diffPath, PNG.sync.write(diff));

  await testInfo.attach('Figma reference 44:2', { path: baselinePath, contentType: 'image/png' });
  await testInfo.attach('Rendered dashboard', { path: actualPath, contentType: 'image/png' });
  await testInfo.attach('Pixel difference', { path: diffPath, contentType: 'image/png' });
  testInfo.annotations.push({ type: 'visual-mismatch', description: `${mismatchPercent}% pixels differ from Figma frame 44:2 (${differentPixels}/${totalPixels}).` });
  console.log(`FIGMA_VISUAL_DIFF node=44:2 viewport=1440x972 mismatch=${mismatchPercent}% pixels=${differentPixels}/${totalPixels}`);
  expect(mismatchPercent, 'dashboard must stay within 1% pixel difference from Figma frame 44:2').toBeLessThanOrEqual(1);
});
