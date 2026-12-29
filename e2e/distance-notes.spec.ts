import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import pg from 'pg';

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });

test.beforeAll(() => db.connect());
test.afterAll(() => db.end());
test.beforeEach(async () => {
  await db.query('TRUNCATE test_e2e.conversions');
});

test('converts, shows the result and remembers it after a reload', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('No conversions yet.')).toBeVisible();

  await page.getByLabel('Kilometres').fill('12.5');
  await page.getByRole('button', { name: 'Convert' }).click();
  await expect(page.getByRole('status')).toHaveText('12.5 km = 7.77 miles');

  await page.getByLabel('Kilometres').fill('5000');
  await page.getByLabel('Kilometres').press('Enter');
  await expect(page.getByRole('status')).toHaveText('5000 km = 3106.86 miles');

  const items = page.getByRole('listitem');
  await expect(items).toContainText(['5000 km = 3106.86 miles', '12.5 km = 7.77 miles']);
  await page.reload();
  await expect(items).toContainText(['5000 km = 3106.86 miles', '12.5 km = 7.77 miles']);
});

test('keeps only the last 10 on the screen', async ({ page }) => {
  await page.goto('/');
  for (let km = 1; km <= 11; km++) {
    await page.getByLabel('Kilometres').fill(String(km));
    await page.getByRole('button', { name: 'Convert' }).click();
    await expect(page.getByRole('status')).toContainText(`${km} km =`);
  }
  const items = page.getByRole('listitem');
  await expect(items).toHaveCount(10);
  await expect(items.first()).toContainText('11 km =');
  await expect(items.last()).toContainText('2 km =');
});

test('explains an invalid value and recovers', async ({ page }) => {
  await page.goto('/');
  const field = page.getByLabel('Kilometres');
  await field.fill('12,5');
  await field.press('Enter');
  await expect(page.getByRole('alert')).toContainText('Enter kilometres as a number');
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await expect(field).toBeFocused();
  await expect(page.getByRole('listitem')).toHaveCount(0);

  await field.fill('12.5');
  await field.press('Enter');
  await expect(page.getByRole('status')).toHaveText('12.5 km = 7.77 miles');
  await expect(field).toHaveAttribute('aria-invalid', 'false');
});

test('says so when the server fails, and can retry the history', async ({ page }) => {
  await page.route('**/api/conversions', (route) => route.fulfill({ status: 502, body: 'down' }));
  await page.goto('/');
  await expect(page.getByText('could not be loaded')).toBeVisible();
  await page.getByLabel('Kilometres').fill('1');
  await page.getByRole('button', { name: 'Convert' }).click();
  await expect(page.getByText('The conversion failed. Please try again.')).toBeVisible();

  await page.unroute('**/api/conversions');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('No conversions yet.')).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`has no detectable accessibility problems (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/');
    await page.getByLabel('Kilometres').fill('42.2');
    await page.getByRole('button', { name: 'Convert' }).click();
    await expect(page.getByRole('listitem')).toHaveCount(1);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await page.getByLabel('Kilometres').fill('x');
    await page.getByRole('button', { name: 'Convert' }).click();
    await expect(page.getByRole('alert')).toContainText('Enter kilometres');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}
