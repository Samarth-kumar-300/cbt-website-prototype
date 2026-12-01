import { expect, test } from '@playwright/test';
import { noConsentBanner } from './helpers';

// The jump bar is stuck under the floating header. Its top edge must sit on the header's bottom edge, with
// no strip of scrolling content showing between them (the gap that appeared on phones when the bar was pinned at 74 px).

async function scrollIntoParents(page: import('@playwright/test').Page) {
  await page.evaluate(() => {
    const el = document.getElementById('parents')!;
    window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top + 500, behavior: 'instant' });
  });
  await page.waitForTimeout(300);
}

async function edges(page: import('@playwright/test').Page) {
  return page.evaluate(() => ({
    header: Math.round(document.querySelector('.fixed.inset-x-0.top-0')!.getBoundingClientRect().bottom),
    bar: Math.round(document.querySelector('nav[aria-label="Jump to a group"]')!.getBoundingClientRect().top),
  }));
}

test.beforeEach(async ({ page }) => {
  await noConsentBanner(page);
});

test.describe('phone (390 wide)', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('the stuck jump bar sits directly under the header', async ({ page }) => {
    await page.goto('/testimonials');
    await scrollIntoParents(page);
    const { header, bar } = await edges(page);
    expect(Math.abs(bar - header), `bar top ${bar}, header bottom ${header}`).toBeLessThanOrEqual(1);
  });
});

test.describe('desktop (1440 wide)', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('the stuck jump bar sits directly under the header', async ({ page }) => {
    await page.goto('/testimonials');
    await scrollIntoParents(page);
    const { header, bar } = await edges(page);
    expect(Math.abs(bar - header), `bar top ${bar}, header bottom ${header}`).toBeLessThanOrEqual(1);
  });
});
