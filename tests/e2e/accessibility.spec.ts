import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const width of [390, 1440]) {
  test(`public routes and staff sign-in pass automated accessibility checks at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    for (const route of [
      'index',
      'menu',
      'catering',
      'about',
      'gallery',
      'contact',
      'thank-you',
      '404',
      'portal',
    ]) {
      await page.goto(`/${route}.html`);
      await page.evaluate(() => document.fonts.ready);
      if (route === 'portal')
        await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        result.violations.map((v) => ({
          id: v.id,
          nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
        })),
        route,
      ).toEqual([]);
    }
  });
}

test('visible link labels match their accessible names', async ({ page }) => {
  await page.goto('/index.html');
  const results = await new AxeBuilder({ page })
    .withRules(['label-content-name-mismatch'])
    .analyze();
  expect(results.violations).toEqual([]);
});

test('primary navigation stays concise and pinned while scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 700 });
  await page.goto('/menu.html');
  const primary = page.locator('#site-nav > a');
  await expect(primary).toHaveCount(5);
  await expect(page.locator('#site-nav')).not.toContainText('Home');
  await expect(page.locator('footer nav')).toContainText('Home');
  const header = page.locator('.site-header');
  await expect(header).toHaveCSS('position', 'sticky');
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
  await expect
    .poll(() => header.evaluate((node) => Math.round(node.getBoundingClientRect().top)))
    .toBeLessThanOrEqual(1);
  await expect(primary.nth(0)).toBeVisible();
});

test('layouts fit small phones, tablets, laptops and large desktops', async ({ page }) => {
  for (const width of [320, 768, 1024, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const route of [
      'index',
      'menu',
      'catering',
      'about',
      'gallery',
      'contact',
      'thank-you',
      '404',
      'portal',
    ]) {
      await page.goto(`/${route}.html`);
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        `${route} at ${width}`,
      ).toBe(true);
    }
  }
});

test('archive videos play and the original menu downloads', async ({ page }) => {
  await page.goto('/gallery.html#videos');
  for (const video of await page.locator('video').all()) {
    await video.scrollIntoViewIfNeeded();
    await video.evaluate(async (node: HTMLVideoElement) => {
      node.muted = true;
      await node.play();
    });
    await expect
      .poll(() => video.evaluate((node: HTMLVideoElement) => node.currentTime))
      .toBeGreaterThan(0);
    await video.evaluate((node: HTMLVideoElement) => node.pause());
  }
  await page.goto('/menu.html#printed-menu');
  await page.locator('.printed-menu summary').click();
  const pending = page.waitForEvent('download');
  await page.getByRole('link', { name: /Download original PNG/ }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe('big-belly-bbq-menu.png');
  expect(await download.failure()).toBeNull();
});

test('mobile menu stays usable on narrow and short screens', async ({ page }) => {
  for (const viewport of [
    { width: 320, height: 568 },
    { width: 844, height: 390 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto('/index.html');
    const toggle = page.getByRole('button', { name: 'Menu', exact: true });
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const results = await new AxeBuilder({ page }).include('#site-nav').analyze();
    expect(results.violations).toEqual([]);
    const booking = page.locator('#site-nav').getByRole('link', { name: 'Book your event' });
    await booking.scrollIntoViewIfNeeded();
    await expect(booking).toBeInViewport();
    await booking.locator('span').click();
    await expect(page).toHaveURL(/contact.html$/);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  }
});

test('reduced-motion visitors get immediate, visible controls', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/index.html');
  await page.getByRole('link', { name: 'Explore the menu' }).first().focus();
  expect(
    await page
      .locator('.button')
      .first()
      .evaluate((e) => getComputedStyle(e).transitionDuration),
  ).toBe('0s');
  expect(
    await page
      .locator('.button')
      .first()
      .evaluate((e) => getComputedStyle(e).outlineStyle),
  ).not.toBe('none');
});
