# Press releases Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a press releases list page (`/press`) and a release detail page (`/press/[slug]`) in the "wire dispatch" visual direction, with two dummy releases, linked from the footer and the Inside CognitiveBotics menu.

**Architecture:** Typed release data in `components/pages/press/content.ts` (no imports, so Playwright can import it), small presentational components in the same folder, and two thin App Router routes that mirror `app/research`. Only the copy button is a client component. The release structure rules (headline length, lead and boilerplate word counts, link count) are enforced by unit tests.

**Tech Stack:** Next.js 16.4 (App Router), React 19.3, Tailwind v4, GSAP via the shared `TextReveal`, Vitest and Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-14-press-releases-design.md`

## Global Constraints

- **Git:** never `git push`. Commit steps below run only when the user has asked for commits; otherwise skip them and leave changes uncommitted. Stage only the files named in the task, never `git add -A` or `git add .`. Never stage anything under `emails/`, `public/email/`, `tools/build-emails.mjs`, `.impeccable/`, or `package*.json` (the working tree has unrelated changes there). Commit messages end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- **Next.js 16:** read the relevant guide in `node_modules/next/dist/docs/` before writing route code (AGENTS.md). Route `params` is a `Promise`.
- **Page components** return only `<section>` elements (and fragments), never `<main>`, header or footer.
- **Copy rules (CBT guide):** sentence case, no ALL CAPS in copy, and no `uppercase` or `text-transform` utility on copy. Dates as Month day, year. Times as 12-hour with lowercase am and pm. Oxford comma. Active voice. No periods on buttons, links or menu items. No quotes around UI labels. Error and help text is specific and says how to fix it.
- **Visual:** use existing tokens only (`brand-teal`, `brand-dark`, `brand-subtle-bg`, `content-brand-secondary` as the single accent, `border-border-subtle`, `text-text-default`). No new font and no new colour. Headings use `font-heading`, body text uses the default font.
- **Motion:** reuse `Reveal` and `TextReveal` only. No one-off animation.
- **Layout safety:** no horizontal scroll at 375, 768, 1024 and 1440 px. Long words and emails wrap (`[overflow-wrap:anywhere]`). Tap targets 44 px or more.
- **content.ts** must not import anything (Playwright imports it with relative paths).
- **Dummy content:** both releases set `draft: true`, use fictional people, and use an `example.com` contact email.
- **nav-links.ts** hrefs stay single-quoted (`tools/lib/nav-config.mjs` parses the file).

## Review Focus

Failure modes the spec implies but a happy-path test would miss. Each has a test in the task shown.

1. **A visitor with JavaScript off** still reads the whole release (headline, quote) from the server HTML. Task 7, e2e "without JavaScript".
2. **Very long content** (a 99-character headline with a long unbroken word, an 80-character email) must not push the page sideways at 375 and 768 px. Task 7, e2e long content.
3. **An unknown slug** such as `/press/nope` returns 404, not a blank page. Task 5 (route) and Task 7 (e2e status check).
4. **Clipboard blocked or unavailable:** Copy quote shows a specific fix ("Select the quote and press Ctrl+C or Cmd+C") instead of failing silently. Task 3.
5. **One release, or none:** the list shows no empty ledger, no "Earlier releases" heading, and does not crash. Task 6.

---

### Task 1: Content model, helpers and dummy releases

**Files:**
- Create: `components/pages/press/content.ts`
- Test: `tests/unit/press-content.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces (later tasks rely on these exact names):
  - Types `PressLink`, `ContextBlock`, `Release`.
  - Constants `PRESS_PAGE` (`{ title, intro, metaTitle, metaDescription }`), `RELEASES: readonly Release[]`, `BOILERPLATE: string`, `MEDIA_CONTACT` (`{ name, title, email, phone }`).
  - Functions `wordCount(text: string): number`, `formatReleaseDate(iso: string): string`, `formatDateline(release: Release): string`, `releasesNewestFirst(): Release[]`, `getRelease(slug: string): Release | undefined`, `quoteCitation(quote: Release['quote']): string`, `telHref(phone: string): string`.

- [ ] **Step 1: Write the failing test**

Create `tests/unit/press-content.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import {
  BOILERPLATE,
  MEDIA_CONTACT,
  RELEASES,
  formatDateline,
  formatReleaseDate,
  getRelease,
  quoteCitation,
  releasesNewestFirst,
  telHref,
  wordCount,
} from '@/components/pages/press/content';

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => collectStrings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => collectStrings(v, out));
  return out;
}

describe('press release structure rules', () => {
  it('has at least two releases', () => {
    expect(RELEASES.length).toBeGreaterThanOrEqual(2);
  });

  it.each(RELEASES.map((r) => [r.id, r] as const))('%s follows the release structure', (_id, r) => {
    expect(r.headline.length, 'headline under 100 characters').toBeLessThan(100);
    const lead = wordCount(r.lead);
    expect(lead, `lead is ${lead} words`).toBeGreaterThanOrEqual(25);
    expect(lead, `lead is ${lead} words`).toBeLessThanOrEqual(50);
    expect(r.nextSteps.links.length, '1 or 2 links').toBeGreaterThanOrEqual(1);
    expect(r.nextSteps.links.length, '1 or 2 links').toBeLessThanOrEqual(2);
    expect(r.id).toMatch(/^CB-\d{4}-\d{2}$/);
    expect(r.notice).toBe('For immediate release');
    expect(r.context.blocks.length).toBeGreaterThan(0);
    expect(() => formatReleaseDate(r.date)).not.toThrow();
  });

  it('keeps the boilerplate between 75 and 100 words', () => {
    const n = wordCount(BOILERPLATE);
    expect(n, `boilerplate is ${n} words`).toBeGreaterThanOrEqual(75);
    expect(n, `boilerplate is ${n} words`).toBeLessThanOrEqual(100);
  });

  it('uses unique slugs and ids', () => {
    expect(new Set(RELEASES.map((r) => r.slug)).size).toBe(RELEASES.length);
    expect(new Set(RELEASES.map((r) => r.id)).size).toBe(RELEASES.length);
  });

  it('follows the copy rules: no ALL CAPS words, no numeric slash dates, no capital AM or PM', () => {
    const strings = collectStrings([RELEASES, BOILERPLATE, MEDIA_CONTACT]);
    for (const s of strings) {
      expect(s, `ALL CAPS in: ${s}`).not.toMatch(/\b[A-Z]{4,}\b/);
      expect(s, `numeric date in: ${s}`).not.toMatch(/\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/);
      expect(s, `capital AM or PM in: ${s}`).not.toMatch(/\b\d{1,2}:\d{2}\s?(AM|PM)\b/);
    }
  });
});

describe('release helpers', () => {
  it('formats dates as Month day, year without shifting by time zone', () => {
    expect(formatReleaseDate('2026-12-14')).toBe('December 14, 2026');
    expect(formatReleaseDate('2027-01-01')).toBe('January 1, 2027');
    expect(formatReleaseDate('2026-12-31')).toBe('December 31, 2026');
  });

  it('rejects dates that do not exist', () => {
    expect(() => formatReleaseDate('2026-02-30')).toThrow(/Invalid release date/);
    expect(() => formatReleaseDate('14/12/2026')).toThrow(/Invalid release date/);
  });

  it('builds the dateline from place and date', () => {
    const r = RELEASES[0];
    expect(formatDateline(r)).toBe(`${r.dateline.city}, ${r.dateline.region}, ${r.dateline.country} – ${formatReleaseDate(r.date)}`);
  });

  it('sorts newest first and finds a release by slug', () => {
    const sorted = releasesNewestFirst();
    for (let i = 1; i < sorted.length; i++) expect(sorted[i - 1].date >= sorted[i].date).toBe(true);
    expect(getRelease(RELEASES[0].slug)).toBe(RELEASES[0]);
    expect(getRelease('does-not-exist')).toBeUndefined();
  });

  it('writes the quote citation the way the structure shows it', () => {
    const cite = quoteCitation({ text: 'We built this for families.', name: 'Ada Rao', title: 'Head of Care', organisation: 'Example Org' });
    expect(cite).toBe('“We built this for families,” said Ada Rao, Head of Care at Example Org.');
    const q = quoteCitation({ text: 'Is it ready?', name: 'Ada Rao', title: 'Head of Care', organisation: 'Example Org' });
    expect(q).toBe('“Is it ready?” said Ada Rao, Head of Care at Example Org.');
  });

  it('strips formatting from phone numbers for tel links', () => {
    expect(telHref('+91 40 5555 0100')).toBe('tel:+914055550100');
  });
});

describe.skipIf(process.env.RELEASE_CHECK !== '1')('release-ready (run with RELEASE_CHECK=1 before launch)', () => {
  it('has no draft releases', () => {
    expect(RELEASES.filter((r) => r.draft).map((r) => r.id)).toEqual([]);
  });
  it('has a real media contact', () => {
    expect(MEDIA_CONTACT.email).not.toMatch(/@example\.com$/);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run tests/unit/press-content.test.ts`
Expected: FAIL, "Failed to resolve import '@/components/pages/press/content'".

- [ ] **Step 3: Write the implementation**

Create `components/pages/press/content.ts` (no imports):

```ts
// Press release content. DUMMY: both releases are placeholders for design review. Every person, contact detail and
// announcement here is fictional (`draft: true`). Replace them with real releases before launch, then run
// `RELEASE_CHECK=1 npm test` (see tests/unit/press-content.test.ts).
// This file has no imports so Playwright specs can import it by relative path.

export type PressLink = { label: string; href: string };
export type ContextBlock = { heading: string; text?: string; bullets?: readonly string[] };
export type Release = {
  slug: string;
  /** Wire ID, the citation handle: CB-year-number. */
  id: string;
  notice: string;
  /** Under 100 characters. */
  headline: string;
  subheadline: string;
  dateline: { city: string; region: string; country: string };
  /** ISO date, YYYY-MM-DD. */
  date: string;
  /** 25 to 50 words: who, what, when, where and why. */
  lead: string;
  context: { heading: string; intro?: string; blocks: readonly ContextBlock[] };
  quote: { text: string; name: string; title: string; organisation: string };
  /** 1 or 2 links. */
  nextSteps: { heading: string; paragraphs: readonly string[]; links: readonly PressLink[] };
  metaTitle: string;
  metaDescription: string;
  /** True while the release is placeholder content. */
  draft?: boolean;
};

export const PRESS_PAGE = {
  title: 'Press releases',
  intro: 'Announcements from CognitiveBotics for journalists, partners, and event organisers. For interviews, spokespeople, or anything not listed here, contact our media team.',
  metaTitle: 'Press releases | CognitiveBotics',
  metaDescription: 'Announcements from CognitiveBotics for journalists, partners, and event organisers, with the media contact for interviews and background.',
} as const;

const PLACE = { city: 'Hyderabad', region: 'Telangana', country: 'India' } as const;

export const RELEASES: readonly Release[] = [
  {
    slug: 'weekly-progress-summaries-for-therapy-centres',
    id: 'CB-2026-01',
    notice: 'For immediate release',
    headline: 'CognitiveBotics adds weekly progress summaries for therapy centres',
    subheadline: 'Therapists get a one-page view of each child’s practice before every session.',
    dateline: PLACE,
    date: '2026-11-18',
    lead: 'CognitiveBotics today introduced weekly progress summaries for therapy centres in Hyderabad, giving therapists a one-page view of each child’s practice, so they can plan the next session with clear evidence instead of memory.',
    context: {
      heading: 'What therapists get',
      intro: 'Each summary turns a week of play-based practice into one page that a therapist can read in a minute.',
      blocks: [
        {
          heading: 'In every summary',
          bullets: [
            'Skills the child practised, grouped by learning objective',
            'Sessions completed and time spent each day',
            'Skills that need more support next week',
          ],
        },
        {
          heading: 'How centres use it',
          text: 'Therapists review the summary before a session, then adjust the plan with the family. Centre heads can see the same view across every child in a caseload.',
        },
      ],
    },
    quote: {
      text: 'Therapists told us they spend the first 10 minutes of a session working out what happened at home. A weekly summary gives that time back to the child.',
      name: 'Meera Iyer',
      title: 'Head of Product',
      organisation: 'CognitiveBotics',
    },
    nextSteps: {
      heading: 'Availability and next steps',
      paragraphs: [
        'Weekly progress summaries are available to every therapy centre on the platform from November 18, 2026.',
        'Therapists find each summary on the child’s profile in the dashboard. Centres can also book a demo to see summaries with their own caseload.',
      ],
      links: [
        { label: 'See how it works for therapy centres', href: '/therapy-centres' },
        { label: 'Book a demo', href: '/try-demo' },
      ],
    },
    metaTitle: 'Weekly progress summaries for therapy centres',
    metaDescription: 'CognitiveBotics adds weekly progress summaries that give therapists a one-page view of each child’s practice before every session.',
    draft: true,
  },
  {
    slug: 'free-webinar-series-for-parents-and-caregivers',
    id: 'CB-2026-02',
    notice: 'For immediate release',
    headline: 'CognitiveBotics announces a free webinar series for parents and caregivers',
    subheadline: 'Four live sessions cover early communication, daily routines, and working with a child’s therapist.',
    dateline: PLACE,
    date: '2026-12-10',
    lead: 'CognitiveBotics will host a free online webinar series for parents and caregivers starting January 14, 2027 at 4:00 pm India Standard Time, covering how to support early communication at home between therapy sessions.',
    context: {
      heading: 'What the series covers',
      intro: 'Each session runs 45 minutes and leaves time for questions at the end.',
      blocks: [
        {
          heading: 'Schedule',
          bullets: [
            'Session 1, January 14, 2027: Early communication at home',
            'Session 2, January 21, 2027: Daily routines that last',
            'Session 3, January 28, 2027: Working with a child’s therapist',
            'Session 4, February 4, 2027: Questions and answers',
          ],
        },
        {
          heading: 'Who it is for',
          text: 'Parents and caregivers of children who are starting early intervention, or who want ways to continue the work between therapy sessions.',
        },
      ],
    },
    quote: {
      text: 'Parents often tell us they want to help but are not sure what to do between sessions. These webinars give them simple things to try the same day.',
      name: 'Rohan Nair',
      title: 'Head of Family Programmes',
      organisation: 'CognitiveBotics',
    },
    nextSteps: {
      heading: 'Availability and next steps',
      paragraphs: [
        'Registration is free, and each session starts at 4:00 pm India Standard Time.',
        'Every session is recorded, so families who cannot attend live can watch it later.',
      ],
      links: [{ label: 'Read more on the blog', href: '/blog' }],
    },
    metaTitle: 'Free webinar series for parents and caregivers',
    metaDescription: 'CognitiveBotics hosts four free live webinars for parents and caregivers on early communication and daily routines, starting January 14, 2027.',
    draft: true,
  },
];

// Shared by every release so it cannot drift. 75 to 100 words.
export const BOILERPLATE =
  'CognitiveBotics builds AI-powered support for early intervention in neurodiverse children. Its play-based games help children practise communication, attention, and social skills, while therapists, schools, and parents see clear progress between sessions. The platform is designed to work alongside therapy, not replace it, so each child’s plan stays in the hands of the people who know them best. CognitiveBotics works with therapy centres, schools, and families, and is based in Hyderabad, India. To learn more about the platform, its research, and its team, visit cognitivebotics.com.';

// DUMMY contact. The email uses the reserved example.com domain and the phone number is fictional.
export const MEDIA_CONTACT = {
  name: 'Priya Menon',
  title: 'Communications Lead',
  email: 'press@example.com',
  phone: '+91 40 5555 0100',
} as const;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/** "2026-12-14" becomes "December 14, 2026". Parsed by hand so the visitor's time zone can never shift the day. */
export function formatReleaseDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (m) {
    const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
    const d = new Date(Date.UTC(year, month - 1, day));
    if (d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day) {
      return `${MONTHS[month - 1]} ${day}, ${year}`;
    }
  }
  throw new Error(`Invalid release date: ${iso}`);
}

export function formatDateline(release: Release): string {
  const { city, region, country } = release.dateline;
  return `${city}, ${region}, ${country} – ${formatReleaseDate(release.date)}`;
}

export function releasesNewestFirst(): Release[] {
  return [...RELEASES].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}

export function getRelease(slug: string): Release | undefined {
  return RELEASES.find((r) => r.slug === slug);
}

/** The quote as a journalist would paste it: “text,” said Name, Title at Organisation. */
export function quoteCitation(quote: Release['quote']): string {
  const body = quote.text.trim().replace(/[.,]$/, ',');
  return `“${body}” said ${quote.name}, ${quote.title} at ${quote.organisation}.`;
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run tests/unit/press-content.test.ts`
Expected: PASS. If a word-count test fails, fix the text in `content.ts` (never the test).

- [ ] **Step 5: Commit (only if the user has asked for commits)**

```bash
git add components/pages/press/content.ts tests/unit/press-content.test.ts docs/superpowers/specs/2026-12-14-press-releases-design.md docs/superpowers/plans/2026-12-14-press-releases.md
git commit -m "feat: press release content model and two dummy releases

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Footer and menu links

**Files:**
- Modify: `components/shared/nav-links.ts` (add `PRESS` after `WEBINARS`, and to the Company column)
- Modify: `components/shared/Footer.tsx` (import `PRESS`, add to the COMPANY column)
- Modify: `tests/unit/site-nav.test.ts:22` (Company column expectation)
- Modify: `tests/unit/footer.test.tsx` (add a link assertion)

**Interfaces:**
- Consumes: nothing from Task 1.
- Produces: `PRESS: NavPage` exported from `components/shared/nav-links.ts`.

- [ ] **Step 1: Write the failing tests**

In `tests/unit/site-nav.test.ts`, change the Company expectation (line 22) to:

```ts
      ['Company', ['Case studies', 'Testimonials', 'Awards', 'Press releases']],
```

and add inside the `describe('buildPrimaryNav', ...)` block (before its closing `});`):

```ts
  it('lists Press releases last in the Company column, linking to /press', () => {
    const item = buildPrimaryNav()[4];
    if (item.kind !== 'menu') throw new Error('expected a menu');
    const company = item.columns.find((c) => c.heading === 'Company')!;
    const last = company.pages[company.pages.length - 1];
    expect(last).toBe(PRESS);
    expect(PRESS.href).toBe('/press');
    expect(PRESS.helper.length).toBeGreaterThan(0);
  });
```

and add `PRESS` to the import on line 2: `import { buildPrimaryNav, isActivePath, GAMES, LEARN_PAGES, livePages, menuPages, PRESS, WEBINARS } from '@/components/shared/nav-links';`

In `tests/unit/footer.test.tsx`, after the test `'lists Research under Learn and the awards page under Company'`, add:

```tsx
  it('lists Press releases under Company', () => {
    const { container } = render(<Footer />);
    const links = Array.from(container.querySelectorAll('footer a')).map((a) => [a.textContent?.trim(), a.getAttribute('href')]);
    expect(links).toContainEqual(['Press releases', '/press']);
  });
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run tests/unit/site-nav.test.ts tests/unit/footer.test.tsx`
Expected: FAIL (`PRESS` is not exported, and the footer has no Press releases link).

- [ ] **Step 3: Write the implementation**

In `components/shared/nav-links.ts`, after the `WEBINARS` line add:

```ts
// The press releases list. Not launch-gated, like GAMES. Last in the Company column because it is furthest from a decision.
export const PRESS: NavPage = { label: 'Press releases', href: '/press', helper: 'Announcements and the media contact, for journalists and partners' };
```

and change the Company column in `buildPrimaryNav()` to:

```ts
      { heading: 'Company', pages: [LEARN_PAGES.caseStudies, LEARN_PAGES.testimonials, LEARN_PAGES.achievements, PRESS] },
```

In `components/shared/Footer.tsx`, change the import to `import { GAMES, LEARN_PAGES, PRESS, livePages } from "./nav-links";` and in the COMPANY column add after the Careers link:

```ts
      { label: PRESS.label, href: PRESS.href },
```

- [ ] **Step 4: Run the tests to verify they pass, then the whole unit suite**

Run: `npx vitest run tests/unit/site-nav.test.ts tests/unit/footer.test.tsx` then `npm test`
Expected: PASS. If another test asserts the exact menu contents or counts links (for example `header*.test.tsx`), update that expectation to include Press releases. Do not weaken it.

- [ ] **Step 5: Commit (only if asked)**

```bash
git add components/shared/nav-links.ts components/shared/Footer.tsx tests/unit/site-nav.test.ts tests/unit/footer.test.tsx
git commit -m "feat: link press releases from the footer and Inside CognitiveBotics menu

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Copy quote button

**Files:**
- Create: `components/pages/press/CopyButton.tsx`
- Test: `tests/unit/press-copy-button.test.tsx`

**Interfaces:**
- Consumes: nothing.
- Produces: `CopyButton({ text, label, copiedMessage, failedMessage }: { text: string; label: string; copiedMessage: string; failedMessage: string })`, a client component.

- [ ] **Step 1: Write the failing test**

```tsx
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CopyButton } from '@/components/pages/press/CopyButton';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const props = { text: '“Hello,” said Ada.', label: 'Copy quote', copiedMessage: 'Quote copied', failedMessage: 'Select the quote and press Ctrl+C or Cmd+C to copy it.' };

describe('CopyButton', () => {
  it('copies the text, announces it politely, and changes the label', async () => {
    const user = userEvent.setup();
    render(<CopyButton {...props} />);
    await user.click(screen.getByRole('button', { name: 'Copy quote' }));
    expect(await navigator.clipboard.readText()).toBe('“Hello,” said Ada.');
    expect(screen.getByRole('status')).toHaveTextContent('Quote copied');
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
  });

  it('tells the visitor how to copy by hand when the clipboard is blocked', async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
    Object.defineProperty(document, 'execCommand', { value: vi.fn(() => false), configurable: true });
    render(<CopyButton {...props} />);
    await user.click(screen.getByRole('button', { name: 'Copy quote' }));
    expect(screen.getByRole('status')).toHaveTextContent('Select the quote and press Ctrl+C or Cmd+C to copy it.');
    expect(screen.getByRole('button', { name: 'Copy quote' })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/unit/press-copy-button.test.tsx`
Expected: FAIL, "Failed to resolve import".

- [ ] **Step 3: Write the implementation**

```tsx
'use client';

import { useEffect, useState } from 'react';

type Status = 'idle' | 'copied' | 'failed';

async function writeToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Blocked or unavailable: fall through to the selection fallback.
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

function CopyIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// Copies text for journalists. The status line is a polite live region so screen readers hear the result; on failure it
// stays on screen and says how to copy by hand.
export function CopyButton({ text, label, copiedMessage, failedMessage }: { text: string; label: string; copiedMessage: string; failedMessage: string }) {
  const [status, setStatus] = useState<Status>('idle');

  useEffect(() => {
    if (status === 'idle') return;
    const t = setTimeout(() => setStatus('idle'), status === 'copied' ? 2500 : 8000);
    return () => clearTimeout(t);
  }, [status]);

  return (
    <span className="inline-flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={async () => setStatus((await writeToClipboard(text)) ? 'copied' : 'failed')}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-[1.5px] border-content-brand-secondary px-5 text-[16px] font-semibold text-content-brand-secondary transition-colors hover:bg-[#f6ecf7] focus-visible:bg-[#f6ecf7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-content-brand-secondary"
      >
        <CopyIcon />
        {status === 'copied' ? 'Copied' : label}
      </button>
      <span role="status" aria-live="polite" className={status === 'failed' ? 'text-[14px] leading-[21px] text-error' : 'sr-only'}>
        {status === 'copied' ? copiedMessage : status === 'failed' ? failedMessage : ''}
      </span>
    </span>
  );
}
```

- [ ] **Step 4: Run it to verify it passes**

Run: `npx vitest run tests/unit/press-copy-button.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit (only if asked)**

```bash
git add components/pages/press/CopyButton.tsx tests/unit/press-copy-button.test.tsx
git commit -m "feat: copy quote button for press releases

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Shared release pieces

**Files:**
- Create: `components/pages/press/ReleaseMeta.tsx`, `components/pages/press/MediaContactList.tsx`, `components/pages/press/PullQuote.tsx`, `components/pages/press/FactsRail.tsx`
- Test: `tests/unit/press-pieces.test.tsx`

**Interfaces:**
- Consumes: from Task 1 `Release`, `MEDIA_CONTACT`, `formatReleaseDate`, `formatDateline`, `quoteCitation`, `telHref`; from Task 3 `CopyButton`.
- Produces:
  - `ReleaseMeta({ release }: { release: Pick<Release, 'id' | 'notice' | 'date'> })`: the stamp, ID and date row.
  - `MediaContactList()`: a `dl` with name, title, email, phone.
  - `PullQuote({ quote }: { quote: Release['quote'] })`: blockquote, attribution and Copy quote.
  - `FactsRail({ release }: { release: Release })`: the `aside` named "Release facts", visible from lg.

- [ ] **Step 1: Write the failing test**

```tsx
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { FactsRail } from '@/components/pages/press/FactsRail';
import { MediaContactList } from '@/components/pages/press/MediaContactList';
import { PullQuote } from '@/components/pages/press/PullQuote';
import { ReleaseMeta } from '@/components/pages/press/ReleaseMeta';
import { MEDIA_CONTACT, RELEASES, formatReleaseDate } from '@/components/pages/press/content';

afterEach(cleanup);
const release = RELEASES[0];

describe('ReleaseMeta', () => {
  it('shows the notice, the wire ID and the date as a machine-readable time', () => {
    const { container } = render(<ReleaseMeta release={release} />);
    expect(screen.getByText('For immediate release')).toBeInTheDocument();
    expect(screen.getByText(release.id)).toBeInTheDocument();
    const time = container.querySelector('time')!;
    expect(time).toHaveAttribute('datetime', release.date);
    expect(time).toHaveTextContent(formatReleaseDate(release.date));
  });
});

describe('MediaContactList', () => {
  it('links the email and the phone number', () => {
    render(<MediaContactList />);
    expect(screen.getByRole('link', { name: MEDIA_CONTACT.email })).toHaveAttribute('href', `mailto:${MEDIA_CONTACT.email}`);
    expect(screen.getByRole('link', { name: MEDIA_CONTACT.phone })).toHaveAttribute('href', 'tel:+914055550100');
    expect(screen.getByText(MEDIA_CONTACT.name)).toBeInTheDocument();
    expect(screen.getByText(MEDIA_CONTACT.title)).toBeInTheDocument();
  });
});

describe('PullQuote', () => {
  it('shows the quote with its attribution and a Copy quote button', () => {
    render(<PullQuote quote={release.quote} />);
    expect(screen.getByRole('blockquote')).toHaveTextContent(release.quote.text);
    expect(screen.getByText(release.quote.name)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy quote' })).toBeInTheDocument();
  });
});

describe('FactsRail', () => {
  it('is a labelled complementary region with the ID, date, location and contact', () => {
    render(<FactsRail release={release} />);
    const rail = screen.getByRole('complementary', { name: 'Release facts' });
    expect(within(rail).getByText(release.id)).toBeInTheDocument();
    expect(within(rail).getByText(formatReleaseDate(release.date))).toBeInTheDocument();
    expect(within(rail).getByText('Hyderabad, Telangana, India')).toBeInTheDocument();
    expect(within(rail).getByRole('link', { name: MEDIA_CONTACT.email })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/unit/press-pieces.test.tsx`
Expected: FAIL, "Failed to resolve import".

- [ ] **Step 3: Write the implementations**

`components/pages/press/ReleaseMeta.tsx`:

```tsx
import { formatReleaseDate, type Release } from './content';

// The wire-style row: the stamped notice, the release ID and the date. The double rule above and below the stamp is
// the signature; it needs no uppercase, so the notice stays in sentence case.
export function ReleaseMeta({ release }: { release: Pick<Release, 'id' | 'notice' | 'date'> }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="inline-flex items-center border-y-[3px] border-double border-content-brand-secondary px-3 py-[3px] font-heading text-[14px] font-bold leading-[20px] text-content-brand-secondary lg:text-[16px]">
        {release.notice}
      </span>
      <span className="text-[14px] font-semibold leading-[20px] tabular-nums text-brand-dark lg:text-[16px]">{release.id}</span>
      <time dateTime={release.date} className="text-[14px] leading-[20px] tabular-nums text-text-secondary lg:text-[16px]">
        {formatReleaseDate(release.date)}
      </time>
    </div>
  );
}
```

`components/pages/press/MediaContactList.tsx`:

```tsx
import { MEDIA_CONTACT, telHref } from './content';

const LINK = 'text-brand-teal underline underline-offset-4 [overflow-wrap:anywhere] hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-teal';

// Name, title, email and phone from the structure, as a definition list. Rows stack on phones.
export function MediaContactList() {
  const c = MEDIA_CONTACT;
  const row = 'flex flex-col gap-0.5 sm:flex-row sm:gap-4';
  const dt = 'shrink-0 font-semibold text-brand-dark sm:w-[72px]';
  return (
    <dl className="flex flex-col gap-3 text-[16px] leading-[24px] text-text-default">
      <div className={row}><dt className={dt}>Name</dt><dd>{c.name}</dd></div>
      <div className={row}><dt className={dt}>Title</dt><dd>{c.title}</dd></div>
      <div className={row}><dt className={dt}>Email</dt><dd className="min-w-0"><a href={`mailto:${c.email}`} className={LINK}>{c.email}</a></dd></div>
      <div className={row}><dt className={dt}>Phone</dt><dd className="min-w-0"><a href={telHref(c.phone)} className={LINK}>{c.phone}</a></dd></div>
    </dl>
  );
}
```

`components/pages/press/PullQuote.tsx`:

```tsx
import { CopyButton } from './CopyButton';
import { quoteCitation, type Release } from './content';

export function PullQuote({ quote }: { quote: Release['quote'] }) {
  return (
    <figure className="border-l-4 border-content-brand-secondary pl-5 lg:pl-8">
      <blockquote className="text-pretty font-heading text-[22px] font-semibold leading-[32px] text-brand-dark lg:text-[28px] lg:leading-[40px]">
        <p>“{quote.text}”</p>
      </blockquote>
      <figcaption className="mt-4 text-[16px] leading-[24px] text-text-default lg:text-[18px] lg:leading-[27px]">
        <span className="font-bold text-brand-dark">{quote.name}</span>, {quote.title} at {quote.organisation}
      </figcaption>
      <div className="mt-5">
        <CopyButton
          text={quoteCitation(quote)}
          label="Copy quote"
          copiedMessage="Quote copied"
          failedMessage="Select the quote and press Ctrl+C or Cmd+C to copy it."
        />
      </div>
    </figure>
  );
}
```

`components/pages/press/FactsRail.tsx`:

```tsx
import { MEDIA_CONTACT, formatReleaseDate, telHref, type Release } from './content';

const LINK = 'text-brand-teal underline underline-offset-4 [overflow-wrap:anywhere] hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-teal';

// Desktop only (lg and up). Below that the contact sits once, at the end of the release, where the structure puts it.
// It sticks under the header only when the window is tall enough to hold it.
export function FactsRail({ release }: { release: Release }) {
  const c = MEDIA_CONTACT;
  const label = 'text-[13px] font-semibold leading-[18px] text-text-muted';
  const value = 'text-[16px] leading-[24px] text-text-default';
  const { city, region, country } = release.dateline;
  return (
    <aside
      aria-label="Release facts"
      className="hidden rounded-[14px] bg-brand-subtle-bg p-6 lg:block lg:self-start lg:top-[112px] lg:[@media(min-height:640px)]:sticky"
    >
      <dl className="flex flex-col gap-5 [overflow-wrap:anywhere]">
        <div><dt className={label}>Release ID</dt><dd className={`${value} font-semibold tabular-nums text-brand-dark`}>{release.id}</dd></div>
        <div><dt className={label}>Published</dt><dd className={`${value} tabular-nums`}>{formatReleaseDate(release.date)}</dd></div>
        <div><dt className={label}>Location</dt><dd className={value}>{`${city}, ${region}, ${country}`}</dd></div>
        <div>
          <dt className={label}>Media contact</dt>
          <dd className={value}>
            <span className="block font-semibold text-brand-dark">{c.name}</span>
            <span className="block">{c.title}</span>
            <a href={`mailto:${c.email}`} className={`${LINK} block`}>{c.email}</a>
            <a href={telHref(c.phone)} className={`${LINK} block`}>{c.phone}</a>
          </dd>
        </div>
      </dl>
    </aside>
  );
}
```

- [ ] **Step 4: Run it to verify it passes**

Run: `npx vitest run tests/unit/press-pieces.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit (only if asked)**

```bash
git add components/pages/press/ReleaseMeta.tsx components/pages/press/MediaContactList.tsx components/pages/press/PullQuote.tsx components/pages/press/FactsRail.tsx tests/unit/press-pieces.test.tsx
git commit -m "feat: press release stamp, quote, contact and facts rail

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Detail page and route

**Files:**
- Create: `components/pages/press/PressDetailPage.tsx`, `app/press/[slug]/page.tsx`
- Test: `tests/unit/press-detail.test.tsx`

**Interfaces:**
- Consumes: Task 1 (`Release`, `BOILERPLATE`, `formatDateline`, `getRelease`, `RELEASES`), Task 4 (`ReleaseMeta`, `MediaContactList`, `PullQuote`, `FactsRail`), shared `Button`, `JsonLd`, `Reveal`, `TextReveal`.
- Produces: `PressDetailPage({ release }: { release: Release })`.

- [ ] **Step 0: Read the Next.js docs this task relies on**

Run: `ls node_modules/next/dist/docs/01-app` and open the guides on dynamic routes (`generateStaticParams`) and `generateMetadata`. Confirm `params` is a `Promise` and that unknown slugs call `notFound()`. `app/research/[slug]/page.tsx` already follows the current convention.

- [ ] **Step 1: Write the failing test**

```tsx
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PressDetailPage } from '@/components/pages/press/PressDetailPage';
import { BOILERPLATE, MEDIA_CONTACT, RELEASES, formatDateline } from '@/components/pages/press/content';

vi.mock('@/components/shared/TextReveal', () => ({
  TextReveal: ({ children }: { children: React.ReactNode }) => <h1>{children}</h1>,
}));

afterEach(cleanup);

describe.each(RELEASES.map((r) => [r.id, r] as const))('PressDetailPage %s', (_id, release) => {
  it('follows the release structure, in order', () => {
    const { container } = render(<PressDetailPage release={release} />);
    const header = container.querySelectorAll('section')[0].textContent!;
    expect(header.indexOf(release.notice)).toBeGreaterThanOrEqual(0);
    expect(header.indexOf(release.headline)).toBeGreaterThan(header.indexOf(release.notice));
    expect(header.indexOf(release.subheadline)).toBeGreaterThan(header.indexOf(release.headline));

    const article = container.querySelector('article')!.textContent!;
    const order = [
      formatDateline(release),
      release.lead,
      release.context.heading,
      release.quote.text,
      release.nextSteps.heading,
      'About CognitiveBotics',
      BOILERPLATE,
      'Media contact',
      MEDIA_CONTACT.email,
    ].map((s) => article.indexOf(s));
    order.forEach((i, n) => expect(i, `part ${n} is present`).toBeGreaterThanOrEqual(0));
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it('uses real heading levels and a list for each bullet group', () => {
    const { container } = render(<PressDetailPage release={release} />);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 2, name: release.context.heading })).toBeInTheDocument();
    for (const b of release.context.blocks) {
      expect(screen.getByRole('heading', { level: 3, name: b.heading })).toBeInTheDocument();
    }
    const bulletCount = release.context.blocks.reduce((n, b) => n + (b.bullets?.length ?? 0), 0);
    expect(container.querySelectorAll('article ul li').length).toBeGreaterThanOrEqual(bulletCount);
  });

  it('shows the next-step links, and external ones open safely', () => {
    render(<PressDetailPage release={release} />);
    for (const l of release.nextSteps.links) {
      expect(screen.getByRole('link', { name: l.label })).toHaveAttribute('href', l.href);
    }
  });

  it('has an about section that the list page can link to, the facts rail and a NewsArticle JSON-LD block', () => {
    const { container } = render(<PressDetailPage release={release} />);
    expect(container.querySelector('#about')).not.toBeNull();
    expect(screen.getByRole('complementary', { name: 'Release facts' })).toBeInTheDocument();
    const json = JSON.parse(container.querySelector('script[type="application/ld+json"]')!.textContent!);
    expect(json['@type']).toBe('NewsArticle');
    expect(json.headline).toBe(release.headline);
    expect(json.datePublished).toBe(release.date);
  });

  it('links back to the list', () => {
    render(<PressDetailPage release={release} />);
    expect(screen.getByRole('link', { name: /Back to press releases/ })).toHaveAttribute('href', '/press');
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/unit/press-detail.test.tsx`
Expected: FAIL, "Failed to resolve import".

- [ ] **Step 3: Write the implementation**

`components/pages/press/PressDetailPage.tsx`:

```tsx
import Link from 'next/link';
import { Button } from '@/components/shared/Button';
import { JsonLd } from '@/components/shared/JsonLd';
import { Reveal } from '@/components/shared/Reveal';
import { TextReveal } from '@/components/shared/TextReveal';
import { BOILERPLATE, formatDateline, type Release } from './content';
import { FactsRail } from './FactsRail';
import { MediaContactList } from './MediaContactList';
import { PullQuote } from './PullQuote';
import { ReleaseMeta } from './ReleaseMeta';

const H2 = 'font-heading text-[24px] font-bold leading-[32px] text-brand-dark lg:text-[30px] lg:leading-[40px]';
const H3 = 'font-heading text-[18px] font-bold leading-[26px] text-brand-teal lg:text-[20px] lg:leading-[28px]';
const BODY = 'text-[16px] leading-[26px] text-text-default lg:text-[18px] lg:leading-[29px]';

// The release in the order of the press release structure: notice, headline, subheadline, dateline and lead, context,
// quote, next steps, About, media contact. Sections only; the layout supplies main, the header and the footer.
export function PressDetailPage({ release }: { release: Release }) {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'NewsArticle',
          headline: release.headline,
          description: release.metaDescription,
          datePublished: release.date,
          author: { '@type': 'Organization', name: 'CognitiveBotics' },
          publisher: { '@type': 'Organization', name: 'CognitiveBotics' },
        }}
      />
      <section className="bg-brand-subtle-bg px-5 pb-9 pt-[116px] [overflow-wrap:anywhere] lg:px-[84px] lg:pb-14 lg:pt-[150px]">
        <div className="mx-auto flex max-w-[1248px] flex-col items-start gap-5 lg:gap-7">
          <Link href="/press" className="inline-flex min-h-[44px] items-center text-[14px] font-semibold leading-[20px] text-brand-teal hover:underline lg:font-heading lg:text-[20px] lg:font-bold">
            ← Back to press releases
          </Link>
          <ReleaseMeta release={release} />
          <TextReveal as="h1" split="lines" trigger="load" className="max-w-[960px] text-balance font-heading text-[30px] font-bold leading-[38px] text-brand-dark lg:text-[48px] lg:leading-[58px]">
            {release.headline}
          </TextReveal>
          <p className="max-w-[820px] text-[18px] leading-[28px] text-text-default lg:text-[22px] lg:leading-[34px]">{release.subheadline}</p>
        </div>
        <div className="mx-auto mt-8 h-[6px] max-w-[1248px] border-y border-brand-teal lg:mt-12" aria-hidden="true" />
      </section>

      <section className="bg-white px-5 py-10 [overflow-wrap:anywhere] lg:px-[84px] lg:py-16">
        <div className="mx-auto grid max-w-[1248px] gap-10 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-16">
          <article className="flex min-w-0 max-w-[720px] flex-col gap-10 lg:gap-14">
            <p className="text-[18px] leading-[30px] text-text-default lg:text-[20px] lg:leading-[33px]">
              <strong className="font-bold text-brand-dark">{formatDateline(release)}</strong> {release.lead}
            </p>

            <Reveal>
              <section aria-labelledby="context-heading" className="flex flex-col gap-5">
                <h2 id="context-heading" className={H2}>{release.context.heading}</h2>
                {release.context.intro ? <p className={BODY}>{release.context.intro}</p> : null}
                {release.context.blocks.map((b) => (
                  <div key={b.heading} className="flex flex-col gap-3">
                    <h3 className={H3}>{b.heading}</h3>
                    {b.text ? <p className={BODY}>{b.text}</p> : null}
                    {b.bullets ? (
                      <ul className={`${BODY} list-disc pl-6 marker:text-brand-teal [&_li+li]:mt-2 [&_li]:pl-1`}>
                        {b.bullets.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                ))}
              </section>
            </Reveal>

            <Reveal>
              <PullQuote quote={release.quote} />
            </Reveal>

            <Reveal>
              <section aria-labelledby="next-steps-heading" className="flex flex-col gap-4">
                <h2 id="next-steps-heading" className={H2}>{release.nextSteps.heading}</h2>
                {release.nextSteps.paragraphs.map((p) => (
                  <p key={p} className={BODY}>{p}</p>
                ))}
                <ul className="flex flex-col">
                  {release.nextSteps.links.map((l) => (
                    <li key={l.href}>
                      <Button href={l.href} variant="tertiary" arrow external={l.href.startsWith('http')}>
                        {l.label}
                      </Button>
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>

            <Reveal>
              <section id="about" aria-labelledby="about-heading" className="scroll-mt-[120px] border-t border-border-subtle pt-8">
                <h2 id="about-heading" className={H2}>About CognitiveBotics</h2>
                <p className={`${BODY} mt-4`}>{BOILERPLATE}</p>
              </section>
            </Reveal>

            <Reveal>
              <section aria-labelledby="contact-heading" className="rounded-[14px] bg-brand-subtle-bg p-5 lg:p-6">
                <h2 id="contact-heading" className="mb-4 font-heading text-[20px] font-bold leading-[28px] text-brand-dark lg:text-[24px]">Media contact</h2>
                <MediaContactList />
              </section>
            </Reveal>
          </article>

          <FactsRail release={release} />
        </div>
      </section>
    </>
  );
}
```

`app/press/[slug]/page.tsx`:

```tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PressDetailPage } from '@/components/pages/press/PressDetailPage';
import { getRelease, RELEASES } from '@/components/pages/press/content';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return RELEASES.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const release = getRelease(slug);
  if (!release) return {};
  return {
    title: `${release.metaTitle} | CognitiveBotics`,
    description: release.metaDescription,
    alternates: { canonical: `/press/${release.slug}` },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const release = getRelease(slug);
  if (!release) notFound();
  return <PressDetailPage release={release} />;
}
```

- [ ] **Step 4: Run the test and the type check**

Run: `npx vitest run tests/unit/press-detail.test.tsx` then `npx tsc --noEmit`
Expected: PASS and no type errors.

- [ ] **Step 5: Commit (only if asked)**

```bash
git add components/pages/press/PressDetailPage.tsx "app/press/[slug]/page.tsx" tests/unit/press-detail.test.tsx
git commit -m "feat: press release detail page

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 6: List page and route

**Files:**
- Create: `components/pages/press/PressPage.tsx`, `app/press/page.tsx`
- Test: `tests/unit/press-list.test.tsx`

**Interfaces:**
- Consumes: Task 1 (`PRESS_PAGE`, `releasesNewestFirst`, `formatDateline`, `formatReleaseDate`, `Release`), Task 4 (`ReleaseMeta`, `MediaContactList`), shared `Button`, `Reveal`, `TextReveal`.
- Produces: `PressPage({ releases }: { releases?: readonly Release[] })`. `releases` defaults to `releasesNewestFirst()` and exists so tests can pass 0 or 1 release.

- [ ] **Step 1: Write the failing test**

```tsx
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PressPage } from '@/components/pages/press/PressPage';
import { PRESS_PAGE, RELEASES, releasesNewestFirst } from '@/components/pages/press/content';

vi.mock('@/components/shared/TextReveal', () => ({
  TextReveal: ({ children }: { children: React.ReactNode }) => <h1>{children}</h1>,
}));

afterEach(cleanup);
const sorted = releasesNewestFirst();

describe('PressPage', () => {
  it('shows the masthead, the latest release and a ledger of the rest, newest first', () => {
    render(<PressPage />);
    expect(screen.getByRole('heading', { level: 1, name: PRESS_PAGE.title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Latest release' })).toBeInTheDocument();
    const latest = screen.getByRole('region', { name: 'Latest release' });
    expect(within(latest).getByRole('link', { name: sorted[0].headline })).toHaveAttribute('href', `/press/${sorted[0].slug}`);
    const ledger = screen.getByRole('list', { name: 'Earlier releases' });
    const rows = within(ledger).getAllByRole('listitem');
    expect(rows).toHaveLength(sorted.length - 1);
    expect(within(rows[0]).getByRole('link', { name: sorted[1].headline })).toHaveAttribute('href', `/press/${sorted[1].slug}`);
    expect(within(rows[0]).getByText(sorted[1].id)).toBeInTheDocument();
  });

  it('shows no ledger and no Earlier releases heading with a single release', () => {
    render(<PressPage releases={[RELEASES[0]]} />);
    expect(screen.queryByRole('heading', { name: 'Earlier releases' })).toBeNull();
    expect(screen.queryByRole('list', { name: 'Earlier releases' })).toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: 'Latest release' })).toBeInTheDocument();
  });

  it('still renders the masthead and the media enquiries with no releases', () => {
    render(<PressPage releases={[]} />);
    expect(screen.getByRole('heading', { level: 1, name: PRESS_PAGE.title })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Latest release' })).toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: 'Media enquiries' })).toBeInTheDocument();
  });

  it('always offers the media contact and links to the company description on the latest release', () => {
    render(<PressPage />);
    expect(screen.getByRole('link', { name: /press@example\.com/ })).toHaveAttribute('href', 'mailto:press@example.com');
    expect(screen.getByRole('link', { name: 'Read our company description' })).toHaveAttribute('href', `/press/${sorted[0].slug}#about`);
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/unit/press-list.test.tsx`
Expected: FAIL, "Failed to resolve import".

- [ ] **Step 3: Write the implementation**

`components/pages/press/PressPage.tsx`:

```tsx
import Link from 'next/link';
import { Button } from '@/components/shared/Button';
import { Reveal } from '@/components/shared/Reveal';
import { TextReveal } from '@/components/shared/TextReveal';
import { PRESS_PAGE, formatDateline, formatReleaseDate, releasesNewestFirst, type Release } from './content';
import { MediaContactList } from './MediaContactList';
import { ReleaseMeta } from './ReleaseMeta';

const H2 = 'font-heading text-[20px] font-bold leading-[28px] text-brand-teal lg:text-[24px] lg:leading-[32px]';

function ArrowRight() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12h14m0 0-6-6m6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Masthead, the latest release, a ledger of earlier ones (only when there are any) and the media enquiries.
export function PressPage({ releases = releasesNewestFirst() }: { releases?: readonly Release[] }) {
  const [latest, ...earlier] = releases;
  return (
    <>
      <section className="bg-brand-subtle-bg px-5 pb-9 pt-[116px] [overflow-wrap:anywhere] lg:px-[84px] lg:pb-14 lg:pt-[142px]">
        <div className="mx-auto flex max-w-[1248px] flex-col items-start gap-3 lg:gap-4">
          <TextReveal as="h1" split="lines" trigger="load" className="font-heading text-[32px] font-semibold leading-[42px] text-brand-teal lg:text-[40px] lg:leading-[56px]">
            {PRESS_PAGE.title}
          </TextReveal>
          <p className="max-w-[720px] text-[16px] leading-[26px] text-text-default lg:text-[20px] lg:leading-[30px]">{PRESS_PAGE.intro}</p>
        </div>
        <div className="mx-auto mt-8 h-[6px] max-w-[1248px] border-y border-brand-teal lg:mt-12" aria-hidden="true" />
      </section>

      {latest ? (
        <section aria-labelledby="latest-heading" className="bg-white px-5 py-10 [overflow-wrap:anywhere] lg:px-[84px] lg:py-16">
          <Reveal className="mx-auto max-w-[1248px]">
            <h2 id="latest-heading" className={H2}>Latest release</h2>
            <article className="mt-5 flex flex-col items-start gap-4 lg:mt-7 lg:gap-5">
              <ReleaseMeta release={latest} />
              <h3 className="max-w-[900px] text-balance font-heading text-[26px] font-bold leading-[34px] text-brand-dark lg:text-[40px] lg:leading-[50px]">
                <Link href={`/press/${latest.slug}`} className="hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-teal">
                  {latest.headline}
                </Link>
              </h3>
              <p className="max-w-[760px] text-[18px] leading-[28px] text-text-default lg:text-[20px] lg:leading-[31px]">{latest.subheadline}</p>
              <p className="text-[14px] leading-[22px] text-text-secondary lg:text-[16px]">{formatDateline(latest)}</p>
              <Button href={`/press/${latest.slug}`} variant="tertiary" arrow>
                Read the release<span className="sr-only">: {latest.headline}</span>
              </Button>
            </article>
          </Reveal>
        </section>
      ) : null}

      {earlier.length > 0 ? (
        <section aria-labelledby="earlier-heading" className="bg-white px-5 pb-10 [overflow-wrap:anywhere] lg:px-[84px] lg:pb-16">
          <Reveal className="mx-auto max-w-[1248px]">
            <h2 id="earlier-heading" className={H2}>Earlier releases</h2>
            <ol aria-label="Earlier releases" className="mt-5 border-b border-border-subtle lg:mt-7">
              {earlier.map((r) => (
                <li key={r.slug} className="relative border-t border-border-subtle transition-colors focus-within:bg-brand-subtle-bg hover:bg-brand-subtle-bg">
                  <div className="grid gap-2 py-6 lg:grid-cols-[200px_minmax(0,1fr)_32px] lg:items-start lg:gap-8 lg:px-4">
                    <p className="flex flex-col text-[14px] leading-[22px] tabular-nums text-text-secondary lg:text-[16px]">
                      <span className="font-semibold text-brand-dark">{r.id}</span>
                      <time dateTime={r.date}>{formatReleaseDate(r.date)}</time>
                    </p>
                    <div className="min-w-0">
                      <h3 className="font-heading text-[20px] font-bold leading-[28px] text-brand-dark lg:text-[24px] lg:leading-[32px]">
                        <Link href={`/press/${r.slug}`} className="after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-teal">
                          {r.headline}
                        </Link>
                      </h3>
                      <p className="mt-2 text-[16px] leading-[24px] text-text-default">{r.subheadline}</p>
                    </div>
                    <span className="hidden text-brand-teal lg:block"><ArrowRight /></span>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </section>
      ) : null}

      <section aria-labelledby="enquiries-heading" className="bg-brand-subtle-bg px-5 py-10 [overflow-wrap:anywhere] lg:px-[84px] lg:py-16">
        <div className="mx-auto grid max-w-[1248px] gap-6 lg:grid-cols-2 lg:gap-16">
          <div className="flex min-w-0 flex-col items-start gap-3">
            <h2 id="enquiries-heading" className={H2}>Media enquiries</h2>
            <p className="text-[16px] leading-[26px] text-text-default lg:text-[18px] lg:leading-[29px]">
              For interviews, spokespeople, and background on any release, contact our media team.
            </p>
            {latest ? (
              <Button href={`/press/${latest.slug}#about`} variant="tertiary" arrow>
                Read our company description
              </Button>
            ) : null}
          </div>
          <div className="min-w-0">
            <MediaContactList />
          </div>
        </div>
      </section>
    </>
  );
}
```

Note: the test queries `getByRole('region', { name: 'Latest release' })`; a `<section aria-labelledby>` has the region role once it has an accessible name, so this works.

`app/press/page.tsx`:

```tsx
import type { Metadata } from 'next';
import { PressPage } from '@/components/pages/press/PressPage';
import { PRESS_PAGE } from '@/components/pages/press/content';

export const metadata: Metadata = {
  title: PRESS_PAGE.metaTitle,
  description: PRESS_PAGE.metaDescription,
  alternates: { canonical: '/press' },
};

export default function Page() {
  return <PressPage />;
}
```

- [ ] **Step 4: Run the test, then lint and types**

Run: `npx vitest run tests/unit/press-list.test.tsx && npx tsc --noEmit && npm run lint`
Expected: PASS, no type errors, no lint errors.

- [ ] **Step 5: Commit (only if asked)**

```bash
git add components/pages/press/PressPage.tsx app/press/page.tsx tests/unit/press-list.test.tsx
git commit -m "feat: press releases list page

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 7: End-to-end checks, visual review and final verification

**Files:**
- Create: `tests/e2e/press.spec.ts`
- Modify: `tests/e2e/stories.spec.ts` (menu link list, around lines 125 to 140)
- Modify: `docs/superpowers/specs/2026-12-14-press-releases-design.md` (section 6, mobile fact strip wording)

**Interfaces:**
- Consumes: everything above, via the running site.
- Produces: nothing new.

- [ ] **Step 1: Write the end-to-end spec**

`tests/e2e/press.spec.ts`:

```ts
import { expect, test } from '@playwright/test';
import { noConsentBanner, overflowAt, WIDTHS } from './helpers';
import { MEDIA_CONTACT, PRESS_PAGE, formatDateline, quoteCitation, releasesNewestFirst } from '../../components/pages/press/content';

const releases = releasesNewestFirst();
const first = releases[0];
const second = releases[1];

test.beforeEach(async ({ page }) => noConsentBanner(page));

test('press list: masthead, latest release, one ledger row, media enquiries', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/press');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(PRESS_PAGE.title);
  await expect(page.getByRole('region', { name: 'Latest release' }).getByRole('link', { name: first.headline })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Earlier releases' }).getByRole('listitem')).toHaveCount(releases.length - 1);
  await expect(page.getByRole('heading', { level: 2, name: 'Media enquiries' })).toBeVisible();
});

test('press list: a ledger row opens its release', async ({ page }) => {
  await page.goto('/press');
  await page.getByRole('list', { name: 'Earlier releases' }).getByRole('link', { name: second.headline }).click();
  await expect(page).toHaveURL(new RegExp(`/press/${second.slug}$`));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(second.headline);
});

test('press detail: the release follows the structure in order', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`/press/${first.slug}`);
  const text = await page.locator('main').innerText();
  const parts = [first.notice, first.headline, first.subheadline, formatDateline(first), first.context.heading, first.quote.text.slice(0, 40), first.nextSteps.heading, 'About CognitiveBotics', 'Media contact'];
  const at = parts.map((p) => text.indexOf(p));
  at.forEach((i, n) => expect(i, `"${parts[n]}" is on the page`).toBeGreaterThanOrEqual(0));
  expect([...at].sort((a, b) => a - b)).toEqual(at);
});

test('press detail: the facts rail shows from 1024px, sticks while scrolling, and is hidden below', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`/press/${first.slug}`);
  const rail = page.getByRole('complementary', { name: 'Release facts' });
  await expect(rail).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 700));
  const y = (await rail.boundingBox())!.y;
  expect(y, 'rail stays in view after scrolling').toBeGreaterThan(0);
  expect(y).toBeLessThan(300);
  await page.setViewportSize({ width: 768, height: 900 });
  await expect(rail).toBeHidden();
});

test('press detail: Copy quote puts the quote and its attribution on the clipboard', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(`/press/${first.slug}`);
  await page.getByRole('button', { name: 'Copy quote' }).click();
  await expect(page.locator('main [role="status"]')).toContainText('Quote copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(quoteCitation(first.quote));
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
```

In `tests/e2e/stories.spec.ts`, add `'Press releases'` to the label list in the test `inside cognitivebotics nav: every menu link opens a real page, not the stub`:

```ts
  for (const label of ['Case studies', 'Testimonials', 'Awards', 'Press releases', 'Blog', 'Webinars', 'Research', 'Knowledge base']) {
```

and update the comment above it to "Column Company: Case studies, Testimonials, Awards, Press releases."

In the spec file, replace the sentence "A compact one-line fact strip (ID and date) sits under the dateline." (section 6, "Below lg") with: "The header row under the stamped notice carries the ID and the date at every width, so no separate strip is needed."

- [ ] **Step 2: Run the whole unit suite, lint and the production build**

Run: `npm test && npm run lint && npm run build`
Expected: all unit tests PASS, lint clean, build succeeds and lists `/press` and `/press/[slug]` (two static paths). If the build fails with a transient error, retry once (CLAUDE.md notes this).

- [ ] **Step 3: Run the end-to-end specs**

Run: `npx playwright test tests/e2e/press.spec.ts tests/e2e/stories.spec.ts tests/e2e/nav.spec.ts`
Expected: PASS. If the sticky-rail test is flaky because the page is not tall enough to scroll 700 px, scroll by `Math.min(700, scrollHeight - innerHeight - 50)` instead, and keep the assertions.

- [ ] **Step 4: Review the real rendering at four widths**

With the production server on port 3100 (`npm run start -- -p 3100`, or reuse the one Playwright started), capture screenshots into the scratchpad directory and look at each one:

```bash
SCRATCH=/private/tmp/claude-501/s/744560796135/scratchpad
for w in 375 768 1024 1440; do
  npx playwright screenshot --viewport-size="$w,900" --full-page "http://localhost:3100/press" "$SCRATCH/press-list-$w.png"
  npx playwright screenshot --viewport-size="$w,900" --full-page "http://localhost:3100/press/free-webinar-series-for-parents-and-caregivers" "$SCRATCH/press-detail-$w.png"
done
```

Open each PNG with the Read tool and check against the spec: the double rule under the masthead, the stamped notice, the dateline run-in, the purple quote rule, the facts rail only at 1024 and 1440, the ledger row layout, nothing clipped or overlapping, and the double-rule stamp readable at 375. Fix any visual defect in the component, rebuild, and re-capture. Report anything you could not check.

- [ ] **Step 5: Run the pre-launch check once, expecting it to fail**

Run: `RELEASE_CHECK=1 npx vitest run tests/unit/press-content.test.ts`
Expected: FAIL on "has no draft releases" and "has a real media contact". This proves the launch guard works while the dummy content is in place. Plain `npm test` stays green.

- [ ] **Step 6: Run the CBT copy checklist over every string added**

Read through `content.ts`, `PressPage.tsx`, `PressDetailPage.tsx`, `PullQuote.tsx`, `CopyButton.tsx`, `FactsRail.tsx`, `MediaContactList.tsx`, `nav-links.ts` (PRESS helper) against section 11 of the guide: sentence case, no ALL CAPS, no `uppercase` class, dates as Month day, year, times 12-hour with lowercase am and pm, Oxford comma, no trailing period on links and buttons, no quotes around labels, the failure message names the fix. Fix anything that breaks a rule.

- [ ] **Step 7: Commit (only if asked)**

```bash
git add tests/e2e/press.spec.ts tests/e2e/stories.spec.ts docs/superpowers/specs/2026-12-14-press-releases-design.md
git commit -m "test: press releases end-to-end checks

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

## Self-review

**Spec coverage**

| Spec section | Task |
|---|---|
| 2 Placement and routing (footer, menu, `PRESS`, routes, metadata, `notFound`) | 2, 5, 6 |
| 3 Content model and rules as tests | 1 |
| 4 Visual direction (stamp, wire ID, dateline run-in, quote, rail, ledger, tokens, motion) | 4, 5, 6 |
| 5 List page (masthead, latest, ledger only when more than one, media enquiries, company description link) | 6 |
| 6 Detail page (order, two columns at lg, rail hidden below, a11y, JSON-LD) | 4, 5 |
| 7 Layout safety | 5, 6 (classes), 7 (overflow and long-content e2e) |
| 8 Dummy content and `release-ready` with `RELEASE_CHECK=1` | 1, 7 step 5 |
| 9 Copy rules | Global Constraints, 1 (tests), 7 step 6 |
| 10 Testing | 1 to 7 |

The spec's "fact strip below lg" is replaced by the header meta row (Task 7, spec edit). That row already shows the ID and date at every width.

**Placeholder scan:** no TBD, TODO or "similar to Task N". Every code step has the full code.

**Type consistency:** `Release`, `PressLink`, `ContextBlock`, `PRESS_PAGE`, `RELEASES`, `BOILERPLATE`, `MEDIA_CONTACT`, `wordCount`, `formatReleaseDate`, `formatDateline`, `releasesNewestFirst`, `getRelease`, `quoteCitation` and `telHref` are defined in Task 1 and used with the same names and signatures in Tasks 4 to 7. `CopyButton` props match between Task 3 and `PullQuote`. `PressPage`'s optional `releases` prop is used by the Task 6 tests only.

**Review Focus coverage:** no JavaScript (Task 7), long content (Task 7), unknown slug (Task 7), clipboard blocked (Task 3), one or zero releases (Task 6).
