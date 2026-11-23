import { expect, test } from '@playwright/test';
import { noConsentBanner, overflowAt } from './helpers';
import { researchCards, researchContent } from '../../components/pages/research/content';
import { STUDIES } from '../../components/pages/research/studies';

test.beforeEach(async ({ page }) => noConsentBanner(page));

test('research: header and three entity cards, each with logos, headline, output and one button link', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/research');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Research');
  await expect(page.getByText(researchContent.subtitle)).toBeVisible();
  const cards = page.locator('main article');
  await expect(cards).toHaveCount(3);
  await expect(page.locator('main a[href^="/research/"]')).toHaveCount(3);
  for (const [i, card] of researchCards.entries()) {
    const el = cards.nth(i);
    await expect(el.getByRole('img', { name: 'CognitiveBotics' })).toBeVisible();
    await expect(el.getByText(card.partner.name, { exact: true })).toBeVisible();
    await expect(el.getByRole('heading', { name: card.headline })).toBeVisible();
    await expect(el.locator('p').first()).toHaveText(card.output);
    const link = el.getByRole('link', { name: card.button });
    await expect(link).toHaveAttribute('href', card.href);
  }
});

test('research: cards sit in two columns on desktop and one column on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/research');
  const [a, b] = [await page.locator('main article').nth(0).boundingBox(), await page.locator('main article').nth(1).boundingBox()];
  expect(Math.abs(a!.y - b!.y)).toBeLessThan(2);
  await page.setViewportSize({ width: 375, height: 800 });
  const [c, d] = [await page.locator('main article').nth(0).boundingBox(), await page.locator('main article').nth(1).boundingBox()];
  expect(d!.y).toBeGreaterThan(c!.y + c!.height - 1);
});

test('research: Book a demo goes to /try-demo', async ({ page }) => {
  await page.goto('/research');
  await expect(page.getByRole('link', { name: 'Book a demo' }).first()).toHaveAttribute('href', '/try-demo');
});

test('research: a card opens its detail page', async ({ page }) => {
  await page.goto('/research');
  await page.locator('main article').nth(1).getByRole('link', { name: researchCards[1].button }).click();
  await expect(page).toHaveURL(new RegExp(`${researchCards[1].href}$`));
  await expect(page.getByRole('heading', { level: 1 })).toContainText('12-Month Observational Study');
});

test('research detail: the 24-week outcomes table is visible and scrolls inside its own box, never the page', async ({ page }) => {
  const url = `/research/${STUDIES[0].slug}`;
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(url);
  const region = page.getByRole('region', { name: /table$/ });
  await expect(region).toBeVisible();
  const table = region.getByRole('table');
  await expect(table.getByRole('columnheader')).toHaveCount(4);
  await expect(table.getByRole('row')).toHaveCount(6);
  await expect(table.getByRole('rowheader').first()).toHaveText('Mental age gain');
  for (const w of [375, 768, 1024, 1440]) {
    expect(await overflowAt(page, url, w), `${w}px`).toBeLessThanOrEqual(0);
  }
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  const scrolls = await region.evaluate((el) => el.scrollWidth > el.clientWidth);
  expect(scrolls).toBe(true);
});

test('research: no horizontal overflow at any width', async ({ page }) => {
  for (const w of [375, 768, 1024, 1440]) {
    expect(await overflowAt(page, '/research', w), `${w}px`).toBeLessThanOrEqual(0);
  }
});

for (const study of STUDIES) {
  test.describe(`research detail: ${study.pill}`, () => {
    test('shows the title, copy, status line and a back link', async ({ page }) => {
      await page.goto(`/research/${study.slug}`);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(study.title.slice(0, 40));
      await expect(page.getByText(study.pill).first()).toBeVisible();
      for (const b of study.blocks) {
        if (b.type === 'heading') await expect(page.getByRole('heading', { level: 2, name: b.text })).toBeVisible();
      }
      await expect(page.getByText(study.status)).toBeVisible();
      await expect(page.getByRole('link', { name: '← Back to research' })).toHaveAttribute('href', '/research');
    });

    test('the hero button opens the source in a new tab', async ({ page }) => {
      test.skip(study.button.gate === 'email', 'gated: covered by the email dialog tests below');
      await page.goto(`/research/${study.slug}`);
      const button = page.getByRole('link', { name: study.button.label });
      await expect(button).toHaveAttribute('href', study.button.href);
      await expect(button).toHaveAttribute('target', '_blank');
      await expect(button).toHaveAttribute('rel', 'noopener noreferrer');
    });

    test('Book a demo goes to /try-demo and the share buttons are there', async ({ page }) => {
      await page.goto(`/research/${study.slug}`);
      await expect(page.getByRole('link', { name: 'Book a demo' }).first()).toHaveAttribute('href', '/try-demo');
      for (const label of ['Open Instagram', 'Share on LinkedIn', 'Share on X']) await expect(page.getByRole('button', { name: label })).toBeVisible();
    });

    test('no horizontal overflow at any width', async ({ page }) => {
      for (const w of [375, 768, 1024, 1440]) {
        expect(await overflowAt(page, `/research/${study.slug}`, w), `${w}px`).toBeLessThanOrEqual(0);
      }
    });
  });
}

test.describe('research detail: the 24-week paper email dialog', () => {
  const study = STUDIES[0];
  const url = `/research/${study.slug}`;
  const open = async (page: import('@playwright/test').Page) => {
    await page.goto(url);
    await page.getByRole('button', { name: 'Download research paper' }).click();
    return page.getByRole('dialog', { name: 'Get the research paper' });
  };

  test('the button opens a dialog with the email field focused', async ({ page }) => {
    const dialog = await open(page);
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel('Email address')).toBeFocused();
    await expect(page.getByRole('link', { name: 'Download research paper' })).toHaveCount(0);
  });

  test('an empty submit and an invalid email each show a specific error', async ({ page }) => {
    const dialog = await open(page);
    await dialog.getByRole('button', { name: 'Open research paper' }).click();
    await expect(dialog.getByRole('alert')).toHaveText('Enter your email address');
    await dialog.getByLabel('Email address').fill('name@');
    await expect(dialog.getByRole('alert')).toHaveCount(0);
    await dialog.getByRole('button', { name: 'Open research paper' }).click();
    await expect(dialog.getByRole('alert')).toHaveText('Enter a valid email address, like name@example.com');
  });

  test('a valid email opens the PDF in a new tab and shows the success view', async ({ page }) => {
    // Keep the test off the real network. Served as HTML: headless Chromium downloads a real PDF instead of navigating to it.
    await page.context().route(study.button.href, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: 'ok' }));
    const dialog = await open(page);
    await dialog.getByLabel('Email address').fill('name@example.com');
    const [popup] = await Promise.all([page.waitForEvent('popup'), dialog.getByRole('button', { name: 'Open research paper' }).click()]);
    await popup.waitForURL(study.button.href);
    const success = page.getByRole('dialog', { name: 'Your research paper is open in a new tab' });
    await expect(success).toBeVisible();
    await expect(success.getByRole('link', { name: 'Open PDF' })).toHaveAttribute('href', study.button.href);
  });

  test('Escape closes the dialog and focus returns to the button', async ({ page }) => {
    const dialog = await open(page);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Download research paper' })).toBeFocused();
  });

  test('the 12-month study keeps the plain link', async ({ page }) => {
    await page.goto(`/research/${STUDIES[1].slug}`);
    await expect(page.getByRole('link', { name: STUDIES[1].button.label })).toHaveAttribute('href', STUDIES[1].button.href);
    await expect(page.getByRole('button', { name: STUDIES[1].button.label })).toHaveCount(0);
  });

  test('no horizontal overflow with the dialog open, form and success', async ({ page }) => {
    await page.context().route(study.button.href, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: 'ok' }));
    for (const w of [375, 768, 1024, 1440]) {
      await page.setViewportSize({ width: w, height: 800 });
      const dialog = await open(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `form ${w}px`).toBeLessThanOrEqual(0);
      await dialog.getByLabel('Email address').fill('name@example.com');
      await dialog.getByRole('button', { name: 'Open research paper' }).click();
      await expect(page.getByRole('dialog', { name: 'Your research paper is open in a new tab' })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `success ${w}px`).toBeLessThanOrEqual(0);
    }
  });
});

test('research detail: Share on X opens a share link for this page', async ({ page }) => {
  const study = STUDIES[0];
  // Keep the test off the real network: twitter.com would redirect to x.com.
  await page.context().route(/^https:\/\/(twitter|x)\.com\//, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: 'ok' }));
  await page.goto(`/research/${study.slug}`);
  const [popup] = await Promise.all([page.waitForEvent('popup'), page.getByRole('button', { name: 'Share on X' }).click()]);
  expect(popup.url()).toContain('twitter.com/intent/tweet');
  expect(decodeURIComponent(popup.url())).toContain(`/research/${study.slug}`);
});

test('research detail: the old live URL redirects to the new one', async ({ page }) => {
  const study = STUDIES[1];
  await page.goto(`/resources/research/${study.slug}`);
  await expect(page).toHaveURL(new RegExp(`/research/${study.slug}$`));
  await expect(page.getByRole('heading', { level: 1 })).toContainText('12-Month Observational Study');
});

test('research detail: an unknown study is a 404', async ({ page }) => {
  const res = await page.goto('/research/not-a-study');
  expect(res?.status()).toBe(404);
});
