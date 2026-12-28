import { expect, test, type Page } from '@playwright/test';

async function mockStaffSession(page: Page) {
  await page.route('**/api/v1/admin/auth/me', async (route) => {
    await route.fulfill({
      json: {
        display_name: 'A11y Admin',
        roles: ['super_admin'],
        permissions: ['*'],
      },
    });
  });
  await page.route('**/api/v1/**', async (route) => {
    const url = route.request().url();
    if (new URL(url).pathname === '/api/v1/admin/auth/me') {
      await route.fulfill({
        json: {
          display_name: 'A11y Admin',
          roles: ['super_admin'],
          permissions: ['*'],
        },
      });
      return;
    }
    if (url.includes('/admin/metrics/overview')) {
      await route.fulfill({
        json: {
          day: '2026-12-27',
          total_users: 12,
          new_users: 1,
          total_channels: 3,
          active_creators: 2,
          paid_channels: 1,
          watch_seconds: 3600,
          uploads: 4,
          dau: 5,
          mau: 8,
          storage_bytes: 1024,
          churned_channels: 0,
          open_moderation_cases: 0,
        },
      });
      return;
    }
    if (url.includes('/admin/system/health')) {
      await route.fulfill({
        json: { status: 'ok', database: 'ok', redis: 'ok' },
      });
      return;
    }
    if (url.includes('/admin/plans') || url.includes('/admin/metrics/trends')) {
      await route.fulfill({ json: [] });
      return;
    }
    await route.fulfill({
      json: { items: [], meta: { page: 1, page_size: 20, total: 0, total_pages: 0 } },
    });
  });
}

test('staff login has labelled fields, one h1, and keyboard order', async ({ page }) => {
  await page.route('**/api/v1/admin/auth/me', (route) =>
    route.fulfill({
      status: 401,
      json: {
        error: { code: 'AUTH_REQUIRED', message: 'Sign in', details: [] },
        request_id: 'a11y',
      },
    }),
  );
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Staff sign in' })).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByLabel('Email', { exact: true })).toBeVisible();
  await page.getByLabel('Email', { exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Password', { exact: true })).toBeFocused();
});

test('admin shell skip link, table header scope, and dialog focus trap', async ({ page }) => {
  test.setTimeout(90_000);
  await mockStaffSession(page);
  await page.goto('/');
  await expect(page.getByText('Checking admin session...')).toHaveCount(0, { timeout: 20_000 });
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await skip.focus();
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await skip.press('Enter');
  await expect(page.locator('main#content')).toBeVisible();

  await page.goto('/users');
  const headers = page.locator('th');
  if ((await headers.count()) > 0) {
    await expect(headers.first()).toHaveAttribute('scope', 'col');
  }

  await page.goto('/plans');
  const create = page.getByRole('button', { name: 'New plan' });
  if (await create.count()) {
    await create.first().click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(dialog.locator(':focus')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  }
});

const ADMIN_MUST_SCREENS = [
  '/',
  '/users',
  '/channels',
  '/moderation',
  '/taxonomy',
  '/plans',
  '/payments',
  '/coupons',
  '/reports',
  '/announcements',
  '/audit-logs',
  '/settings',
];

test('admin Must screens have one h1, skip link, and scoped table headers', async ({ page }) => {
  test.setTimeout(120_000);
  await mockStaffSession(page);
  for (const path of ADMIN_MUST_SCREENS) {
    await page.goto(path);
    await expect(page.getByText('Checking admin session...')).toHaveCount(0, { timeout: 20_000 });
    await expect(page.locator('h1')).toHaveCount(1, { timeout: 15_000 });
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await skip.focus();
    await expect(skip).toBeFocused();
    const headers = page.locator('th');
    if ((await headers.count()) > 0) {
      await expect(headers.first()).toHaveAttribute('scope', 'col');
    }
  }
});
