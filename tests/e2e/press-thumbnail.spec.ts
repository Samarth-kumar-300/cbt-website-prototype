import { expect, test, type Page } from '@playwright/test';
import { RELEASES, releasesNewestFirst } from '../../components/pages/press/content';
import { COVERAGE } from '../../components/pages/press/coverage';
import { HEADLINE_TIERS } from '../../components/pages/press/thumbnail/fit';
import { LIGHT_CASES, STRESS_CASES } from '../../components/pages/press/thumbnail/samples';
import { noConsentBanner, overflowAt } from './helpers';

test.beforeEach(async ({ page }) => noConsentBanner(page));

type Tiers = Record<string, { size: number; lines: number }>;

/**
 * Measures every thumbnail on the page and returns a list of broken rules (empty when all is well). Runs in the browser, so it
 * must not use anything from this file. Rules: the logo inside the poster; every line of text inside the text zone and
 * clear of the logo and the art; no type badge; text clear of the bottom edge; no text scrolling sideways; headline in the brand
 * heading font; headline size equal to its step's share of the poster width (so it scales as one piece).
 */
function measure(tiers: Tiers): string[] {
  const out: string[] = [];
  const posters = Array.from(document.querySelectorAll<HTMLElement>('[data-testid="press-thumbnail"]'));
  posters.forEach((root, index) => {
    const R = root.getBoundingClientRect();
    const tag = `${root.closest<HTMLElement>('[data-case]')?.dataset.case ?? 'card ' + index}@${Math.round(R.width)}`;
    const part = (p: string) => root.querySelector<HTMLElement>(`[data-part="${p}"]`);
    const tol = 0.75;
    const zone = part('text')!.getBoundingClientRect();
    const logo = part('logo')!.getBoundingClientRect();
    const art = part('art')?.getBoundingClientRect();
    const within = (name: string, r: DOMRect, bleeds = false) => {
      // Art may run off the bottom and right edges on purpose (the frame crops it); it may not run off the left or top.
      if (r.left < R.left - tol || r.top < R.top - tol || (!bleeds && (r.right > R.right + tol || r.bottom > R.bottom + tol))) out.push(`${tag}: ${name} leaves the poster`);
    };
    within('logo', logo);
    if (part('badge')) out.push(`${tag}: has a type badge`);
    if (art) within('art', art, true);
    const lines: DOMRect[] = [];
    for (const name of ['headline', 'subline']) {
      const el = part(name);
      if (!el) continue;
      if (el.scrollWidth > el.clientWidth + 1) out.push(`${tag}: ${name} scrolls sideways`);
      const box = el.getBoundingClientRect();
      if (box.top < zone.top - tol || box.bottom > zone.bottom + tol) out.push(`${tag}: ${name} box leaves the text zone vertically`);
      const range = document.createRange();
      range.selectNodeContents(el);
      for (const r of Array.from(range.getClientRects())) {
        // Lines cut off by the line limit still exist in the layout but are hidden, so only the visible ones count. A line is visible
        // when its centre is inside the box (its rectangle is a little taller than its line spacing, so the edges would mislead).
        if ((r.top + r.bottom) / 2 >= box.bottom) continue;
        lines.push(r);
        if (r.left < zone.left - tol || r.right > zone.right + tol) out.push(`${tag}: ${name} runs out of its zone`);
      }
    }
    const touches = (a: DOMRect, b: DOMRect) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    for (const r of lines) {
      if (touches(r, logo)) out.push(`${tag}: text touches the logo`);
      if (root.dataset.art !== 'plain' && art && touches(r, art)) out.push(`${tag}: text touches the art`);
      if (r.bottom > R.bottom - 0.04 * R.width) out.push(`${tag}: text too close to the bottom edge`);
    }
    if (art && root.dataset.art !== 'plain' && zone.right > art.left + tol) out.push(`${tag}: text zone reaches the art`);
    const head = part('headline')!;
    const step = tiers[root.dataset.tier!];
    const ratio = parseFloat(getComputedStyle(head).fontSize) / R.width;
    if (Math.abs(ratio - step.size / 100) > 0.002) out.push(`${tag}: headline is not ${step.size}% of the width (${(ratio * 100).toFixed(2)}%)`);
    if (!/Nunito/.test(getComputedStyle(head).fontFamily)) out.push(`${tag}: headline is not in the heading font`);
  });
  return out;
}

const check = (page: Page) => page.evaluate(measure, HEADLINE_TIERS as unknown as Tiers);

test('every sample, at phone, card and share widths, stays inside its zones', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/kit/press-thumbnail');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('[data-testid="press-thumbnail"]')).toHaveCount((STRESS_CASES.length + LIGHT_CASES.length) * 3);
  expect(await check(page)).toEqual([]);
});

test('the posters are 16:9 and their text keeps its proportions as the page narrows', async ({ page }) => {
  await page.goto('/kit/press-thumbnail');
  await page.evaluate(() => document.fonts.ready);
  const sizes = await page.evaluate(() => {
    const row = Array.from(document.querySelectorAll<HTMLElement>('[data-case="product"] [data-testid="press-thumbnail"]'));
    return row.map((el) => {
      const r = el.getBoundingClientRect();
      return { w: r.width, h: r.height, font: parseFloat(getComputedStyle(el.querySelector('[data-part="headline"]')!).fontSize) };
    });
  });
  for (const s of sizes) expect(s.w / s.h).toBeCloseTo(16 / 9, 1);
  const ratios = sizes.map((s) => s.font / s.w);
  expect(Math.max(...ratios) - Math.min(...ratios)).toBeLessThan(0.002);
});

test('the real cards on the list page keep every rule at every page width', async ({ page }) => {
  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/press');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('[data-testid="press-thumbnail"]')).toHaveCount(releasesNewestFirst().length + COVERAGE.filter((c) => !c.hidden).length);
    expect(await check(page), `${width}px`).toEqual([]);
    expect(await overflowAt(page, '/press', width), `page overflow at ${width}px`).toBeLessThanOrEqual(0);
  }
});

test('each card shows its type pill and a thumbnail of that type', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/press');
  const cards = page.locator('main a[href^="/press/"]:not([href*="#"])');
  for (const [i, r] of releasesNewestFirst().entries()) {
    const kind = r.thumbnail!.kind!;
    await expect(cards.nth(i).locator('[data-testid="press-thumbnail"]')).toHaveAttribute('data-kind', kind);
    await expect(cards.nth(i)).toContainText({ news: 'News', product: 'Product', event: 'Event', insight: 'Insight' }[kind]);
  }
});

test('a pinned coverage card that is shown is first, and its pill and thumbnail say News', async ({ page }) => {
  const pinned = COVERAGE.find((c) => c.featured && !c.hidden);
  test.skip(!pinned, 'no pinned coverage is shown right now');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/press');
  const first = page.locator('main a:has([data-testid="press-thumbnail"])').first();
  await expect(first).toHaveAttribute('href', pinned!.url);
  await expect(first.locator('[data-testid="press-thumbnail"]')).toHaveAttribute('data-kind', pinned!.thumbnail!.kind!);
  await expect(first.locator('span').filter({ hasText: /^News$/ })).toHaveCount(1);
});
