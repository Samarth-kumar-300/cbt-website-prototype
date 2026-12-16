# Press release templates: wire and video

Both formats use one template. The page is text only: no cards, panels, buttons, icons or stat strips.
The only difference is the side column: a wire release shows the quote, a video release shows the video above the quote.

Set the format with `format: 'wire' | 'video'` on the release in `components/pages/press/content.ts`.

## Reading order (both formats)

| # | Part | Where | Notes |
|---|---|---|---|
| 1 | Banner: breadcrumb, notice pill, date, headline, subheadline | Full-width gradient banner | Text only. Headline under 100 characters |
| 2 | Dateline and lead paragraph | Main column | Lead is 25 to 50 words |
| 3 | Body section 1: heading, optional intro, subheadings with a paragraph or bullets | Main column | Dates inside bullets, written Month day, year |
| 4 | Quote (and the video, for a video release) | Side column | Sits beside body section 1 and next steps on desktop. On a phone it comes after body section 1 |
| 5 | Body section 2: next steps and availability, 1 or 2 text links | Main column | Link labels 24 characters or fewer |
| 6 | About CognitiveBotics | Main column | Shared boilerplate, 75 to 100 words |
| 7 | Media contact: name, title, email, phone | Main column | Plain lines with mailto and tel links |

Nothing follows the media contact. There is no "More press releases" row and no closing call-to-action.

## Wire release

Desktop (1440 px):

```
+--------------------------------------------------------------+
| Press releases / News                                        |
| [For immediate release]  December 10, 2026                   |
| Headline                                                     |
| Subheadline                                                  |
+--------------------------------------------------------------+
| Dateline - lead paragraph             |   "                  |
|                                       |   Quote text         |
| Body 1 heading                        |   Name               |
|   intro                               |   Title at Org       |
|   Subheading                          |                      |
|     paragraph or bullets              |   (sticky)           |
|                                       |                      |
| Next steps heading                    |                      |
|   paragraphs                          |                      |
|   text link                           |                      |
| About CognitiveBotics                 |                      |
| Media contact                         |                      |
+--------------------------------------------------------------+
```

Phone (375 px), one column: banner, lead, body 1, quote, next steps, About, media contact.

## Video release

Same template. The video sits at the top of the side column, with a plain caption under it, then the quote.

```
|  main column (as above)               |   [ video player ]   |
|                                       |   caption            |
|                                       |                      |
|                                       |   "                  |
|                                       |   Quote text         |
|                                       |   Name               |
|                                       |   Title at Org       |
```

Phone: banner, lead, body 1, video, quote, next steps, About, media contact.

## Fields

| Field | Wire | Video |
|---|---|---|
| `format` | `'wire'` | `'video'` |
| `video` | leave out | required: `src` (a `/media/...` path, mp4 or webm), `title`, `caption`, optional `poster` |
| `quote` | required | required |
| everything else | same | same |

## Rules

- Copy follows the CBT grammar guide: sentence case, dates as Month day, year, times as 12-hour with lowercase am or pm.
- The video uses the browser player. Add captions or a transcript for real releases.
- Tests (`tests/unit/press-*.test.*`, `tests/e2e/press.spec.ts`) enforce the structure, the text-only rule and the format fields.
