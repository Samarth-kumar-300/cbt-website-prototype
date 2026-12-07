# Tablet responsiveness: design

Date: 2026-12-07
Status: draft, awaiting review

## Goal

Make every page work well on tablets (768 to 1180px) without forking the desktop layout. A future desktop change must reach tablet automatically.

## Problem

The site is built on one breakpoint. Counts of Tailwind prefixes in `app`, `components` and `lib`: `lg:` 1841, `sm:` 99, `xl:` 39, `md:` 2.

- 640 to 1023px gets the phone layout stretched wide.
- 1024px and up gets the desktop layout, captured at 1440px, so a 1024px iPad landscape sees a squeezed desktop.
- Playwright specs check 1440 and 375 only. `tools/verify-page.mjs` already compares 768 and 1024 against the original site.

## Decisions (agreed)

- Tablet range is 768 to 1180px. Audit widths: 768, 820, 1024, 1180.
- Approach A: fix at the shared layer first, then per-page leftovers.
- Desktop (1440) and phone (375) must not regress.

## Rules that keep tablet in sync with desktop

1. Fixes live in shared places first: `app/globals.css` tokens, `Section` and container padding, nav, footer, and shared grid and carousel components.
2. Prefer fluid values (`clamp()`, `%`, `minmax()`) over fixed breakpoints, so values track the viewport instead of jumping.
3. Where a breakpoint is needed, add an `md:` tier that reuses the desktop classes and overrides only the values that must differ.
4. No duplicated markup and no tablet-only copies of a component.
5. Page sub-agents may add tablet classes only. They must not change `lg:` and up classes, and must not touch shared files (they append requests to `notes/<slug>.md`, per `AGENT_BRIEF.md`).

## Phases

### 1. Audit (read-only, parallel)

One agent per page group captures screenshots at the four widths and compares them with 1440. Each issue is logged in `notes/tablet-audit.md` with page, section, width, symptom, root cause and severity.

Categories: horizontal overflow, clipped text or images, cramped columns, stretched phone layouts, touch targets under 44px, nav and header behaviour.

Severity order: blocks a task (overflow, unreachable or broken CTA) first, then readability, then cosmetic.

### 2. Triage (checkpoint for the user)

Cluster issues by root cause and split them into shared fixes and page-only fixes. The user reviews this before any code changes.

### 3. Fix

- Shared fixes first, done by the lead.
- Then one sub-agent per page that still has leftovers, each limited to its own `components/pages/<slug>/` folder.

### 4. Guard against drift and regressions

- New Playwright spec runs every route at 768, 820, 1024 and 1180. It asserts no horizontal scroll, no element past the viewport edge, and interactive elements of at least 44px.
- Run `verify` at 375, 1024 and 1440 before and after.
- Finish with `npm run build`, `npm run lint`, `npm test` and `npm run e2e`.

## Scope

Pages: home, about, careers (and job pages), contact-us, faqs, parents, pricing, schools, therapy-centres, try-demo, research, achievements, games, plus stories pages (case studies, blog, testimonials) where gated routes can be reached locally.

Out of scope: redesigning desktop or phone, new copy or imagery, and visual decisions where the original site was already awkward. Those get flagged for the user.

## Constraints

- Any copy touched follows the CBT grammar guide.
- Tablet changes go in their own commits. Never touch `emails/` or the unrelated uncommitted work.
- No `git push` without the user's explicit say-so.
