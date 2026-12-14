import { expect, test } from '@playwright/test';

test.describe('Parent sign in', () => {
  test('the header Sign in label opens the page and the chevron lists both logins', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('link', { name: 'Sign in', exact: true }).first().click();
    await expect(page).toHaveURL(/\/sign-in$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Welcome back to CognitiveBotics' })).toBeVisible();
    await page.getByRole('button', { name: 'Sign in options' }).click();
    await expect(page.getByRole('menuitem', { name: 'Parent sign in' })).toHaveAttribute('href', '/sign-in');
    await expect(page.getByRole('menuitem', { name: 'Therapist sign in' })).toHaveAttribute('href', 'https://atcapp.cognitivebotics.com/login');
  });

  for (const width of [375, 768, 1440]) {
    test(`shows the form without horizontal scroll at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/sign-in');
      await expect(page.getByLabel('Mobile number')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Send OTP' })).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test('validates the form with specific messages', async ({ page }) => {
    await page.goto('/sign-in');
    await page.getByRole('button', { name: 'Send OTP' }).click();
    await expect(page.getByText('Enter your 10-digit mobile number.')).toBeVisible();
  });
});

test('the left column stays put through the OTP and password steps', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/sign-in');
  const h1 = page.getByRole('heading', { level: 1 });
  const before = await h1.boundingBox();
  await page.getByLabel('Mobile number').fill('9876543210');
  await page.getByRole('button', { name: 'Send OTP' }).click();
  await expect(page.getByLabel('6-digit OTP')).toBeVisible();
  expect((await h1.boundingBox())!.y).toBe(before!.y);
  await page.getByRole('button', { name: 'Use password instead' }).click();
  await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
  expect((await h1.boundingBox())!.y).toBe(before!.y);
});
