import { existsSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { noConsentBanner } from './helpers';

const MEDIA = /\/media\/testimonials\/|amazonaws\.com\//;
const HEADER_AND_BAR = 130; // 74 px header plus the jump bar
const SAMPLE_1 = '/media/testimonials/sample-voice-1.m4a';

// Videos are stubbed to an empty file. The sample audio is left alone, so a test can play a real clip.
test.beforeEach(async ({ page }) => {
  await noConsentBanner(page);
  await page.route((url) => MEDIA.test(url.toString()) && !url.pathname.endsWith('.m4a'), (route) => route.fulfill({ status: 200, contentType: 'video/mp4', body: '' }));
});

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
const spied = (page: Page) => page.evaluate(() => {
  const w = window as unknown as { __plays: string[]; __pauses: string[] };
  return { plays: w.__plays, pauses: w.__pauses };
});

/** Collapses consecutive repeats, so a clip that is started twice in dev mode counts once. */
const dedupe = (list: string[]) => list.filter((v, i) => v !== list[i - 1]);

/** Opens the Parents grid's hidden cards: 2 more at desktop width, 5 more on a phone. */
async function showAllParents(page: Page) {
  await page.locator('#parents').getByRole('button', { name: /^Show \d+ more$/ }).click();
}

test.describe('desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('shows the sections, the jump bar and every story once', async ({ page }) => {
    await page.goto('/testimonials');
    await expect(page.getByRole('heading', { level: 2, name: 'Parents' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Therapists and centres' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Schools' })).toBeVisible();
    // Before Show more: videos come first in each group. Parents shows the reel and 6 videos, Therapists 4 videos and 1 written card, Schools 2 videos.
    await expect(page.getByRole('button', { name: /^Watch / })).toHaveCount(13);
    await expect(page.getByRole('button', { name: /^Read / })).toHaveCount(1);
    await expect(page.getByRole('figure')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Watch Pavani/ })).toHaveCount(1);
  });

  test('audio is a card in the Parents grid: 6 shown, then Show 7 more reveals the other videos and the 3 sample clips in order', async ({ page }) => {
    await page.goto('/testimonials');
    const parents = page.locator('#parents');
    const grid = parents.locator('[data-story-grid]');
    await expect(page.getByRole('heading', { level: 3, name: 'Listen' })).toHaveCount(0);
    await expect(grid.locator('[data-story-card]')).toHaveCount(6);
    await expect(parents.getByRole('button', { name: 'Show 7 more' })).toBeVisible();
    await showAllParents(page);
    await expect(grid.locator('[data-story-card]')).toHaveCount(13);
    await expect(grid.locator('[data-story-card]').nth(6)).toBeFocused();
    const samples = grid.getByRole('button', { name: /^Listen to Sample voice/ });
    await expect(samples).toHaveCount(3);
    for (const b of await samples.all()) await expect(b.getByText('Sample', { exact: true })).toBeVisible();
    await expect(samples.nth(0)).toHaveAccessibleName('Listen to Sample voice 1, Parent, 21 sec');
    // The voice notes come after the new videos.
    const ids = await grid.locator('[data-story-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-story-card')));
    expect(ids.indexOf('harish-parent')).toBeGreaterThan(-1);
    expect(ids.indexOf('harish-parent')).toBeLessThan(ids.indexOf('sample-voice-1'));
    // The reel stays featured, and the video and written counts are unchanged.
    await expect(parents.locator('[data-story-featured]')).toHaveCount(1);
    await expect(page.getByRole('button', { name: /^Watch / })).toHaveCount(15);
    await expect(page.getByRole('button', { name: /^Read / })).toHaveCount(3);
  });

  test('an audio card opens a viewer that starts the clip, and Escape pauses it and returns focus', async ({ page }) => {
    await page.addInitScript(PLAY_SPY);
    await page.goto('/testimonials');
    await showAllParents(page);
    const card = page.getByRole('button', { name: 'Listen to Sample voice 1, Parent, 21 sec' });
    await card.click();
    const dialog = page.getByRole('dialog', { name: 'Sample voice 1, Parent' });
    const audio = dialog.locator('audio');
    await expect(audio).toHaveAttribute('src', SAMPLE_1);
    await expect(audio).toHaveAttribute('controls', '');
    await expect(audio).toHaveJSProperty('autoplay', false);
    // Dev mode runs effects twice (play, pause, play), so check that the clip is played and nothing else is.
    await expect.poll(async () => (await spied(page)).plays).toContain(SAMPLE_1);
    expect(new Set((await spied(page)).plays)).toEqual(new Set([SAMPLE_1]));
    await dialog.getByRole('button', { name: 'Transcript' }).click();
    await expect(dialog.getByText(/^This is a sample recording, added so you can see how a voice note will look/)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(card).toBeFocused();
    await expect.poll(async () => (await spied(page)).pauses).toContain(SAMPLE_1);
  });

  test('while an audio viewer is open the rest of the page is out of reach, and closing it pauses the clip', async ({ page }) => {
    await page.addInitScript(PLAY_SPY);
    await page.goto('/testimonials');
    await showAllParents(page);
    await page.getByRole('button', { name: 'Listen to Sample voice 1, Parent, 21 sec' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(1);
    // The rest of the page is inert while the viewer is open, so the other card cannot be reached.
    expect(await page.getByRole('button', { name: 'Listen to Sample voice 2, Parent, 27 sec' }).evaluate((el) => !!el.closest('[inert]'))).toBe(true);
    await page.keyboard.press('Escape');
    await expect.poll(async () => (await spied(page)).pauses).toContain(SAMPLE_1);
    await page.getByRole('button', { name: 'Listen to Sample voice 2, Parent, 27 sec' }).click();
    // Dev mode plays each clip twice (StrictMode), so collapse repeats before checking the order.
    await expect.poll(async () => dedupe((await spied(page)).plays)).toEqual([SAMPLE_1, '/media/testimonials/sample-voice-2.m4a']);
    await page.keyboard.press('Escape');
  });

  test('a sample clip really plays when its file is present, and its position moves', async ({ page }) => {
    test.skip(!existsSync('public/media/testimonials/sample-voice-1.m4a'), 'the sample file is not in this checkout');
    await page.goto('/testimonials');
    await showAllParents(page);
    await page.getByRole('button', { name: 'Listen to Sample voice 1, Parent, 21 sec' }).click();
    const audio = page.getByRole('dialog').locator('audio');
    await expect(audio).toHaveAttribute('src', SAMPLE_1);
    const position = () => audio.evaluate((a: HTMLAudioElement) => a.currentTime);
    await expect.poll(position, { timeout: 10000 }).toBeGreaterThan(0.2);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('loads no video until the picture is pressed, then plays it in the card with no dialog', async ({ page }) => {
    await page.goto('/testimonials');
    const play = page.getByRole('button', { name: /^Watch Swathi/ });
    await expect(page.locator('video')).toHaveCount(0);
    await play.click();
    const card = page.locator('[data-story-card="swathi"]');
    await expect(card.locator('video')).toHaveAttribute('src', /\/media\/testimonials\/swathi\.mp4$/);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(card.getByRole('button', { name: 'Close video' })).toHaveCount(0);
  });

  test('a written card opens the full quote in a dialog, and Escape returns focus to the card', async ({ page }) => {
    await page.goto('/testimonials');
    const card = page.getByRole('button', { name: /^Read Dr Chandrashekhar/ });
    await card.click();
    const dialog = page.getByRole('dialog', { name: 'Dr Chandrashekhar, Therapist Director, Resplice Child Development Center' });
    await expect(dialog.locator('blockquote')).toContainText('maintaining continuity was a challenge.');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(card).toBeFocused();
  });

  test('a jump link lands the group below the header and the jump bar', async ({ page }) => {
    await page.goto('/testimonials');
    await page.getByRole('navigation', { name: 'Jump to a group' }).getByRole('link', { name: 'Schools' }).click();
    await expect(page).toHaveURL(/#schools$/);
    await page.waitForTimeout(1500); // the smooth scroll takes a moment
    const top = await page.locator('#schools').evaluate((el) => el.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(HEADER_AND_BAR);
    expect(top).toBeLessThan(400);
  });

  test('opening /testimonials#schools lands the Schools block clear of the header', async ({ page }) => {
    await page.goto('/testimonials#schools');
    // The page scrolls smoothly to the anchor, so wait for it to arrive instead of guessing how long it takes.
    const top = () => page.locator('#schools').evaluate((el) => el.getBoundingClientRect().top);
    await expect.poll(top, { timeout: 5000 }).toBeLessThan(500);
    await page.waitForTimeout(1500);
    expect(await top()).toBeGreaterThanOrEqual(HEADER_AND_BAR);
  });

  test('a video that fails to load shows a message in its card and the page keeps working', async ({ page }) => {
    await page.route('**/media/testimonials/swathi.mp4', (route) => route.abort());
    await page.goto('/testimonials');
    await page.getByRole('button', { name: /^Watch Swathi/ }).click();
    await expect(page.locator('[data-story-card="swathi"]').getByRole('alert')).toContainText('isn’t loading');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Watch Pavani/ })).toBeVisible();
  });

  test('an audio clip that fails to load shows the message in its viewer, and Escape closes it', async ({ page }) => {
    await page.route('**/sample-voice-2.m4a', (route) => route.abort());
    await page.goto('/testimonials');
    await showAllParents(page);
    await page.getByRole('button', { name: 'Listen to Sample voice 2, Parent, 27 sec' }).click();
    await expect(page.getByRole('dialog').getByRole('alert')).toContainText('This audio isn’t loading. Check your connection and try again.');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
});

test.describe('phone, portrait', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });

  test('has no horizontal overflow, with cards full width and every control at least 44 px tall', async ({ page }) => {
    await page.goto('/testimonials');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const cards = page.getByRole('button', { name: /^(Watch|Read|Listen to) / });
    for (const box of await cards.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { w: r.width, h: r.height }; }))) {
      expect(box.w).toBeGreaterThan(300);
      expect(box.h).toBeGreaterThanOrEqual(44);
    }
    const links = page.getByRole('navigation', { name: 'Jump to a group' }).getByRole('link');
    for (const h of await links.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) expect(h).toBeGreaterThanOrEqual(44);
  });

  test('the jump bar scrolls sideways inside itself, not the page', async ({ page }) => {
    await page.goto('/testimonials');
    const nav = page.getByRole('navigation', { name: 'Jump to a group' });
    const fits = await nav.evaluate((el) => el.scrollWidth <= el.clientWidth + 1);
    // Either all three links fit, or the bar scrolls on its own. The page must not.
    expect(fits || (await nav.evaluate((el) => getComputedStyle(el).overflowX)) === 'auto').toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });

  test('a playing video fits the screen and its controls are reachable', async ({ page }) => {
    await page.goto('/testimonials');
    await page.getByRole('button', { name: /^Watch Swathi/ }).tap();
    const video = (await page.locator('[data-story-card="swathi"] video').boundingBox())!;
    expect(video.x).toBeGreaterThanOrEqual(0);
    expect(video.x + video.width).toBeLessThanOrEqual(375);
    for (const name of [/^Playback speed/, 'Mute', 'Full screen']) {
      const box = (await page.getByRole('button', { name }).boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
});

test.describe('phone, landscape', () => {
  test.use({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true });

  test('the player controls stay inside the video box', async ({ page }) => {
    await page.goto('/testimonials');
    await page.getByRole('button', { name: /^Watch Swathi/ }).tap();
    const video = (await page.locator('[data-story-card="swathi"] video').boundingBox())!;
    for (const name of [/^Playback speed/, 'Mute', 'Full screen']) {
      const box = (await page.getByRole('button', { name }).boundingBox())!;
      expect(box.y).toBeGreaterThanOrEqual(video.y);
      expect(box.y + box.height).toBeLessThanOrEqual(video.y + video.height);
    }
  });

  test('the failure message stays inside the video box', async ({ page }) => {
    await page.route('**/media/testimonials/swathi.mp4', (route) => route.abort());
    await page.goto('/testimonials');
    await page.getByRole('button', { name: /^Watch Swathi/ }).tap();
    const card = page.locator('[data-story-card="swathi"]');
    await expect(card.getByRole('alert')).toBeVisible();
    const alert = (await card.getByRole('alert').boundingBox())!;
    const video = (await card.locator('video').boundingBox())!;
    expect(alert.y).toBeGreaterThanOrEqual(video.y);
    expect(alert.y + alert.height).toBeLessThanOrEqual(video.y + video.height + 1);
  });
});

test.describe('narrow phone', () => {
  test.use({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });

  test('the longest role text wraps without overflow', async ({ page }) => {
    await page.goto('/testimonials');
    await expect(page.getByText('Deputy Director (Admn.) Incharge, NIEPID')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});

/** Each card grid on the page, with the boxes of its cards. */
async function grids(page: import('@playwright/test').Page) {
  return page.locator('[data-story-grid] > [data-reveal-group]').evaluateAll((els) =>
    els.map((g) => {
      const gr = g.getBoundingClientRect();
      return { left: gr.left, right: gr.right, cards: [...g.children].map((c) => { const r = c.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, w: r.width, h: r.height }; }) };
    }),
  );
}

const spacing = (page: import('@playwright/test').Page) =>
  page.evaluate(() => {
    const hero = document.querySelector('main section')!.getBoundingClientRect();
    const chip = document.querySelector('nav[aria-label="Jump to a group"] a')!.getBoundingClientRect();
    const h2 = document.querySelector('h2')!.getBoundingClientRect();
    return { heroToChip: chip.top - hero.bottom, chipToHeading: h2.top - chip.bottom };
  });

for (const [width, hero, heading] of [[1440, 32, 40], [1024, 32, 40], [768, 24, 28]] as const) {
  test.describe(`card grid at ${width}`, () => {
    test.use({ viewport: { width, height: 900 } });

    test('cards are all the same size and rows start at the left edge', async ({ page }) => {
      await page.goto('/testimonials');
      for (const grid of await grids(page)) {
        for (const c of grid.cards) {
          expect(Math.abs(c.w - grid.cards[0].w)).toBeLessThanOrEqual(1);
          expect(Math.abs(c.h - grid.cards[0].h)).toBeLessThanOrEqual(1);
          expect(c.right).toBeLessThanOrEqual(grid.right + 1);
        }
        expect(Math.abs(Math.min(...grid.cards.map((c) => c.left)) - grid.left)).toBeLessThanOrEqual(1);
      }
    });

    test('spacing between the hero, the chips and the first heading', async ({ page }) => {
      await page.goto('/testimonials');
      const m = await spacing(page);
      expect(Math.abs(m.heroToChip - hero)).toBeLessThanOrEqual(4);
      expect(Math.abs(m.chipToHeading - heading)).toBeLessThanOrEqual(4);
    });
  });
}

test.describe('card grid at 375', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('cards are full width, nothing overflows, spacing is the narrow set', async ({ page }) => {
    await page.goto('/testimonials');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    for (const grid of await grids(page)) for (const c of grid.cards) expect(c.w).toBeGreaterThanOrEqual(300);
    const m = await spacing(page);
    expect(Math.abs(m.heroToChip - 24)).toBeLessThanOrEqual(4);
    expect(Math.abs(m.chipToHeading - 28)).toBeLessThanOrEqual(4);
  });
});
