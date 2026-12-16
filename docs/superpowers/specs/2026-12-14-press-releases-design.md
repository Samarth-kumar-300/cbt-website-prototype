# Press releases: listing and detail pages

> Update, December 16, 2026: the release page (section 6 and the reuse table in section 4) was redesigned by the owner as a text-only template with wire and video formats. See `docs/press-release-templates.md`, which now governs the release page. The list page, thumbnails and the In the news section below still apply.

Status: draft for review. Design only, no code changed.
Date: December 14, 2026
Routes: `/press` (list) and `/press/[slug]` (detail). Neither exists today.

## 1. Purpose and audience

The press pages serve journalists, partners, investors and event organisers, not parents. They are in a hurry and do four things:

1. Verify the facts.
2. Quote the speaker (the quote and who said it are plain, selectable text).
3. Find the media contact.
4. Cite the release (ID, date, location).

Success: on any release, a visitor finds the quote, the key facts and the contact within 10 seconds, and nothing on either page scrolls sideways at 375, 768, 1024 or 1440 px.

Decisions already made with the owner:
- Start with 1 to 3 real releases, more later. No filters or year grouping.
- Visual direction: reuse the site's existing components and patterns (section 4), after the first custom "wire dispatch" direction proved inconsistent with the rest of the site.
- The detail page follows the owner's supplied structure exactly (section 3).
- Placement: footer Company column (primary) and the Company column of Inside CognitiveBotics (secondary). Not in the primary nav bar.

## 2. Placement and routing

| Where | Change |
|---|---|
| `components/shared/nav-links.ts` | Add `PRESS: NavPage` (label "Press releases", href `'/press'`, one helper line). Single-quoted href, because `tools/lib/nav-config.mjs` parses this file. Add it as the last item of the Company column in `buildPrimaryNav()`. Do not add a key to `LIVE_PAGES`, which would also add it to the footer Learn list. |
| `components/shared/Footer.tsx` | Add Press releases to the COMPANY column after Careers. Mobile reuses `COLUMNS`. |
| `app/press/page.tsx` | List route, with metadata. |
| `app/press/[slug]/page.tsx` | Same shape as `app/research/[slug]/page.tsx`: `generateStaticParams`, `generateMetadata` (title, description, canonical), `notFound()` for unknown slugs. |

Existing tests that assert nav or footer contents (see `tests/e2e/nav.spec.ts`) are updated for the new link. No other existing page changes. `lib/stub-routes.ts` is untouched: `/press` is a built route.

## 3. Content model

`components/pages/press/content.ts`, in the style of `research/studies.ts`.

```ts
type Release = {
  slug: string;
  notice: string;             // 'For immediate release'
  headline: string;           // under 100 characters
  subheadline: string;        // one sentence
  dateline: { city: string; region: string; country: string };
  date: string;               // ISO, rendered as Month day, year
  lead: string;               // 25 to 50 words: who, what, when, where, why
  context: { heading: string; intro?: string; blocks: { heading: string; text?: string; bullets?: string[] }[] };
  quote: { text: string; name: string; title: string; organisation: string };
  nextSteps: { heading: string; paragraphs: string[]; links: { label: string; href: string }[] };  // 1 or 2 links
  metaTitle: string;
  metaDescription: string;
  draft?: boolean;            // placeholder content, see section 8
};
```

Shared by all releases, defined once so it cannot drift:
- `BOILERPLATE`: the About CognitiveBotics paragraph, 75 to 100 words.
- `MEDIA_CONTACT`: `{ name, title, email, phone }`.

Detail page order (the owner's structure):
1. Release notice
2. Headline
3. Subheadline
4. Dateline and lead paragraph
5. Body section 1: context and key details (subheadings and bullets)
6. Executive quote
7. Body section 2: next steps and availability (1 or 2 links)
8. About CognitiveBotics (boilerplate)
9. Media contact (name, title, email, phone)

### Rules enforced by unit tests

- Headline under 100 characters.
- Lead 25 to 50 words.
- Boilerplate 75 to 100 words.
- Next steps have 1 or 2 links.
- Slugs are unique, and `date` is valid ISO. A release has no reference number (an earlier version had a wire-style ID such as CB-2026-02; removed December 15, 2026 because it is not in the structure and nothing in the company numbers releases that way).
- No string in the content uses ALL CAPS words (acronyms such as NIEPID are allowed) or a date in a numeric slash format.
- Releases with `draft: true` or placeholder markers fail a separate `release-ready` test (section 8).

## 4. Visual direction: use what the site already has

Revised December 14, 2026, at the owner's request. The first version used custom parts (a flat band, double-line rules, bordered cards, a facts rail). They looked unlike the rest of the site, so every element now reuses an existing one. The only new visuals are the data ( dateline) and a newspaper icon.

| Part | Reuses | Source |
|---|---|---|
| Page banner | `PageHero` gradient banner (list); the blog post gradient (release) | Testimonials, Blog, `PostPage` |
| List section and grid | `px-5 py-12 lg:px-[84px] lg:py-[84px]`, 1 / 2 / 3 columns, `RevealStagger` | `BlogPage`, `BlogIndex` |
| Card | Cover on top, meta line, title, excerpt, Read more with a sliding arrow, one link around the card | `PostCard` and `CaseStudyCard` |
| Card thumbnail | The press thumbnail template (a 16:9 dark teal poster with logo, two-tone headline, mascot art and a type badge), drawn in CSS and scaled with container query units. See `2026-12-16-press-thumbnail-template-design.md` | studied from a care-software press grid; dark surface from the blog thumbnails |
| Release notice | The purple tag pill (`#ddbce0` border, `#9a3fa0` text) | blog post audience tags |
| Release page header | Breadcrumb, tag, semibold title, summary line | `PostPage`, `CaseStudyDetail` |
| Release page body | One 720px article column with the blog type scale | `PostPage` |
| Quote | White card, 1.5px stroke, big purple opening mark, teal name, grey role | home testimonial `QuoteCard` |
| Next-step links | `Button` text variant with an arrow | `Button` |
| Media contact | The tinted info cards with a round icon (blue and amber pairs) | Contact us offices |
| Release page ending | "More press releases" card row, then `CtaPanel` | blog `Keep reading`, `CtaPanel` |

Block forms added on December 15, 2026 (same content, better form, no part added or moved):

| Part | Reuses | Source |
|---|---|---|
| Key facts (3 tiles, inside Body section 1) | Tinted stat strip: big teal figure over a small grey label | case study metrics |
| Dated schedule (a block of `steps`) | Numbered white discs with a lilac ring, joined by a lilac line, static | home and parents journey rail |
| Bullets | Tinted panel with a teal tick before each line | pricing `Gets` and `Check` |
| Quote | The library `QuoteCard` (made to show initials when it has no photo), on a full-width gradient band | `QuoteCard`, Parents page bands |
| Next-step links | The library `Button` as a CTA: the first solid, any others outline, each with an arrow. Labels are 24 characters or fewer because a button never wraps | `Button` |
| About | Tinted panel, heading and paragraph only (no logo) | pricing panel |

Library components used directly: `PageHero`, `Button`, `QuoteCard`, `CtaPanel`, `Section`, `RevealStagger`, `JsonLd` and `CoverPlaceholder` (extracted from the blog cover into `components/shared`). The stat strip, timeline, tick panel, info cards and list cards have no shared component today; they are page-level patterns on other pages, copied here with the same classes. Promote them to `components/shared` if they are used a third time.

Information architecture is locked to the supplied structure: notice, headline, subheadline, dateline and lead, Body section 1, quote, Body section 2, About, Media contact. A unit test fails if the banner holds anything other than the breadcrumb, the notice, the date, the headline and the subheadline, and another checks the order of the article parts. The key facts only restate figures already in the release. Audience tags were considered and left out because the structure has no place for them.

No copy buttons: an earlier version had Copy quote and Copy description. They were removed (December 15, 2026) because visitors can already select the text, nothing showed they were needed, and they added controls the structure does not have.

Rules: no double-line borders anywhere (guarded by a unit test), no side-stripe quote border, sentence case and no uppercase CSS. Colours are the existing tokens only.

Thumbnails: every release gets one from the template, from the optional `thumbnail` field on the release (kind, headline, highlight, sub-line, art, image). With no data it uses the release headline. No image files are needed.

## 5. Listing page (`/press`)

- **Banner:** the shared `PageHero`. H1 "Press releases" and one line saying who the page is for. There is no contact sentence in the hero (removed December 15, 2026); the media contact is in the Media enquiries block under the cards.
- **Cards:** one per release, newest first, in the blog grid (1 column on a phone, 2 from `sm`, 3 from `lg`). Each card is a single link: the thumbnail, then a type pill beside the date and  the title, the subheadline as the excerpt and Read more. The cover is hidden from screen readers because the title carries the text.
- **In the news (added December 16, 2026, and moved into the one list the same day at the owner's request):** pieces published on other sites, such as an article by one of our people, are listed in the same grid as the releases, not in a separate section. A coverage entry is not a press release and has no release page. Its card has the same shape as a release card: the thumbnail, an "In the news" pill, the outlet and date, the outlet's headline, the byline, a one or two sentence summary in our own words, and a cue "Read on <outlet>" with an outward arrow. The whole card opens the original on the outlet's site in a new tab (`target="_blank"`, `rel="noopener noreferrer"`, and a screen reader note that it opens a new tab). We never copy the article's body or image. **Order:** pinned (`featured`) entries first, then everything else newest first, with the slug as the tie-break (`components/pages/press/listing.ts`). The BioSpectrum India article is pinned, so it is the first card even though the dummy webinar release is a day newer. Data lives in `components/pages/press/coverage.ts`. First entry: BioSpectrum India, December 9, 2026, "India's next step for neurodivergent children" by Hunny Agarwal, Chief Business Officer.
- **Hiding an entry (added December 16, 2026):** a release or a coverage entry can carry `hidden: true`. It stays in the data (`content.ts`, `coverage.ts`) and keeps passing the content tests, but it is not shown anywhere: no card in the list, and for a release no page (its address returns a 404 and it is not generated at build time). Deleting the line shows it again. The list function (`listing.ts`) and the release helpers (`visibleReleases`, `releasesNewestFirst`, `getRelease`) all respect the flag. Currently hidden, at the owner's request: the weekly progress summaries release and the BioSpectrum India article. The webinar release is the only entry shown.
- **Media enquiries:** a heading, one line, the media contact as two info cards. There is no link to a company description (removed December 15, 2026).
- With no releases the grid is omitted (no empty list). Cards for any number of releases use the same grid.

## 6. Detail page (`/press/[slug]`)

- Returns only sections and an article, never its own `<main>`, header or footer.
- **Banner:** breadcrumb (Press releases / release type), the notice tag with the date, the headline as the single h1, the subheadline. Text only: no mascot or illustration (the paper-plane mascot was removed December 15, 2026).
- **Article, in the exact order of the press release structure (locked, see section 4):** the dateline run into the lead paragraph; Body section 1 (heading, intro, the three key facts, then each subheading as a paragraph, a tick panel for bullets or a numbered timeline for dated steps); the quote card on a gradient band; Body section 2 (next steps with link cards); About CognitiveBotics (`#about`); Media contact (`#media-contact`). All sit in 720px columns.
- **Ending:** "More press releases" (the three newest other releases, omitted when there are none) and the closing `CtaPanel` with the blog's call-to-action.
- JSON-LD `@graph` with a `NewsArticle` and a `BreadcrumbList`.

## 7. Layout safety

- Containers use `min-w-0`, and long emails, URLs and headlines wrap (`[overflow-wrap:anywhere]` as in `Section`).
- No fixed widths on text. The article column and the cards never overflow their column.
- Tap targets 44 px or more on phones. Focus rings use the site's teal.
- Checked at 375, 768, 1024 and 1440 px with no horizontal scroll.

## 8. Content and the placeholder rule

For now the owner has asked for **two dummy releases with dummy details**, to build and review the design. They replace real content later.

- `content.ts` holds two releases, dated November 18 and December 10, 2026 (newest first) so the card grid, the ordering and the More press releases row are all exercised.
- The two releases cover different announcement types so the layout is tested on varied content: one with a bulleted data breakdown and two links, one with a single link and a shorter body. Both meet every rule in section 3.
- Dummy details are fictional: invented speaker names and titles, a dummy media contact, and a dummy phone number and email address on a reserved example domain (`example.com`). No real person is quoted. The dummy boilerplate is 75 to 100 words and describes only what the site already says about CognitiveBotics.
- Dummy facts avoid claims that could be mistaken for real results (no invented awards, partners or percentages about the company).
- Both releases set `draft: true`. Dummy content renders normally and is visible on the page, so the prototype can be reviewed as it will look.
- A `release-ready` unit test fails if any release has `draft: true`. It runs only when `RELEASE_CHECK=1` is set, so `npm test` stays green while dummy content is in place. Run it as the pre-launch check before real releases go live.

## 9. Copy rules

Every user-facing string follows the CBT grammar and mechanics guide: sentence case, no ALL CAPS, dates as Month day, year, times 12-hour with lowercase am and pm, active voice, you and your in microcopy, no quotes around UI labels, no periods on buttons or menu items, specific helper text. The checklist is run before handing copy back. `reference/<slug>/copy.json` does not apply, because this page has no captured original.

## 10. Testing

Unit (`tests/unit/press-content.test.ts`):
- The rules in section 3.
- The nav and footer entries exist and point to `/press`.
- `release-ready` (fails while any release is `draft: true`; runs only with `RELEASE_CHECK=1`).
- With the two dummy releases: the list shows two cards, newest first, and each release page ends with a More press releases row holding the other one.

Playwright (`tests/e2e/press.spec.ts`):
- List to detail navigation.
- Detail shows the structure in order.
- No horizontal overflow at 375, 768, 1024 and 1440 px, on both pages.
- `mailto:` and `tel:` links present.
- Footer and nav link reach `/press`.

Then `npm run lint`, `npm test` and `npm run build`.

## 11. Out of scope

Filters, search, year grouping, an RSS feed, a downloadable press kit, print styles, an About page cross-link and email capture. Add them when the release count or a real need justifies it.

## 12. Open items

Before launch, not before build (the dummy content in section 8 covers the build):
1. Real release content and quote speakers.
2. Real media contact details.
3. Real boilerplate wording to approve.
