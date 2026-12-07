# Tablet responsiveness Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every page works at 768 to 1180px, and tablet layout follows desktop automatically when desktop changes.

**Architecture:** Build a measuring tool and a failing guard test first, so "tablet is broken" is a number. Audit every page with it, cluster issues by root cause, fix the shared layer (`globals.css`, `components/shared/`) with fluid values and an `md:` tier that reuses desktop classes, then let one sub-agent per page clean up what is left. The guard test stays in the suite and fails when a future desktop change breaks tablet.

**Tech Stack:** Next.js 16.4 (App Router), React 19, Tailwind v4, Playwright (chromium), Vitest.

**Spec:** `docs/superpowers/specs/2026-12-07-tablet-responsive-design.md`

## Global Constraints

- Tablet range is 768 to 1180px. Audit widths: 768, 820, 1024, 1180.
- Desktop (1440) and phone (375) must not regress.
- Fixes live in shared places first: `app/globals.css`, `Section` and container padding, nav, footer, shared grid and carousel components.
- Prefer fluid values (`clamp()`, `%`, `minmax()`) over fixed breakpoints. Where a breakpoint is needed, use an `md:` tier that reuses desktop classes and overrides only values that must differ.
- No duplicated markup and no tablet-only copies of a component.
- Page sub-agents add tablet classes only. They do not change `lg:` and up classes and do not touch shared files (they append requests to `notes/<slug>.md`, per `AGENT_BRIEF.md`).
- Any copy touched follows the CBT grammar guide. `guidelines/` is never committed or quoted.
- Commit tablet work with explicit pathspecs. Never touch `emails/`, `problem_statements/`, `public/email/` or the other unrelated uncommitted work. Never `git push`.
- Read the relevant guide in `node_modules/next/dist/docs/` before writing Next-specific code (AGENTS.md).

## Review Focus

- A page sits exactly at 1024px (iPad landscape, the `lg:` boundary): desktop layout must hold without squeezing. Pinned in Task 3 (width 1024 in the guard test).
- A horizontal scroller (`HorizontalScroller`, `SkillsScroller`, carousels) is intentional overflow and must not be flagged, while a plain element wider than the screen must be. Pinned in Task 1 (fixture test).
- Touch tablets have no hover: nav dropdowns and hover-only reveals must work by tap. Pinned in Task 6 (nav touch test).
- The cookie banner must not cover a primary CTA or add overflow on first visit. Pinned in Task 3 (guard test visits once without the consent shortcut).
- Scroll-driven sections (`ScrollStages`, journey rail, sticky stacks) assume viewport height. The guard test also runs at 820x1180 (portrait tall) so tall-narrow screens are exercised. Pinned in Task 3.

---

## File Structure

- Create `tools/lib/tablet-checks.mjs`: widths, route list, in-page `collectIssues`, `discoverDetailRoutes`. One source shared by the CLI and the test.
- Create `tools/tablet-scan.mjs`: CLI that screenshots and measures every route at every width.
- Create `tests/e2e/tablet-checks.spec.ts`: proves the checker detects what it should.
- Create `tests/e2e/tablet.spec.ts` and `tests/e2e/tablet-allowlist.json`: the permanent guard.
- Create `notes/tablet-audit.md`: the audit log.
- Modify `package.json`: add the `tablet-scan` script.
- Modify `.gitignore`: ignore `tablet-audit/`.
- Modify (Task 6) `app/globals.css` and `components/shared/*`, and (Task 7) `components/pages/<slug>/**`, driven by audit findings.

---

### Task 1: Shared checks module

**Files:**
- Create: `tools/lib/tablet-checks.mjs`
- Create: `tests/e2e/tablet-checks.spec.ts`
- Modify: `.gitignore`

**Interfaces:**
- Produces: `TABLET_WIDTHS: number[]`, `MIN_TARGET: number`, `TABLET_ROUTES: string[]`, `collectIssues(minTarget: number): Issue[]` (runs inside `page.evaluate`), `discoverDetailRoutes(page, baseUrl: string): Promise<string[]>`.
- `Issue = { kind: 'page-overflow' | 'edge-overflow' | 'text-cut-off' | 'small-target'; label: string; detail: string }`.

- [ ] **Step 1: Write the failing test**

Create `tests/e2e/tablet-checks.spec.ts`:

```ts
import { expect, test } from '@playwright/test';
import { MIN_TARGET, collectIssues } from '../../tools/lib/tablet-checks.mjs';

const FIXTURE = `<!doctype html><html><body style="margin:0">
<header></header>
<main>
  <section><div id="wide" style="width:2000px;height:10px">wide</div></section>
  <section><button id="tiny" style="width:20px;height:20px">x</button></section>
  <section><div style="width:50px;overflow:hidden"><span id="cut" style="white-space:nowrap">a very long unbroken line of text</span></div></section>
  <section><div style="overflow-x:auto;width:300px"><div id="scroller-child" style="width:1200px;height:10px"><a href="#" style="display:inline-block;width:60px;height:60px">ok</a></div></div></section>
</main><footer></footer></body></html>`;

test('collectIssues flags overflow, tiny targets and cut-off text', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.setContent(FIXTURE);
  const issues = await page.evaluate(collectIssues, MIN_TARGET);
  const kinds = issues.map((i) => i.kind);
  expect(kinds).toContain('page-overflow');
  expect(kinds).toContain('small-target');
  expect(kinds).toContain('text-cut-off');
  expect(issues.filter((i) => i.kind === 'edge-overflow' && i.label.includes('scroller-child'))).toEqual([]);
});

test('collectIssues is clean on a well-behaved page', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.setContent('<!doctype html><body><main><section><p>hello</p><a href="#" style="display:inline-block;width:60px;height:60px">go</a></section></main></body>');
  expect(await page.evaluate(collectIssues, MIN_TARGET)).toEqual([]);
});
```

- [ ] **Step 2: Run it to see it fail**

Run: `PORT=3201 npx playwright test tests/e2e/tablet-checks.spec.ts`
Expected: FAIL, cannot resolve `tablet-checks.mjs`. (`PORT` keeps it off the lead's default 3100.)

- [ ] **Step 3: Write the module**

Create `tools/lib/tablet-checks.mjs`:

```js
export const TABLET_WIDTHS = [768, 820, 1024, 1180];
export const MIN_TARGET = 44;

export const TABLET_ROUTES = [
  '/', '/about', '/careers', '/contact-us', '/faqs', '/parents', '/pricing', '/schools',
  '/therapy-centres', '/try-demo', '/research', '/achievements', '/games', '/blog',
  '/case-studies', '/testimonials',
];

const DETAIL_INDEXES = ['/careers', '/case-studies', '/blog', '/games', '/research'];

/** Up to two detail pages per index, found by reading links on the index page. */
export async function discoverDetailRoutes(page, baseUrl) {
  const found = [];
  for (const index of DETAIL_INDEXES) {
    await page.goto(baseUrl + index);
    const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href') ?? ''));
    const mine = [...new Set(hrefs.filter((h) => h.startsWith(index + '/') && !/[#?]/.test(h)))].sort();
    found.push(...mine.slice(0, 2));
  }
  return found;
}

/** Runs inside the browser. Must stay self-contained (it is serialised by page.evaluate). */
export function collectIssues(minTarget) {
  const vw = document.documentElement.clientWidth;
  const seen = new Set();
  const counts = {};
  const out = [];

  const topSection = (el) => {
    let s = el.closest('section');
    while (s && s.parentElement && s.parentElement.closest('section')) s = s.parentElement.closest('section');
    return s;
  };
  const tops = [...document.querySelectorAll('main section')].filter((s) => !s.parentElement.closest('section'));
  const label = (el) => {
    const id = el.id ? '#' + el.id : '';
    const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 3).join('.') : '';
    const sec = topSection(el);
    const idx = sec ? tops.indexOf(sec) : -1;
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    return `${el.tagName.toLowerCase()}${id}${cls ? '.' + cls : ''} [section ${idx}] "${text}"`;
  };
  const add = (kind, el, detail) => {
    const key = kind + '|' + label(el);
    if (seen.has(key)) return;
    counts[kind] = (counts[kind] || 0) + 1;
    if (counts[kind] > 15) return;
    seen.add(key);
    out.push({ kind, label: label(el), detail });
  };
  const hasOwnText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  const clipsX = (cs) => cs.overflowX !== 'visible';
  const anyAncestorClips = (el) => {
    for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
      if (clipsX(getComputedStyle(p))) return true;
    }
    return false;
  };
  const nearestHiddenAncestor = (el) => {
    for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
      const o = getComputedStyle(p).overflowX;
      if (o === 'hidden' || o === 'clip') return p;
    }
    return null;
  };

  const doc = document.documentElement;
  if (doc.scrollWidth > vw) {
    out.push({ kind: 'page-overflow', label: 'html', detail: `scrollWidth ${doc.scrollWidth} > viewport ${vw}` });
  }

  const targets = 'a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=tab]';
  for (const el of document.querySelectorAll('header *, main *, footer *')) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;

    if ((r.right > vw + 1 || r.left < -1) && !anyAncestorClips(el)) {
      add('edge-overflow', el, `left ${Math.round(r.left)}, right ${Math.round(r.right)}, viewport ${vw}`);
    }
    if (hasOwnText(el)) {
      const clip = nearestHiddenAncestor(el);
      if (clip) {
        const c = clip.getBoundingClientRect();
        if (r.right > c.right + 1 || r.left < c.left - 1) {
          add('text-cut-off', el, `text spans ${Math.round(r.left)} to ${Math.round(r.right)}, clip box ${Math.round(c.left)} to ${Math.round(c.right)}`);
        }
      }
    }
    if (el.matches(targets)) {
      const inline = cs.display === 'inline' && el.closest('p, li, h1, h2, h3, h4, h5, h6, label');
      if (!inline && (r.height < minTarget || r.width < minTarget)) {
        add('small-target', el, `${Math.round(r.width)}x${Math.round(r.height)}, minimum ${minTarget}`);
      }
    }
  }
  return out;
}
```

Append to `.gitignore`: `tablet-audit/`

- [ ] **Step 4: Run the test to see it pass**

Run: `PORT=3201 npx playwright test tests/e2e/tablet-checks.spec.ts`
Expected: PASS (2 tests). If `tsc` or the runner complains about importing `.mjs` from TypeScript, copy the precedent in `tests/e2e/helpers.ts` (it already imports `tools/lib/slug.mjs`); add `tools/lib/tablet-checks.d.mts` with matching type declarations only if `npx tsc --noEmit` fails.

- [ ] **Step 5: Commit**

```bash
git add tools/lib/tablet-checks.mjs tests/e2e/tablet-checks.spec.ts .gitignore
git commit -m "test: add tablet layout checker with fixture tests

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>" -- tools/lib/tablet-checks.mjs tests/e2e/tablet-checks.spec.ts .gitignore
```

---

### Task 2: Scan CLI

**Files:**
- Create: `tools/tablet-scan.mjs`
- Modify: `package.json` (scripts)

**Interfaces:**
- Consumes: everything exported by `tools/lib/tablet-checks.mjs`.
- Produces: `tablet-audit/report.json` (`{ route, width, issues: Issue[] }[]`), `tablet-audit/summary.md`, and `tablet-audit/<slug>/<width>.png` (full page).

- [ ] **Step 1: Write the tool**

Create `tools/tablet-scan.mjs`:

```js
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { MIN_TARGET, TABLET_ROUTES, TABLET_WIDTHS, collectIssues, discoverDetailRoutes } from './lib/tablet-checks.mjs';
import { routeToSlug } from './lib/slug.mjs';

const BASE = process.env.BASE;
if (!BASE) {
  console.error('Set BASE to a running server, e.g. BASE=http://localhost:3201 npm run tablet-scan [-- /route ...]');
  process.exit(2);
}
const only = process.argv.slice(2);
const OUT = 'tablet-audit';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const probe = await (await browser.newContext()).newPage();
const routes = only.length ? only : [...TABLET_ROUTES, ...(await discoverDetailRoutes(probe, BASE))];
await probe.close();

const report = [];
for (const route of routes) {
  for (const width of TABLET_WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width, height: 1180 }, hasTouch: true });
    await ctx.addInitScript(() => localStorage.setItem('cb-cookie-consent', 'rejected'));
    const page = await ctx.newPage();
    await page.goto(BASE + route, { waitUntil: 'load' });
    await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
    });
    const issues = await page.evaluate(collectIssues, MIN_TARGET);
    const dir = `${OUT}/${routeToSlug(route)}`;
    mkdirSync(dir, { recursive: true });
    await page.screenshot({ path: `${dir}/${width}.png`, fullPage: true });
    report.push({ route, width, issues });
    await ctx.close();
  }
}
await browser.close();

writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 2));
const kinds = ['page-overflow', 'edge-overflow', 'text-cut-off', 'small-target'];
const rows = report.map((r) => `| ${r.route} | ${r.width} | ${kinds.map((k) => r.issues.filter((i) => i.kind === k).length).join(' | ')} |`);
writeFileSync(`${OUT}/summary.md`, ['| route | width | ' + kinds.join(' | ') + ' |', '|---|---|' + kinds.map(() => '---').join('|') + '|', ...rows].join('\n') + '\n');
const bad = report.filter((r) => r.issues.some((i) => i.kind !== 'small-target')).length;
console.log(`${report.length} route/width pairs scanned, ${bad} with layout issues. See ${OUT}/summary.md`);
```

In `package.json` scripts add `"tablet-scan": "node tools/tablet-scan.mjs"`. Stage only that hunk if `package.json` still has the unrelated uncommitted edits: `git add -p package.json` and select the one added line.

- [ ] **Step 2: Run it against a built server**

```bash
npm run build && (npm run start -- -p 3201 > /tmp/tablet-server.log 2>&1 & echo $! > /tmp/tablet-server.pid)
sleep 5
BASE=http://localhost:3201 npm run tablet-scan -- /pricing
```
Expected: prints `4 route/width pairs scanned, N with layout issues`. `tablet-audit/pricing/768.png` exists. Open one screenshot and confirm it shows the full page. Leave the server running for Task 4.

- [ ] **Step 3: Commit**

```bash
git add tools/tablet-scan.mjs
git add -p package.json
git commit -m "feat: add tablet-scan tool for screenshots and layout measurements

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>" -- tools/tablet-scan.mjs package.json
```
(If `git commit -- package.json` would also commit the unrelated edits, commit with `git commit` after staging only, with no pathspec.)

---

### Task 3: Permanent guard test (red first)

**Files:**
- Create: `tests/e2e/tablet.spec.ts`
- Create: `tests/e2e/tablet-allowlist.json`

**Interfaces:**
- Consumes: `TABLET_ROUTES`, `TABLET_WIDTHS`, `MIN_TARGET`, `collectIssues`, `discoverDetailRoutes`.
- Allowlist entry: `{ "route": string, "kind": Issue["kind"], "match": string, "reason": string }`. An issue is exempt when route and kind are equal and its label contains `match`.

- [ ] **Step 1: Write the test and an empty allowlist**

`tests/e2e/tablet-allowlist.json`: `[]`

`tests/e2e/tablet.spec.ts`:

```ts
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { MIN_TARGET, TABLET_ROUTES, TABLET_WIDTHS, collectIssues, discoverDetailRoutes } from '../../tools/lib/tablet-checks.mjs';
import { noConsentBanner } from './helpers';

type Allow = { route: string; kind: string; match: string; reason: string };
const allow = JSON.parse(readFileSync('tests/e2e/tablet-allowlist.json', 'utf8')) as Allow[];

async function settle(page: import('@playwright/test').Page) {
  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
}

for (const width of TABLET_WIDTHS) {
  test(`tablet layout holds at ${width}px`, async ({ page, baseURL }) => {
    test.setTimeout(300_000);
    await page.setViewportSize({ width, height: 1180 });
    await noConsentBanner(page);
    const routes = [...TABLET_ROUTES, ...(await discoverDetailRoutes(page, baseURL!))];
    const failures: string[] = [];
    for (const route of routes) {
      await page.goto(route);
      await settle(page);
      const issues = await page.evaluate(collectIssues, MIN_TARGET);
      for (const i of issues) {
        const exempt = allow.some((a) => a.route === route && a.kind === i.kind && i.label.includes(a.match));
        if (!exempt) failures.push(`${route} @${width} ${i.kind}: ${i.label} (${i.detail})`);
      }
    }
    expect(failures, failures.join('\n')).toEqual([]);
  });
}

test('first visit with the cookie banner adds no overflow at tablet widths', async ({ page }) => {
  for (const width of [768, 1024]) {
    await page.setViewportSize({ width, height: 1180 });
    await page.goto('/');
    await expect(page.getByRole('dialog').or(page.locator('[data-cookie-banner]')).first()).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `overflow with banner at ${width}px`).toBeLessThanOrEqual(0);
  }
});
```

Check how the banner is rendered (`components/shared/CookieBanner.tsx`) and replace the `dialog`/`data-cookie-banner` locator with the real one. Do not guess.

- [ ] **Step 2: Run it and record the baseline**

Run: `PORT=3201 npx playwright test tests/e2e/tablet.spec.ts`
Expected: FAIL on at least some widths, with a readable list of `route @width kind: label`. Copy the failure list and the total failure count into `notes/tablet-audit.md` under a heading `Baseline (before fixes)`. Later tasks compare against this number.

- [ ] **Step 3: Commit (red is intended)**

```bash
git add tests/e2e/tablet.spec.ts tests/e2e/tablet-allowlist.json notes/tablet-audit.md
git commit -m "test: add tablet layout guard (failing baseline recorded)

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>" -- tests/e2e/tablet.spec.ts tests/e2e/tablet-allowlist.json notes/tablet-audit.md
```

---

### Task 4: Audit (read-only sub-agents)

**Files:**
- Create: `notes/tablet-audit/g1.md` to `g4.md` (one per agent)
- Create: `notes/tablet-audit.md` (lead merges)

**Interfaces:**
- Consumes: `tablet-audit/report.json` and screenshots from the scan, the live server on port 3201.
- Produces: one issue table per agent, rows `page | section | width | symptom | root cause | where the fix lives (shared or page) | severity (blocks task, readability, cosmetic)`.

- [ ] **Step 1: Run the full scan**

```bash
BASE=http://localhost:3201 npm run tablet-scan
```
Expected: summary printed, `tablet-audit/report.json` written.

- [ ] **Step 2: Dispatch four read-only agents in one message**

Groups: G1 `/`, `/pricing`, plus shared chrome (header, footer, cookie banner) at every width. G2 `/schools`, `/parents`, `/therapy-centres`. G3 `/about`, `/careers` (+ one job page), `/contact-us`, `/try-demo`, `/faqs`. G4 `/research`, `/achievements`, `/games`, `/blog`, `/case-studies`, `/testimonials`.

Prompt for each (fill in the group's routes):

```
Read-only audit. Do not edit any file except your own notes file.
Routes: <routes>. Widths: 768, 820, 1024, 1180.
Inputs: tablet-audit/report.json (measured issues), tablet-audit/<slug>/<width>.png (full-page screenshots), the running server at http://localhost:3201, and the desktop reference at reference/<slug>/1440.png.
For each route and width, look at the screenshot and the measured issues. Find: horizontal overflow, clipped or cut-off text, columns too cramped or too stretched, phone layout stretched across a wide screen, images far too large or small, touch targets under 44px, header and nav behaviour, anything that works at 1440 but not here.
For every issue, open the section component under components/pages/<slug>/ or components/shared/ and name the ROOT CAUSE in one sentence (for example "grid is grid-cols-1 until lg: so cards stretch to 1000px"), not just the symptom.
Say whether the fix belongs in a shared file (globals.css, components/shared/*) or only in this page.
Write a markdown table to notes/tablet-audit/<group>.md with columns: page | section | width | symptom | root cause | fix lives in | severity (blocks task / readability / cosmetic). Rank rows by severity. Flag, do not fix, anything that was already awkward in the 1440 reference.
Return: the count of issues per severity and the three root causes that explain the most rows.
```

- [ ] **Step 3: Merge**

Combine the four tables into `notes/tablet-audit.md` under a section per group, then add a `Root causes` table: root cause, pages affected, count, shared or page-only. Stop the server only after Task 7.

- [ ] **Step 4: Commit**

```bash
git add notes/tablet-audit.md notes/tablet-audit/
git commit -m "docs: record tablet audit findings by page and root cause

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>" -- notes/tablet-audit.md notes/tablet-audit/
```

---

### Task 5: Triage checkpoint (user review)

**Files:**
- Modify: `notes/tablet-audit.md` (add `Triage` section)
- Modify: this plan (append the shared-fix and page-agent lists as an addendum)

- [ ] **Step 1: Cluster and propose**

Write a `Triage` section: each root cause, whether it is a shared fix or page-only, expected effect, and risk to 1440 and 375. Order shared fixes by how many rows they remove.

- [ ] **Step 2: Stop and ask the user**

Show the Triage table. Ask which fixes to do, which to defer, and which "already awkward in the original" items to leave. Do not start Task 6 until the user answers. Append the approved list to this plan as `## Addendum: approved fixes` with one line per fix: file, exact change, and the issue rows it should remove. The plan is complete only with that addendum, because shared-fix code depends on audit results that do not exist yet.

---

### Task 6: Shared-layer fixes (lead)

**Files:**
- Modify: `app/globals.css`, `components/shared/*` as listed in the addendum
- Test: `tests/e2e/tablet.spec.ts`, `tests/e2e/nav.spec.ts`

**Interfaces:**
- Consumes: the approved addendum.
- Produces: shared fixes committed, so page worktrees branch from a base that already contains them.

For each approved shared fix, repeat:

- [ ] **Step 1: Capture before**

```bash
BASE=http://localhost:3201 npm run verify -- /
BASE=http://localhost:3201 npm run verify -- /pricing
```
Record the mismatch at 375 and 1440. These are the numbers that must not get worse.

- [ ] **Step 2: Make the change**

Rules: reuse the desktop classes, add an `md:` tier or a `clamp()` value, no markup copies. Example shape for a container that needs tablet padding:

```tsx
// Section.tsx: contained wrapper
<div className="mx-auto max-w-[1440px] px-[clamp(1.5rem,4vw,3rem)] lg:px-0">{children}</div>
```
Adjust to what the addendum says. Never edit a desktop (`lg:` and up) value unless the addendum says the desktop value itself is the root cause.

- [ ] **Step 3: Rebuild, restart on 3201, run the guard and the neighbours**

```bash
kill $(cat /tmp/tablet-server.pid); npm run build && (npm run start -- -p 3201 > /tmp/tablet-server.log 2>&1 & echo $! > /tmp/tablet-server.pid); sleep 5
PORT=3201 npx playwright test tests/e2e/tablet.spec.ts tests/e2e/mobile.spec.ts tests/e2e/nav.spec.ts
```
Expected: the tablet failure list shrinks by the rows this fix claimed, and no new failures in `mobile` or `nav`.

- [ ] **Step 4: Re-run verify and compare**

Run the Step 1 commands again. 375 and 1440 mismatch must be equal or lower. If not, revert the change and record why in `notes/tablet-audit.md`.

- [ ] **Step 5: Commit**

```bash
git add app/globals.css components/shared/<files changed>
git commit -m "fix: <what changed> at tablet widths

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>" -- app/globals.css components/shared/<files changed>
```

Nav touch test (pins the Review Focus item). Add to `tests/e2e/nav.spec.ts`, using the selectors already used in that file:

```ts
test.describe('tablet touch', () => {
  test.use({ viewport: { width: 1024, height: 768 }, hasTouch: true });
  test('header menus open by tap without hover', async ({ page }) => {
    await page.goto('/');
    // Use the same trigger locator the existing desktop dropdown test uses.
    // Tap it, assert its panel is visible, tap outside, assert it closes.
  });
});
```
Fill the comments with the real locators from the existing test before running. A test that only contains comments is not acceptable.

---

### Task 7: Page sub-agents (one per page with leftovers)

**Files:**
- Modify: `components/pages/<slug>/**`, `app/<route>/**`, `tests/e2e/<slug>.spec.ts`, `notes/<slug>.md` (only the agent's own page)

**Interfaces:**
- Consumes: the post-Task-6 commit as base, the page's rows in `notes/tablet-audit.md`.
- Produces: one branch per page, merged by the lead.

- [ ] **Step 1: List pages that still fail**

```bash
PORT=3201 npx playwright test tests/e2e/tablet.spec.ts 2>&1 | grep -oE '^/[a-z/-]* @' | sort | uniq -c
```
Each route listed gets an agent. Pages with no remaining failures get none.

- [ ] **Step 2: Dispatch agents in one message, each with `isolation: "worktree"` and its own port (3211, 3212, ...)**

Prompt (fill in route, slug, port):

```
You fix tablet layout (768 to 1180px) for ONE page: <route>. Read AGENT_BRIEF.md and CLAUDE.md first.
You may edit only: app/<route>/**, components/pages/<slug>/**, tests/e2e/<slug>.spec.ts, notes/<slug>.md. Everything else is read-only. If you need a shared change, append a request to notes/<slug>.md and carry on.
Hard rules:
1. Add tablet behaviour with md: classes, clamp(), minmax() or % values that reuse the existing desktop classes. Do NOT change any lg: or larger class, and do NOT duplicate markup or write a tablet-only copy of a component. A later desktop edit must reach tablet on its own.
2. Do not change copy. If you notice copy that breaks the CBT guide, list it in notes/<slug>.md instead of changing it.
3. 375 and 1440 must not get worse.
Setup: npm ci. Use only port <port>: npm run build && npm run start -- -p <port>.
Work list: your page's rows in notes/tablet-audit.md.
Loop: fix one row, rebuild, then run BASE=http://localhost:<port> npm run tablet-scan -- <route> and confirm the row is gone, until the page has no page-overflow, edge-overflow or text-cut-off rows. Fix small-target rows unless the target is inline text in a sentence.
Prove it: PORT=<port> npx playwright test tests/e2e/tablet.spec.ts must show no failures for <route>. Then BASE=http://localhost:<port> npm run verify -- <route> and report the 375 and 1440 mismatch next to the numbers from before your change.
Finish: npm run lint, npx tsc --noEmit. Commit on your branch with a pathspec limited to your files. Do not push. Stop your server and confirm lsof -i :<port> prints nothing.
Report: what you changed per row, the before and after mismatch numbers, and anything you flagged instead of fixing.
```

- [ ] **Step 3: Merge branches one at a time**

For each finished branch: `git merge --no-ff <branch>`, then rerun `PORT=3201 npx playwright test tests/e2e/tablet.spec.ts` on a fresh build. If a merge breaks a previously passing page, stop and fix before the next merge.

---

### Task 8: Final verification

- [ ] **Step 1: Everything green**

```bash
kill $(cat /tmp/tablet-server.pid) 2>/dev/null; lsof -i :3201
npm run lint && npx tsc --noEmit && npm test && npm run build
PORT=3201 npm run e2e
```
Expected: lint, types, unit tests and build pass. The e2e suite passes, including `tablet.spec.ts` with an allowlist where every entry has a written reason.

- [ ] **Step 2: Desktop and phone unchanged**

Run `npm run verify -- <route>` for `/`, `/pricing`, `/schools`, `/parents`, `/therapy-centres`, `/about` against a fresh build and compare 375 and 1440 to the Task 6 Step 1 numbers.

- [ ] **Step 3: Report to the user**

Tell the user: issues found, fixed and deferred; what moved into shared files; the allowlist entries with reasons; and the flagged "awkward in the original" items. List local commits. Do not push.
