import { test, expect, type Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';

async function screenshot(page: Page, name: string) {
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  for (const image of await page.locator('img[src]').all()) {
    if (await image.isVisible()) {
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          image.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0),
        )
        .toBe(true);
      await image.evaluate((node: HTMLImageElement) => node.decode());
    }
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  await page.screenshot({ path: `docs/evidence/${name}.png`, fullPage: true });
  if (name.startsWith('portal-')) {
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(
      results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.failureSummary) })),
      name,
    ).toEqual([]);
  }
}
for (const width of [390, 1440]) {
  test(`public pages and media at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    for (const route of [
      'index',
      'menu',
      'catering',
      'about',
      'gallery',
      'contact',
      'thank-you',
      '404',
    ]) {
      await page.goto(`/${route}.html`);
      await expect(page.locator('h1')).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await screenshot(
        page,
        `${route === 'index' ? 'home' : route}-${width === 390 ? 'mobile' : 'desktop'}`,
      );
    }
    expect(errors).toEqual([]);
  });
}
test('keyboard navigation, category refresh, gallery slides and form validation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto('/menu.html#sides');
  await page.reload();
  expect(
    await page.locator('#sides').evaluate((el) => el.getBoundingClientRect().top),
  ).toBeGreaterThan(70);
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeFocused();
  await page.goto('/gallery.html');
  const thumbnails = page.locator('[data-gallery]');
  await expect(thumbnails).toHaveCount(15);
  for (let i = 0; i < 15; i++) {
    await thumbnails.nth(i).click();
    await expect(page.locator('dialog')).toBeVisible();
    await expect
      .poll(() =>
        page
          .locator('dialog img')
          .evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0),
      )
      .toBe(true);
    await page.keyboard.press('Escape');
    await expect(thumbnails.nth(i)).toBeFocused();
  }
  await page.goto('/contact.html');
  await page.getByRole('button', { name: 'Send booking inquiry' }).click();
  await expect(page.locator('#name')).toBeFocused();
  await expect(page.locator('#name-error')).not.toBeEmpty();
});

test('staff login, public inquiry, search, update, persistence and logout', async ({ page }) => {
  test.skip(!process.env.BBQ_TEST_CONFIG, 'Requires the isolated local MariaDB configuration.');
  const fixture = (action: string) =>
    execFileSync('php', ['tests/portal-fixture.php', action], {
      env: { ...process.env, BBQ_CONFIG_FILE: resolve(process.env.BBQ_TEST_CONFIG!) },
    });
  fixture('setup');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('/portal.html');
    await expect(page.getByLabel('Email address', { exact: true })).toBeVisible();
    await screenshot(page, 'portal-login-desktop');
    await page.getByLabel('Email address', { exact: true }).fill('integration-test@example.com');
    await page.getByLabel('Password', { exact: true }).fill('incorrect-password');
    await page.getByRole('button', { name: 'Show password', exact: true }).click();
    await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute('type', 'text');
    await page.getByRole('button', { name: 'Hide password', exact: true }).click();
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page.locator('.portal-signin [role="alert"]')).toBeFocused();
    await expect(page.locator('.portal-signin [role="alert"]')).toContainText(
      'Email or password is incorrect',
    );
    await expect(page.getByLabel('Email address', { exact: true })).toHaveValue(
      'integration-test@example.com',
    );
    await page.getByLabel('Password', { exact: true }).fill('Test-Only-Password-2026!');
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Catering inquiries.' })).toBeVisible();
    await page.goto('/contact.html');
    await page.getByLabel('Your name').fill('Local Test — Wedding');
    await page.getByLabel('Email address').fill('integration-test@example.com');
    await page.getByLabel('Phone number').fill('7165550100');
    await page.getByLabel('Event date').fill('2030-05-05');
    await page.getByLabel('What are you planning?').selectOption('Wedding');
    await page
      .getByLabel('Tell us about your event')
      .fill(
        'LOCAL TEST ONLY. A sample wedding for 80 guests in Hamburg. Interested in ribs, chicken, and homemade sides.',
      );
    await page.getByRole('button', { name: 'Send booking inquiry' }).click();
    await expect(page).toHaveURL(/thank-you.html/);
    await page.goto('/portal.html');
    await page.getByLabel('Search inquiries').fill('integration-test@example.com');
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await expect(page.locator('.inquiry-list li')).toHaveCount(1);
    await screenshot(page, 'portal-inbox-desktop');
    await page.locator('.inquiry-list button').click();
    await page.getByLabel('Inquiry status').selectOption('contacted');
    await page
      .getByLabel('Private staff notes')
      .fill('LOCAL TEST: Discuss the menu and guest count before quoting.');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByRole('status')).toHaveText('Changes saved.');
    await screenshot(page, 'portal-detail-desktop');
    await page.setViewportSize({ width: 390, height: 1000 });
    await screenshot(page, 'portal-detail-mobile');
    await page.getByRole('button', { name: '← All inquiries' }).click();
    await page.getByLabel('Status', { exact: true }).selectOption('contacted');
    await screenshot(page, 'portal-inbox-mobile');
    await page.getByLabel('Search inquiries').fill('no-matching-fixture');
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'No matching inquiries.' })).toBeVisible();
    await page.getByRole('button', { name: 'Sign out', exact: true }).click();
    await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
    await screenshot(page, 'portal-login-mobile');
    await page.reload();
    await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    fixture('cleanup');
  }
});

test('no-JavaScript public navigation and content stay usable', async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 850 },
  });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:8085/menu.html');
  await expect(page.locator('#site-nav')).toBeVisible();
  await expect(page.locator('#sides')).toBeVisible();
  await page.goto('http://127.0.0.1:8085/contact.html');
  await expect(page.locator('form')).toHaveAttribute('method', 'post');
  expect(await page.locator('form').getAttribute('novalidate')).toBeNull();
  await context.close();
});

test('inquiry network failure keeps the draft and restores the submit button', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 1000 });
  await page.route('**/form-handler.php', (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({
        ok: false,
        message:
          'We could not send your inquiry. Your details are still here. Please try again later or call 716-628-8234.',
      }),
    }),
  );
  await page.goto('/contact.html');
  await page.getByLabel('Your name').fill('Local Failure Test');
  await page.getByLabel('Email address').fill('test@example.com');
  await page.getByLabel('Phone number').fill('7165550100');
  await page.getByLabel('Event date').fill('2030-05-05');
  await page.getByLabel('What are you planning?').selectOption('Wedding');
  await page
    .getByLabel('Tell us about your event')
    .fill('LOCAL TEST ONLY. Preserve this draft if the server is unavailable.');
  await page.getByRole('button', { name: 'Send booking inquiry' }).click();
  await expect(page.locator('#form-status')).toContainText('Your details are still here');
  await expect(page.getByLabel('Your name')).toHaveValue('Local Failure Test');
  await expect(page.getByRole('button', { name: 'Send booking inquiry' })).toBeEnabled();
  await screenshot(page, 'contact-failure-mobile');
});

test('light presentation stays readable without a theme toggle', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto('/index.html');
  await expect
    .poll(() =>
      page.evaluate(() => {
        const style = getComputedStyle(document.body);
        const channels = style.backgroundColor.match(/\d+/g)?.map(Number) || [];
        return (
          style.colorScheme === 'light' &&
          channels.length >= 3 &&
          channels.slice(0, 3).every((value) => value >= 150)
        );
      }),
    )
    .toBe(true);
  await page.reload();
  await expect(page.locator('#theme-toggle')).toHaveCount(0);
  await expect(page.locator('h1')).toBeVisible();
});

test('activity retry is read-only and preserves the saved version and later drafts', async ({
  page,
}) => {
  const item = {
    id: 42,
    name: 'Test inquiry',
    email: 'fixture@example.com',
    phone: '5550100',
    event_date: '2027-06-01',
    event_type: 'Test',
    message: 'Fixture only',
    status: 'new',
    notes: '',
    version: 7,
    email_status: 'sent',
    created_at: '2026-12-01',
  };
  const versions: number[] = [];
  let readsAfterSave = 0;
  await page.route('**/portal-api.php?*', async (route) => {
    const req = route.request();
    const action = new URL(req.url()).searchParams.get('action');
    if (action === 'session')
      return route.fulfill({ json: { user: { name: 'Staff', email: 'staff@example.com' } } });
    if (action === 'inquiries') return route.fulfill({ json: { items: [item], total: 1 } });
    if (action === 'update' && req.method() === 'POST') {
      versions.push(req.postDataJSON().version);
      if (versions.length === 1) return route.fulfill({ json: { version: 8 } });
      if (versions.length === 2)
        return route.fulfill({ status: 409, json: { message: 'Stale version' } });
      return route.fulfill({ status: 401, json: { message: 'Expired' } });
    }
    if (action === 'inquiry' && req.method() === 'GET') {
      if (!versions.length) return route.fulfill({ json: { item, activity: [] } });
      if (++readsAfterSave === 1)
        return route.fulfill({ status: 503, json: { message: 'Unavailable' } });
      return route.fulfill({
        json: {
          item: { ...item, version: 9, notes: 'Different edit' },
          activity: [{ name: 'Staff', status: 'new', created_at: item.created_at }],
        },
      });
    }
    return route.abort();
  });
  await page.goto('/portal.html');
  await page.locator('.inquiry-list button').click();
  const notes = page.getByLabel('Private staff notes');
  const save = page.getByRole('button', { name: 'Save changes' });
  const message = page.locator('.save-message');
  await notes.fill('Saved note');
  await save.click();
  await expect(message).toHaveText('Changes saved. Activity could not refresh.');
  await expect(notes).toHaveValue('Saved note');
  await expect(save).toBeDisabled();
  await notes.fill('New draft');
  await page.getByRole('button', { name: 'Retry activity' }).click();
  await expect(page.locator('.activity li')).toContainText('Staff');
  await expect(message).toHaveText('Changes saved.');
  await expect(notes).toHaveValue('New draft');
  expect(versions).toEqual([7]);
  expect(readsAfterSave).toBe(2);
  await save.click();
  await expect(page.getByRole('alert')).toContainText('Stale version');
  await expect(notes).toHaveValue('New draft');
  await expect(message).toBeEmpty();
  expect(versions).toEqual([7, 8]);
  await save.click();
  await expect(page.getByRole('alert')).toContainText('Your session ended.');
  await expect(page.locator('.portal-signin')).toBeVisible();
});
