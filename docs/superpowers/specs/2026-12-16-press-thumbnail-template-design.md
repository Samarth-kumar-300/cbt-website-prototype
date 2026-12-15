# Press release thumbnail template

Status: design and build. Date: December 16, 2026.
Reference studied: a press card grid from another care-software company (six cards, supplied by the owner as a screenshot).
Used by: the cards on `/press` and the "More press releases" row on each release page. Every current and future release gets its thumbnail from this one template.

## 1. What the reference does (anatomy)

Each card, at about 388 px wide, is built from the same pieces in the same places:

| Piece | Where | What it is |
|---|---|---|
| Card shell | outer | Very pale grey-blue tile, large radius (about 28 px), 8 px padding, so the thumbnail sits inside a frame |
| Thumbnail | inside the shell | About 372 x 200 px (roughly 16:9), radius about 20 px (the outer radius minus the padding, so the corners are concentric) |
| Background | thumbnail | Deep navy running to royal blue. One colour family, no border, no shadow |
| Logo | top left, always | White wordmark, same size and place on every card |
| Headline | left, from the upper third | White and aqua, two tones, 2 to 5 short lines, bold geometric sans |
| Sub-line | under the headline | Small, light, one or two lines (not on every card) |
| Art | right side | Varies: a photo of people, a mascot cropped by the edge, or a photo tinted into the navy |
| Type badge | bottom right, always | White rounded square with a line icon (bell for news, lightbulb for insight) |
| Date | under the thumbnail | Small, semibold, muted |
| Title | under the date | Large, bold, dark, up to 4 lines |
| Excerpt | under the title | Muted, two lines, cut with an ellipsis |
| Tags | pinned to the bottom | Small grey pills, bottom-aligned so cards of different heights still line up |

## 2. Why it works (the insights)

1. **One dark block on a light page is the loudest thing in the grid.** The eye lands on the thumbnails first, then drops to the title. The dark tiles also make a steady rhythm down the page, which is why six different cards still read as one set.
2. **A fixed scaffold with a variable payload.** Three things never move: the logo (top left), the text (left) and the badge (bottom right). Only the art changes. The fixed parts make every card instantly recognisable and cheap to scan. The changing art keeps the set fresh. This is the core idea of a template.
3. **Text on the left, art on the right.** People read left to right, so the headline is met first. Text sits on a solid dark area (never on a busy photo), so it is always legible. Photos are faded into the navy where they meet the text.
4. **Two-tone headline.** The accent colour carries the "who and what" (the brand and the verb); white carries the detail. A glance at the accent words alone tells the story. Accent is used on one phrase only.
5. **The thumbnail headline is not the page title.** The thumbnail holds a short poster line (about 4 to 10 words). The full title is printed underneath. Nothing is repeated at a size nobody can read, and the poster stays legible at phone width.
6. **A wordless type badge.** A bell means news and a lightbulb means insight, in the same corner every time. It gives the type of the story at a glance, and a white tile on the dark field is the one high-contrast pop.
7. **Faces and mascots create warmth.** People and a friendly character pull the eye (humans look at faces) and give a software company a personality. They are cropped by the frame, which adds energy and suggests a larger world.
8. **Restraint.** Three colours (dark, one accent, white), one type family, no borders, one soft shadow on the badge. The simplicity is what makes it feel premium.
9. **Safe margins everywhere.** About 6% of the width around the edges. Nothing touches the border, and text never meets the badge or the art.
10. **The text below follows a clear order:** date, then title, then excerpt, then tags. Recency comes first because it is news. Tags are pinned to the bottom so unequal cards still line up.

Not copied, on purpose: the type badge (insight 6), which the owner asked to remove (December 16, 2026) because the pill under the thumbnail already names the type in words and the corner is better used by a larger illustration; and the pale frame around the thumbnail. Our cards (blog, case studies) show the thumbnail bare, and consistency with our own site wins.

## 3. The CognitiveBotics template

A 16:9 poster drawn in CSS, scaled with container query units (`cqw`, 1% of the thumbnail's own width). Every size, margin and font is a `cqw` value, so the layout is the same at 335 px (a phone) as at 1200 px (a share image). Nothing is fixed in pixels.

**Layers, back to front**

1. **Surface:** the blog thumbnail's dark surface (deep teal gradient with the soft purple glow in the lower right), from the existing `SURFACE_BG`. Same colour family as the site's dark panels.
2. **Art** (right side): a mascot pose, a photo or a quiet brand mark. The mascots are sized to about 75% of the poster height (57% for the wide reading pose) and may be cropped by the bottom and right edges, so the right side is full but never reaches the text. A test keeps every pose between 55% and 80% of the poster height: below that the right side looks empty, above it the art crowds the poster (an earlier, larger setting was judged too big).
3. **Logo:** the CognitiveBotics logo, top left, 30% of the width (white on dark, colour on light).
4. **Text block:** headline and sub-line, left, 43% of the width, centred vertically between the logo and the bottom edge.

There is no type badge on the poster (an earlier version had a white icon tile in the corner; it was removed because the pill under the thumbnail already names the type in words, and the corner is better used by the art).

**Two looks (each release chooses with `theme`; dark is the default):**

| | Dark | Light |
|---|---|---|
| Surface | deep teal gradient with a soft lilac glow behind the art | one flat solid soft lilac `#f4e4f5` (a tint the blog covers use), no gradient and no glow, with a hairline edge |
| Logo | white | colour |
| Headline | white | dark teal `#10494c` |
| Accent phrase | light lilac `#f0c8f3` | brand purple `#a14da5` |
| Sub-line | `#d3eeef` | `#374151` |

**Colour (dark):** surface as above; headline white; accent phrase light lilac `#f0c8f3` (a tint of the brand purple, 4 to 1 or better on the surface); sub-line `#d3eeef`. No other colours.

**Type:** Nunito 700 for the headline (at 800 the font leaves an uneven gap after a capital W); sub-line Open Sans regular. Sentence case, never all capitals.

**Type kinds** (one default mascot pose and one label each; the label shows as a small pill beside the date on the card):

| Kind | Default art | Pill label |
|---|---|---|
| news | paper-plane mascot ("dispatch") | News |
| product | waving mascot | Product |
| event | child and parent with the mascot | Event |
| insight | reading mascot | Insight |

**Art options:** `plane`, `wave`, `reading`, `family` (the four mascot images the site already has), `photo` (a supplied image on the right, faded into the surface) and `plain` (a faint white brand mark, for releases with nothing to show). If `photo` is chosen with no image, it falls back to `plain`.

## 4. It cannot break out (guarantees)

- **Proportional by construction.** All sizes are `cqw`, so the proportions are identical at every width.
- **Headline size steps down with length.** Four size steps chosen from the number of characters, each with a line limit that fits the text zone (2, 3, 3 and 4 lines). Beyond the limit the text is cut with an ellipsis. It can never run past the zone.
- **Hard length cap.** The thumbnail headline is cut at a word boundary at 64 characters. The sub-line is cut at 80 characters and shown in two lines at most.
- **Text and art never overlap.** The text zone ends at 49.4% of the width; every mascot and photo starts at 50.5% or later (a unit test checks the numbers and a browser test checks the real positions).
- **Missing or odd data is safe.** No thumbnail data at all gives a sensible thumbnail (the release headline, kind `news`, the paper-plane mascot). A highlight phrase that is not in the headline is ignored. An unknown art value falls back to `plain`.
- **Decorative only.** The thumbnail is hidden from screen readers because the title under it says the same thing.
- **Checked by a browser test.** For every sample, including the extreme ones (very long headline, no sub-line, one long word, photo with no image), at phone and desktop widths: the logo stays inside, every visible line of text stays inside the text zone, and text never touches the logo or the art. Art may run off the bottom and right edges on purpose (the frame crops it) but never off the left or top. Both looks are tested.

## 5. How to create a thumbnail for a new release

Fill in `thumbnail` on the release (all fields optional except where marked):

| Field | What to write | Limit |
|---|---|---|
| `kind` | `news`, `product`, `event` or `insight` | one of four |
| `headline` | The poster line, not the full title | Best at 40 characters or fewer; cut at 64 |
| `highlight` | The words to colour, copied exactly from the headline | one phrase |
| `subline` | One short supporting line | cut at 80 characters |
| `art` | `plane`, `wave`, `reading`, `family`, `photo` or `plain` | default follows `kind` |
| `theme` | `dark` or `light` | default `dark` |
| `image` | Path to the photo, only for `art: photo` | landscape, faces in the right half |

Do: write the headline as a short claim with a verb ("Weekly progress summaries for therapy centres"). Put the name or the verb in `highlight`. Use sentence case.
Do not: paste the full release headline, write in capitals, use a photo with text in it (the fade will cut the words), or add a second accent colour.

## 6. Out of scope

- Exporting the thumbnail as a PNG or a social share image. The template is built from sizes that scale, so an image route (Next.js `ImageResponse`) can reuse the same values later.
- The pale frame around the thumbnail (see section 2).
