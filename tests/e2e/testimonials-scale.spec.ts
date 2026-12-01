import { expect, test, type Page } from '@playwright/test';
import { noConsentBanner } from './helpers';

const MEDIA = /\/media\/testimonials\/|amazonaws\.com\//;
const WIDTHS = [1440, 1024, 768, 390];

test.beforeEach(async ({ page }) => {
  await noConsentBanner(page);
  await page.route(MEDIA, (route) => route.fulfill({ status: 200, contentType: 'video/mp4', body: '' }));
});

type Box = { left: number; right: number; top: number; w: number; h: number };
type Grid = { sample: string | null; left: number; right: number; cards: Box[] };

/** Every card grid on the page, with the box of each of its cards. */
async function grids(page: Page): Promise<Grid[]> {
  return page.locator('[data-story-grid] > [data-reveal-group]').evaluateAll((els) =>
    els.map((g) => {
      const gr = g.getBoundingClientRect();
      return {
        sample: g.closest('[data-sample]')?.getAttribute('data-sample') ?? null,
        left: gr.left,
        right: gr.right,
        cards: [...g.children].map((c) => { const r = c.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, w: r.width, h: r.height }; }),
      };
    }),
  );
}

/** Invariants (a) to (c): one size for every card, rows that start at the left edge, no horizontal overflow. */
async function expectFixedCards(page: Page) {
  const all = await grids(page);
  expect(all.length).toBeGreaterThan(0);
  const first = all[0].cards[0];
  for (const grid of all) {
    for (const c of grid.cards) {
      expect(Math.abs(c.w - first.w), `${grid.sample} width`).toBeLessThanOrEqual(1);
      expect(Math.abs(c.h - first.h), `${grid.sample} height`).toBeLessThanOrEqual(1);
      expect(c.right, `${grid.sample} right edge`).toBeLessThanOrEqual(grid.right + 1);
    }
    // The first card of each row starts at the grid's left edge, and a card that does not start a row sits after another.
    const rowTops = [...new Set(grid.cards.map((c) => Math.round(c.top)))];
    for (const top of rowTops) {
      const row = grid.cards.filter((c) => Math.abs(c.top - top) <= 2);
      expect(Math.abs(Math.min(...row.map((c) => c.left)) - grid.left), `${grid.sample} row at ${top}`).toBeLessThanOrEqual(1);
    }
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
}

async function scrollThrough(page: Page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 600) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(40);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
}

for (const width of WIDTHS) {
  test.describe(`at ${width} wide`, () => {
    test.use({ viewport: { width, height: 900 } });

    test('the real page keeps every card one size, rows left-aligned, with no overflow', async ({ page }) => {
      await page.goto('/testimonials');
      // Some Parents cards sit behind Show more (10 on a phone, 7 otherwise), so open them to measure them too.
      await page.locator('#parents').getByRole('button', { name: /^Show \d+ more$/ }).click();
      await scrollThrough(page);
      await expectFixedCards(page);
    });

    test('the sample page keeps every card one size across all card types and set sizes', async ({ page }) => {
      await page.goto('/kit/testimonials');
      await scrollThrough(page);
      await expectFixedCards(page);
    });

    test('a featured story sits outside the grid at full width, and a block of 1 has no grid', async ({ page }) => {
      await page.goto('/kit/testimonials');
      const info = await page.evaluate(() =>
        [...document.querySelectorAll('[data-sample]')].map((set) => {
          const block = set.querySelector('[data-story-featured]')?.closest('[data-reveal-group]')?.parentElement?.parentElement;
          const f = set.querySelector('[data-story-featured]');
          const grid = set.querySelector('[data-story-grid]');
          const column = f?.parentElement?.getBoundingClientRect();
          const card = f?.querySelector('[data-story-card]')?.getBoundingClientRect();
          return {
            sample: set.getAttribute('data-sample'),
            featured: !!f,
            grid: !!grid,
            inGrid: !!f && !!grid && grid.contains(f),
            fullWidth: !!card && !!column && Math.abs(card.width - column.width) <= 1,
            block: !!block,
          };
        }),
      );
      const by = Object.fromEntries(info.map((i) => [i.sample, i]));
      expect(by.one).toMatchObject({ featured: true, grid: false, fullWidth: true });
      for (const id of ['five', 'twenty-five']) expect(by[id], id).toMatchObject({ featured: true, grid: true, inGrid: false, fullWidth: true });
      for (const id of ['two', 'thirteen', 'long']) expect(by[id], id).toMatchObject({ featured: false, grid: true });
    });
  });
}

test.describe('show more', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  // Every story is a card: a set's grid holds all of its stories except a featured one.
  for (const [sample, grid] of [['thirteen', 13], ['twenty-five', 24]] as const) {
    test(`${sample}: the grid has 6 cards and Show N more, then all of them with focus on the first new card`, async ({ page }) => {
      await page.goto('/kit/testimonials');
      const set = page.locator(`[data-sample="${sample}"]`);
      const cards = set.locator('[data-story-grid] [data-story-card]');
      await expect(cards).toHaveCount(6);
      const more = set.locator('[data-story-grid] ~ button', { hasText: /^Show / });
      await expect(more).toHaveText(`Show ${grid - 6} more`);
      await expect(more).toHaveAttribute('aria-expanded', 'false');
      const box = (await more.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      await more.click();
      await expect(cards).toHaveCount(grid);
      await expect(cards.nth(6)).toBeFocused();
      await page.waitForTimeout(800);
      await expectFixedCards(page);
    });
  }
});

test.describe('viewer', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('a video card plays in place, with no dialog', async ({ page }) => {
    await page.goto('/kit/testimonials');
    const card = page.locator('[data-sample="thirteen"]').getByRole('button', { name: /^Watch Sample parent 0/ });
    await card.scrollIntoViewIfNeeded();
    await card.click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.locator('[data-sample="thirteen"] video')).toHaveCount(1);
  });

  test('a written card opens a dialog, and Escape closes it and returns focus', async ({ page }) => {
    await page.goto('/kit/testimonials');
    const card = page.locator('[data-sample="thirteen"]').getByRole('button', { name: /^Read Sample reader 2/ });
    await card.scrollIntoViewIfNeeded();
    await card.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toHaveCount(1);
    await expect(dialog.locator('blockquote')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(card).toBeFocused();
  });

  test('the featured story plays in place too', async ({ page }) => {
    await page.goto('/kit/testimonials');
    await page.locator('[data-sample="five"] [data-story-featured]').getByRole('button').click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.locator('[data-sample="five"] [data-story-featured] video')).toHaveCount(1);
  });
});

// ---- Audio cards ----

/** Records every play and pause on a media element, by source. The clip itself does not need to play. */
const PLAY_SPY = () => {
  const w = window as unknown as { __plays: string[]; __pauses: string[] };
  w.__plays = [];
  w.__pauses = [];
  HTMLMediaElement.prototype.play = function () {
    w.__plays.push(this.getAttribute('src') ?? '');
    return Promise.resolve();
  };
  HTMLMediaElement.prototype.pause = function () {
    w.__pauses.push(this.getAttribute('src') ?? '');
  };
};

for (const width of WIDTHS) {
  test.describe(`audio cards at ${width} wide`, () => {
    test.use({ viewport: { width, height: 900 } });

    test('audio cards are the same size as the other cards, with no overflow', async ({ page }) => {
      await page.goto('/kit/testimonials');
      await scrollThrough(page);
      const audio = page.getByRole('button', { name: /^Listen to / });
      expect(await audio.count()).toBeGreaterThan(0);
      await expectFixedCards(page);
      const [a, v] = [await audio.first().boundingBox(), await page.locator('[data-sample="thirteen"] [data-story-card]').first().boundingBox()];
      expect(Math.abs(a!.width - v!.width)).toBeLessThanOrEqual(1);
      expect(Math.abs(a!.height - v!.height)).toBeLessThanOrEqual(1);
    });
  });
}

test.describe('audio cards, behaviour', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('the long-name audio card keeps the same height as a short one, and its name and role stay on one line', async ({ page }) => {
    await page.goto('/kit/testimonials');
    const longCard = page.locator('[data-sample="long"] [data-story-card]').nth(1);
    const shortCard = page.locator('[data-sample="voices"] [data-story-card]').first();
    await longCard.scrollIntoViewIfNeeded();
    const height = (card: typeof longCard) => card.evaluate((el) => el.getBoundingClientRect().height);
    expect(Math.abs((await height(longCard)) - (await height(shortCard)))).toBeLessThanOrEqual(1);
    const name = longCard.locator('[data-slot="name"] > span').first();
    expect(await name.evaluate((el) => el.getBoundingClientRect().height)).toBeLessThanOrEqual(23);
    expect(await longCard.locator('[data-slot="role"]').evaluate((el) => el.getBoundingClientRect().height)).toBeLessThanOrEqual(43);
  });

  test('the sample tag, the meta row and every card text are at least 14 px', async ({ page }) => {
    await page.goto('/kit/testimonials');
    const card = page.locator('[data-sample="voices"] [data-story-card]').first();
    const sizes = await card.locator('span, p').evaluateAll((els) => els.filter((e) => e.textContent?.trim()).map((e) => parseFloat(getComputedStyle(e).fontSize)));
    expect(sizes.length).toBeGreaterThan(0);
    for (const px of sizes) expect(px).toBeGreaterThanOrEqual(14);
    expect((await card.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  });

  test('an audio card opens a viewer; a second one cannot open behind it, and closing pauses the clip', async ({ page }) => {
    await page.addInitScript(PLAY_SPY);
    await page.goto('/kit/testimonials');
    const set = page.locator('[data-sample="voices"]');
    await set.scrollIntoViewIfNeeded();
    const one = set.getByRole('button', { name: /^Listen to Sample voice 1,/ });
    await one.click();
    await expect(page.getByRole('dialog')).toHaveCount(1);
    await expect(page.getByRole('dialog').locator('audio')).toHaveCount(1);
    // The rest of the page is inert while the viewer is open, so the other card cannot be reached.
    expect(await set.getByRole('button', { name: /^Listen to Sample voice 2,/ }).evaluate((el) => !!el.closest('[inert]'))).toBe(true);
    await page.keyboard.press('Escape');
    await expect(one).toBeFocused();
    expect(await page.evaluate(() => (window as unknown as { __pauses: string[] }).__pauses)).toContain('/media/testimonials/sample-missing.mp3');
  });

  test('an audio clip that cannot load shows the message in its viewer, and the page keeps working', async ({ page }) => {
    await page.route('**/sample-missing.mp3', (route) => route.abort());
    await page.goto('/kit/testimonials');
    const set = page.locator('[data-sample="voices"]');
    await set.scrollIntoViewIfNeeded();
    await set.getByRole('button', { name: /^Listen to Sample voice 2,/ }).click();
    await expect(page.getByRole('dialog').getByRole('alert')).toContainText('This audio isn’t loading. Check your connection and try again.');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('the voices set shows 6 audio cards, then Show 2 more, with focus on the first new card', async ({ page }) => {
    await page.goto('/kit/testimonials');
    const set = page.locator('[data-sample="voices"]');
    const cards = set.locator('[data-story-grid] [data-story-card]');
    await expect(cards).toHaveCount(6);
    const more = set.getByRole('button', { name: 'Show 2 more' });
    await expect(more).toHaveAttribute('aria-expanded', 'false');
    expect((await more.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await more.click();
    await expect(cards).toHaveCount(8);
    await expect(set.getByRole('button', { name: /^Show / })).toHaveCount(0);
    await expect(cards.nth(6)).toBeFocused();
  });
});
