import { test, expect } from '@playwright/test';
import { noConsentBanner } from './helpers';

test.beforeEach(async ({ page }) => noConsentBanner(page));

const ROUTES = ['/', '/about', '/contact-us', '/parents', '/schools', '/therapy-centres'];

const scrollThrough = async (page: import('@playwright/test').Page) => {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 400) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(70);
  }
  await page.waitForTimeout(1500);
};

for (const route of ROUTES) {
  test(`${route}: every rendered group reaches its final state, no console errors, no overflow at 390px`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route, { waitUntil: 'networkidle' });
    await scrollThrough(page);
    const stuck = await page
      .locator('[data-reveal-group="pending"], [data-reveal="pending"]')
      .evaluateAll((els) => els.filter((e) => (e as HTMLElement).offsetParent !== null).length);
    expect(stuck).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test(`${route}: with JavaScript off every heading is in the HTML and nothing is hidden`, async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(route);
    expect(await page.locator('h1').count()).toBeGreaterThan(0);
    expect(await page.locator('[data-reveal="pending"], [data-reveal-group="pending"]').count()).toBe(0);
    await ctx.close();
  });

  test(`${route}: reduced motion shows final state immediately`, async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(route, { waitUntil: 'networkidle' });
    const faded = await page
      .locator('.reveal, .reveal-group > *')
      .evaluateAll((els) => els.filter((e) => (e as HTMLElement).offsetParent !== null && getComputedStyle(e).opacity !== '1').length);
    expect(faded).toBe(0);
    await ctx.close();
  });
}

test('an anchor jump lands on visible content', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/therapy-centres#get-in-touch', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  // The page has two #get-in-touch sections (pre-existing); the browser jumps to the first.
  const target = page.locator('#get-in-touch').first();
  await expect(target.locator('h2')).toBeInViewport();
  const op = await target.evaluate((el) => getComputedStyle(el.closest('.reveal') ?? el).opacity);
  expect(op).toBe('1');
});

test('stagger groups start hidden and are revealed once scrolled to', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/case-studies', { waitUntil: 'networkidle' });
  const pendingChild = page.locator('[data-reveal-group="pending"] > *').first();
  await expect(pendingChild).toHaveCSS('opacity', '0');
  const group = page.locator('[data-reveal-group]').last();
  await group.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  await expect(group).toHaveAttribute('data-reveal-group', 'shown');
  await expect(group.locator('> *').first()).toHaveCSS('opacity', '1');
});

test.describe('therapy centres skills scroll normally', () => {
  const region = (page: import('@playwright/test').Page) => page.getByRole('region', { name: 'Skills' });

  test('desktop shows all 10 cards in a grid, 5 across, with no sideways movement', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/therapy-centres', { waitUntil: 'networkidle' });
    const r = region(page);
    await r.scrollIntoViewIfNeeded();
    const rows = await r.locator('> *').evaluateAll((els) => {
      const tops = els.map((e) => Math.round(e.getBoundingClientRect().top));
      return { count: els.length, rows: new Set(tops).size, perRow: tops.filter((t) => t === tops[0]).length };
    });
    expect(rows).toEqual({ count: 10, rows: 2, perRow: 5 });
    await expect(r.getByText('Expressive Skill')).toBeInViewport();
    expect(await r.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    await expect(page.getByRole('button', { name: 'Next Skills' })).toHaveCount(0);
    await expect(page.locator('.hscroll-pinned')).toHaveCount(0);
  });

  test('tablet shows 3 cards across', async ({ page }) => {
    await page.setViewportSize({ width: 820, height: 1000 });
    await page.goto('/therapy-centres', { waitUntil: 'networkidle' });
    const r = region(page);
    await r.scrollIntoViewIfNeeded();
    const perRow = await r.locator('> *').evaluateAll((els) => {
      const tops = els.map((e) => Math.round(e.getBoundingClientRect().top));
      return tops.filter((t) => t === tops[0]).length;
    });
    expect(perRow).toBe(3);
  });

  test('phone shows one swipe row, nothing is pinned, and the page scrolls past it normally', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/therapy-centres', { waitUntil: 'networkidle' });
    const r = region(page);
    await r.scrollIntoViewIfNeeded();
    const tops = await r.locator('> *').evaluateAll((els) => new Set(els.map((e) => Math.round(e.getBoundingClientRect().top))).size);
    expect(tops).toBe(1);
    expect(await r.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeGreaterThan(100); // more cards to swipe to
    await r.evaluate((el) => { el.scrollLeft = el.scrollWidth; });
    await expect(r.getByText('Expressive Skill')).toBeInViewport();
    // the row moves with the page: scrolling down moves it up by the same distance
    await r.evaluate((el) => { el.scrollLeft = 0; });
    const before = (await r.boundingBox())!.y;
    await page.mouse.wheel(0, 200);
    await page.waitForTimeout(300);
    expect(Math.round(before - (await r.boundingBox())!.y)).toBe(200);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over).toBeLessThanOrEqual(0);
  });

  test('section order: hero, what we believe, skills, film, clinical evidence, FAQ', async ({ page }) => {
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/therapy-centres', { waitUntil: 'networkidle' });
      const ys = await page.evaluate(() => {
        const y = (t: string) => [...document.querySelectorAll('h1, h2, p')].find((e) => e.textContent?.trim().startsWith(t))!.getBoundingClientRect().top + window.scrollY;
        return [y('What we believe'), y('Skills empowering'), y('Progress is Priceless'), y('CLINICAL EVIDENCE'), y('Frequently Asked')];
      });
      expect(ys, `ascending at ${width}px`).toEqual([...ys].sort((a, b) => a - b));
    }
  });
});
