import { expect, test } from '@playwright/test';
import { noConsentBanner, overflowAt, WIDTHS } from './helpers';
import { MEDIA_CONTACT, PRESS_PAGE, formatDateline, releasesNewestFirst } from '../../components/pages/press/content';

const releases = releasesNewestFirst();
const first = releases[0];
const second = releases[1];

test.beforeEach(async ({ page }) => noConsentBanner(page));

// A card is one link around the cover, meta line, title, excerpt and Read more, like the blog and case study cards.
const cardsOf = (page: import('@playwright/test').Page) => page.locator('main a[href^="/press/"]:not([href*="#"])');

test('press list: masthead, one card per release with date and excerpt, media enquiries', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/press');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(PRESS_PAGE.title);
  const cards = cardsOf(page);
  await expect(cards).toHaveCount(releases.length);
  await expect(cards.first().getByRole('heading', { level: 2 })).toHaveText(first.headline);
  await expect(cards.first().locator('time')).toHaveAttribute('datetime', first.date);
  await expect(cards.first().getByText(first.subheadline)).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Media enquiries' })).toBeVisible();
});

test('press list: cards sit three across on desktop, two on a tablet and one on a phone, like the blog', async ({ page }) => {
  await page.goto('/press');
  const cards = cardsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  const [a, b] = [await cards.nth(0).boundingBox(), await cards.nth(1).boundingBox()];
  expect(Math.abs(a!.y - b!.y), 'same row at 1440px').toBeLessThan(2);
  await page.setViewportSize({ width: 768, height: 900 });
  const [e, f] = [await cards.nth(0).boundingBox(), await cards.nth(1).boundingBox()];
  expect(Math.abs(e!.y - f!.y), 'same row at 768px').toBeLessThan(2);
  await page.setViewportSize({ width: 375, height: 800 });
  const [c, d] = [await cards.nth(0).boundingBox(), await cards.nth(1).boundingBox()];
  expect(d!.y, 'stacked at 375px').toBeGreaterThan(c!.y + c!.height - 1);
});

test('press list: clicking a card opens its release', async ({ page }) => {
  await page.goto('/press');
  await cardsOf(page).nth(1).click();
  await expect(page).toHaveURL(new RegExp(`/press/${second.slug}$`));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(second.headline);
});

test('press detail: the release follows the structure in order', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`/press/${first.slug}`);
  // The headline is split into line spans by TextReveal, so collapse the newlines between lines before searching.
  const text = (await page.locator('main').innerText()).replace(/\s+/g, ' ');
  const parts = [first.notice, first.headline, first.subheadline, formatDateline(first), first.context.heading, first.quote.text.slice(0, 40), first.nextSteps.heading, 'About CognitiveBotics', 'Media contact'];
  const at = parts.map((p) => text.indexOf(p));
  at.forEach((i, n) => expect(i, `"${parts[n]}" is on the page`).toBeGreaterThanOrEqual(0));
  expect([...at].sort((a, b) => a - b)).toEqual(at);
});

test('press detail: the quote sits on the side beside the text on desktop and after body 1 on a phone', async ({ page }) => {
  await page.goto(`/press/${first.slug}`);
  const side = page.getByRole('complementary', { name: 'Quote and media' });
  const lead = page.locator('article p', { hasText: first.lead.slice(0, 30) });
  await page.setViewportSize({ width: 1440, height: 900 });
  const [s, l] = [await side.boundingBox(), await lead.boundingBox()];
  expect(s!.x, 'side column is right of the text').toBeGreaterThan(l!.x + l!.width - 1);
  await page.setViewportSize({ width: 375, height: 800 });
  const [s2, l2] = [await side.boundingBox(), await lead.boundingBox()];
  expect(s2!.y, 'side items come after the lead on a phone').toBeGreaterThan(l2!.y);
  await expect(side.locator('video')).toHaveCount(first.format === 'video' ? 1 : 0);
});

test('press detail: the video release shows its video on the side, the wire release does not', async ({ page }) => {
  const video = releases.find((r) => r.format === 'video')!;
  const wire = releases.find((r) => r.format === 'wire')!;
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`/press/${video.slug}`);
  const player = page.getByRole('complementary', { name: 'Quote and media' }).locator('video');
  await expect(player).toBeVisible();
  await expect(player).toHaveAttribute('controls', '');
  await page.goto(`/press/${wire.slug}`);
  await expect(page.locator('main video')).toHaveCount(0);
});

test('press detail: the article is text only at every width, with no closing panel or more row', async ({ page }) => {
  await page.goto(`/press/${first.slug}`);
  for (const w of [375, 1440]) {
    await page.setViewportSize({ width: w, height: 900 });
    await expect(page.locator('article svg, article img')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 2, name: 'More press releases' })).toHaveCount(0);
  }
  for (const b of first.context.blocks) await expect(page.getByRole('heading', { level: 3, name: b.heading })).toBeVisible();
});

test('press detail: the contact has real mailto and tel links', async ({ page }) => {
  await page.goto(`/press/${first.slug}`);
  await expect(page.locator(`main a[href="mailto:${MEDIA_CONTACT.email}"]:visible`).first()).toBeVisible();
  await expect(page.locator('main a[href^="tel:"]:visible').first()).toHaveAttribute('href', 'tel:+914055550100');
});

test('press detail: the about link from the list lands below the fixed header', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`/press/${first.slug}#about`);
  const top = await page.locator('#about h2').evaluate((e) => e.getBoundingClientRect().top);
  expect(top).toBeGreaterThan(70);
});

test('press pages: no horizontal overflow at any width', async ({ page }) => {
  for (const route of ['/press', ...releases.map((r) => `/press/${r.slug}`)]) {
    for (const w of WIDTHS) {
      expect(await overflowAt(page, route, w), `${route} at ${w}px`).toBeLessThanOrEqual(0);
    }
  }
});

test('press detail: a very long headline and unbroken contact text never push the page sideways', async ({ page }) => {
  for (const w of [375, 768]) {
    await page.setViewportSize({ width: w, height: 800 });
    await page.goto(`/press/${first.slug}`);
    await page.evaluate(() => {
      document.querySelector('main h1')!.textContent = 'Extraordinarily'.repeat(6) + ' announcement text that keeps going so the headline wraps across many lines on a phone screen';
      document.querySelectorAll<HTMLAnchorElement>('main a[href^="mailto:"]').forEach((a) => {
        a.textContent = 'a'.repeat(70) + '@example.com';
      });
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${w}px`).toBeLessThanOrEqual(0);
  }
});

test('press: an unknown release returns 404', async ({ page }) => {
  const res = await page.goto('/press/this-release-does-not-exist');
  expect(res!.status()).toBe(404);
});

test('press: the footer and the Inside CognitiveBotics menu both lead to the list', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.locator('footer a:visible', { hasText: 'Press releases' }).first().click();
  await expect(page).toHaveURL(/\/press$/);
  await page.goto('/');
  await page.getByRole('button', { name: 'Inside CognitiveBotics' }).click();
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: /^Press releases/ }).click();
  await expect(page).toHaveURL(/\/press$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(PRESS_PAGE.title);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the release reads in full from the server HTML', async ({ page }) => {
    await page.goto(`/press/${first.slug}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(first.headline);
    await expect(page.locator('main blockquote')).toContainText(first.quote.text.slice(0, 40));
  });
});
