import { expect, test } from '@playwright/test';
import { noConsentBanner } from './helpers';

const MEDIA = /\/media\/testimonials\/|amazonaws\.com\//;
const cards = (page: import('@playwright/test').Page, id: string) => page.locator(`#${id} [data-story-grid] [data-story-card]`);

test.beforeEach(async ({ page }) => {
  await noConsentBanner(page);
  await page.route(MEDIA, (route) => route.fulfill({ status: 200, contentType: 'video/mp4', body: '' }));
});

test.describe('phone (390 wide)', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('the Parents grid shows 3 cards, then Show 10 more reveals the other 10', async ({ page }) => {
    await page.goto('/testimonials');
    await expect(cards(page, 'parents')).toHaveCount(3);
    const more = page.locator('#parents').getByRole('button', { name: 'Show 10 more' });
    await expect(more).toBeVisible();
    expect((await more.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await more.click();
    await expect(cards(page, 'parents')).toHaveCount(13);
    await expect(page.locator('#parents').getByRole('button', { name: /^Show \d+ more$/ })).toHaveCount(0);
  });

  test('the Therapists grid shows 3 cards, then Show 2 more reveals the 4th video and the written card', async ({ page }) => {
    await page.goto('/testimonials');
    await expect(cards(page, 'therapists')).toHaveCount(3);
    await page.locator('#therapists').getByRole('button', { name: 'Show 2 more' }).click();
    await expect(cards(page, 'therapists')).toHaveCount(5);
  });

  test('the Schools block has no Show more button', async ({ page }) => {
    await page.goto('/testimonials');
    await expect(page.locator('#schools').getByRole('button', { name: /^Show \d+ more$/ })).toHaveCount(0);
  });
});

test.describe('tablet and desktop (1440 wide)', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('the Parents grid still shows 6 cards, then Show 7 more', async ({ page }) => {
    await page.goto('/testimonials');
    await expect(cards(page, 'parents')).toHaveCount(6);
    await expect(page.locator('#parents').getByRole('button', { name: 'Show 7 more' })).toBeVisible();
  });
});
