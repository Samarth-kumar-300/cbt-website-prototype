# Testimonials page: updated information architecture

Status: draft for review. Design only, no code changed.
Date: November 26, 2026
Route: `/testimonials` (exists today). Inputs: the 7 videos in `illustrations/Updated Logo – Ready to Use`, the current page, one Mobbin research pass and one web research pass.

## 1. What this page has to do

One job: a visitor asks "will this work for someone like me?" and leaves having seen or heard someone like them.

Three audiences ask three different questions.

| Audience | The question underneath | The proof that answers it |
|---|---|---|
| Parents | Will my child actually use it, and does it fit with therapy? | Another parent, in their own language, with specifics |
| Therapists and centres | Does it help continuity and caseload, and who vouches for it? | A peer at a centre, plus a recognised institution |
| Schools | Can it run in a classroom or a rollout? | An educator who has deployed it, with numbers |

Centre and school buyers also want to see what parents say, because parents are who they sell to. This matters for the layout (section 5).

## 2. What we have: the 7 videos, classified

Method: audio transcribed locally, 6 frames sampled per video plus the opening seconds of 5 of them (where the name cards appear), burned-in captions and name cards read, then checked against the site's existing data. The Telugu transcripts are machine output and are not reliable (they confused "child" and "father", for one). The classification below leans on the burned-in English captions, not the transcripts.

| File | Who is speaking | Language | Length | Category | Confidence |
|---|---|---|---|---|---|
| B.V Ram Kumar.mp4 | Dr. Major B.V. Ramkumar, Director, NIEPID Secunderabad (said in the video) | English | 1:25 | Therapist and professional (institution) | High on speaker, medium on bucket |
| SRAVAN KUMAR.mp4 | Dr. V. Sravan Reddy, Deputy Director (Admn.) Incharge, NIEPID; says he is a child psychiatrist | English | 1:33 | Therapist and professional (institution) | High. The file name says Kumar, the on-screen name says Reddy |
| Final_Ram_kamal_testimonial video.mp4 | Ram Kamal, Inclusive Education Specialist and Founder Trustee, Chakshumathi (from `lib/testimonials.ts`) | English | 3:05 | School | High. Already tagged school on the site |
| MANASA TESTIMONIALS_Pavani.mp4 | Pavani. Name card: "Parent of Ranesh". Matches her written quote on the site | Telugu, English captions | 2:14 | Parent | High |
| MANASA TESTIMONIALS_Swathi_.mp4 | Swathi. Name card: "Parent of Advaithkalyan" | Telugu, English captions | 1:06 | Parent | High |
| MANASA TESTIMONIALS_Bala vignesh.mp4 | Chandrayya. Name card: "Parent of Bala Vignesh". The file name is the child's name, not the speaker's | Telugu, English captions | 1:12 | Parent | High (name card) |
| Testimonial_collage_video_final.mp4 | At least 4 parents in one edit, including the Bala Vignesh speaker. Says "8 to 9 months" and "90% difference" | Telugu, English captions | 2:03 | Parent (compilation) | High |

Totals: 4 parent files, 2 therapist and professional, 1 school. Running time 12:38. All are video. The folder has no audio-only testimonial.

What the inventory tells us:

- Schools has one voice. Therapists and centres has two, and both are the same institution, shot in the same room.
- No practising therapist or teacher appears on camera. The closest is Dr Chandrashekhar, who exists as a written quote only.
- 4 of the 7 are in Telugu with English captions burned in.
- The files are 1.7 GB in total. Five are 4K at about 12 to 25 Mbps (100 to 585 MB each). The collage is 1080p at 2.8 Mbps (43 MB), the only one close to web-ready.

## 3. Audit of today's page

Today: a gradient header, a chip filter (All, Parents, Therapists, Schools), then a grid with the Ram Kamal video leading and 4 written quotes.

| Finding | Why it hurts |
|---|---|
| Chips over about 5 items. Therapists returns 1 quote, Schools returns 1 video | A filter with one result is a dead end. It also hides the parent proof from the centre head who came to see it |
| The only video is a founder talk. Parents, the strongest proof, are text only | The page leads with the least relatable voice for its largest audience |
| The same person can appear twice (Pavani's quote and, now, her video) | Reads as padding, and a skeptical reader notices |
| No duration, language or format on any card | The visitor cannot judge the cost of pressing play |
| The video dialog has no captions track (noted in `VideoDialog.tsx`) | Telugu content with no captions file and no transcript |
| Filter state lives in React state, not the URL | `/schools` cannot link to the schools proof |
| The launch gate counts 4 quotes against a target of 6 | With the new videos the page clears that gate, so the TODO in `lib/launch-gates.ts` can be revisited |

## 4. Research synthesis

Two agents ran: Mobbin (15 searches, static screenshots only, so no behaviour was observed) and web search (16 searches, summaries only, examples from roundup articles and not checked live). Both finished in under 2 minutes. Treat the layout evidence as established practice, not proven lift.

| # | Insight | Source | What we do with it | Confidence |
|---|---|---|---|---|
| 1 | Neither pass found a testimonial hub that mixes video and audio-only. Closest analogues: Bloomberg and Oura (video and audio in one list), WhatsApp voice notes, Spotify transcripts | Both | We are designing without a template, so section 8 includes a test | High that no direct example exists |
| 2 | Filters on a small library return 1 or 2 results. Rule of thumb: add them past about 12 items | Web (opinion level) | Sections with anchors now, chips later | Medium |
| 3 | The patterns that work show type and length before the tap: "Videos 2 mins", "Podcasts 8 mins", a play glyph with a duration | Mobbin (Oura, Ultrahuman, Bloomberg) | Every card carries format and length | Medium |
| 4 | Audio card grammar: face or avatar, waveform, duration, first line as text, transcript toggle | Mobbin (WhatsApp, Spotify) | Audio card design (section 6). Parents already know voice notes | Medium |
| 5 | Standards: transcript for audio-only (WCAG 1.2.1), captions for video (1.2.2), no auto-playing sound past 3 seconds without a control (1.4.2) | Web (W3C) | Hard requirements, not options | High |
| 6 | `preload="metadata"` still costs a request per player. Use a poster or portrait that loads the player on press | Web (web.dev) | No media request before a press | High |
| 7 | No rigorous study shows video beating text or audio. Vendor "80% lift" claims cite nothing | Web | We quote no lift anywhere, internally or on the page | High |
| 8 | Photos improve recall of testimonials (CXL eye-tracking, p = 0.0035) | Web | Every card has a consented portrait or poster of the speaker | Medium |
| 9 | Review counts stop mattering after about 5, and ratings of 4.0 to 4.7 outsell perfect ones (retail reviews, an analogue only) | Web (Northwestern) | Few strong, specific stories beat volume. No star ratings | Low to medium |
| 10 | Provider-curated success stories are discounted by skeptical parents unless they are specific | Web (inference) | Show timeframe, what changed, and "alongside therapy" | Low |
| 11 | Auto-rotating carousels hide content and fail accessibility | Both | No carousel | High |
| 12 | Consent from a parent or guardian, written and revocable. Voice still identifies a person. Atypical results are a regulatory risk | Web (GMC, CMPA, FTC) | Section 7 checklist. Not legal advice | Medium |

Judgment calls that come from our own material, not the research:

1. Sections beat chips at this size. 10 cards do not need a filter, and a centre head scrolling past the parent stories is a feature.
2. One person is one story with several renditions (video, audio, text). Pavani is one entry, not two.
3. The two NIEPID videos are one institution. Group them under its name. Counting them as two independent endorsements would overstate the proof.
4. Language is a first-class attribute. Telugu-speaking parents are the target market and the most persuasive voices we have.
5. Audio's real value here is collection and reach. A parent who will not be on camera, or who sends a WhatsApp voice note, can still give proof. Audio is also a light file for low-bandwidth families, which matters for the rural reach the NIEPID speakers describe.

## 5. Approaches considered

| | Approach | Verdict |
|---|---|---|
| A | Audience sections with one shared card system. Format is a label on the card | Recommended |
| B | One filterable grid (today's pattern, extended) | Fails at this size. Becomes right past about 12 items, so it is the phase 3 upgrade of A |
| C | Format tabs: Watch and Listen | Rejected. Visitors choose by who is speaking, not by medium. Tabs also split one person's proof across two places |

## 6. Recommended IA

### 6.1 Page map

```
/testimonials
├─ Header
│   ├─ Title and one line (existing)
│   └─ Jump bar: Parents | Therapists and centres | Schools   (anchors, sticky, no counts)
├─ Parents                       #parents
│   ├─ Lead: parent reel (2:03, several families)
│   ├─ Stories: Swathi 1:06 · Pavani 2:14 (with her written quote merged) · Chandrayya 1:12
│   ├─ Written: Tejaswi · Mounila
│   └─ Voice notes row (audio)   hidden until there are 3 clips
├─ Therapists and centres        #therapists
│   ├─ Institution group: NIEPID, Secunderabad
│   │     Dr. B.V. Ramkumar, Director 1:25 · Dr. V. Sravan Reddy, Deputy Director and child psychiatrist 1:33
│   ├─ Centre voice: Dr Chandrashekhar, Resplice (written)
│   └─ Practising therapist       slot stays empty and hidden until recorded
├─ Schools                       #schools
│   └─ Ram Kamal, Chakshumathi 3:05
├─ Next step link at the end of each section (to /parents, /therapy-centres, /schools)
└─ Closing panel: Book a demo (existing)
```

Rules that keep it honest:

- Anchors `#parents`, `#therapists`, `#schools` always exist so audience pages can deep link from day one.
- A section with fewer than 2 stories renders as a labelled group inside the neighbouring section. At launch that means Schools sits under Therapists and centres as a group, and splits out when it has 2.
- Parents first: it holds the most proof and serves the B2B buyers too. A visitor coming from `/schools` lands on `#schools` anyway.
- Inside a section the order is: the lead (longest form, strongest story), then short stories, with written quotes filling gaps beside videos so the grid never shows 3 videos then 4 quotes.

### 6.2 Why the parent reel leads

Decided by Samarth: parents trust other parents most, so the page leads with parents. The reel is the right opener for that. It is the only item with several voices, so it answers "is this one family?". At 2:03 it sits in the length range where video platforms report their best engagement (vendor data). It is the lightest file. Before featuring it, review its "90% difference" line (section 7).

### 6.3 One card system, three renditions

Every card has the same footprint and the same metadata row. Format is a label, not a layout.

| Part | Video card | Audio card | Written card |
|---|---|---|---|
| Visual | Poster of the adult speaker, play badge | Consented portrait if available, else a plain voice-only tile. Waveform and duration | Existing quote card |
| Metadata row | Watch · 2 min · Telugu, English captions | Listen · 1 min · Telugu, English transcript | Read · 30 sec |
| Identity | Name, role, place | Name, role, place | Name, role |
| Pull quote | One verbatim line | First line of the transcript | The quote |
| Play behaviour | Opens the existing dialog. Phase 1: captions are already burned into the 7 videos, no caption file or transcript yet | Plays in the card. Transcript opens below it | Existing Read more |

Phase 1 amendments (see the plan): written cards keep the existing quote card with no metadata row, because a reading time adds nothing. Pavani shows once, as a video. No place or centre name appears on cards until consent is confirmed.

Interaction rules for all media:

- Nothing loads or plays before a press. No autoplay, no auto-rotation.
- One media plays at a time. Starting another pauses the first.
- Audio uses `preload="none"`. Video shows a poster and loads on press.
- Video in the dialog on every screen size. Audio always inline.
- Transcripts for Telugu show a language switch: Telugu and English. Both are human-checked.
- Keyboard: every control reachable, focus visible, focus returns to the card on close (the dialog already does this).
- If media fails: "This video isn't loading. Try again, or read the transcript." Same wording pattern for audio.

### 6.4 Metadata every story needs

| Field | Note |
|---|---|
| Person | Name as consented, role, place |
| Audience | parent, therapist or school (existing values) |
| Renditions | Any of video, audio, text. One person, one story |
| Language and captions | Drives the card label |
| Duration | Drives the card label |
| Pull quote | Verbatim, 25 words or fewer |
| Claims reviewed | Yes or no, with who and when |
| Consent | Covers face, name, mention of the child's diagnosis. Expiry date. Revocable |

The data model today has two types (`Testimonial`, `VideoTestimonial`). The IA assumes they become one story type with renditions. That is an implementation decision for the plan stage.

### 6.5 Mobile

Single column. The jump bar scrolls horizontally and sticks. Lead first, then stories. Video opens full screen. Audio plays inline, with the transcript in an accordion. Tap targets are 44 px or more, as today.

## 7. Before anything is published

Flags from the footage. I sampled 6 frames per video, so this is a floor, not a full review.

| Item | Where | Issue |
|---|---|---|
| "CognitiveBotics App is enough, Kid will recover a lot" | Swathi, burned-in caption | Contradicts our position, which Dr. Sravan Reddy states in his video: the platform "cannot replace the human therapist". It is also an outcome promise |
| "90% difference" | Collage, caption | A quantified outcome claim from a single parent. Needs a source or a cut |
| "Validated at NIEPID", an award and its issuer | Dr. Sravan Reddy | The machine transcript garbled the award name. Verify the exact wording before it is quoted anywhere |
| "35 children, 13 showing remarkable improvement" | Ram Kamal | His own figures, from a trial at one centre. Attribute them to him, label as his observation |
| Children named on screen | Name cards in the Pavani, Swathi and Bala Vignesh videos ("Parent of Ranesh", "Parent of Advaithkalyan", "Parent of Bala Vignesh") | Each card names the child, and the captions state the diagnosis ("mild autism"). Confirm consent covers the child's first name, or re-cut the cards to read "Parent at Manasa". Page cards show the parent's name only |
| Children on screen | Collage (one face is pixelated), b-roll in others | Apply the pixelation rule to every shot. Posters use adult speakers only |
| Diagnosis on screen | "Mild autism" captions | Covered by consent wording. Confirm it |
| File name mismatch | SRAVAN KUMAR.mp4 | Fix before the name is used anywhere |

Media production checklist: transcode each file to 720p or 1080p H.264 at roughly 2 to 3 Mbps (our sources are up to 25 Mbps); export a poster; add a caption file (VTT) in each language; get a human-reviewed transcript; record consent. Hosting stays on the existing S3 bucket.

## 8. Measurement and test

Events: jump bar click, story play, 50% watched, completed, transcript opened, section next-step click, closing panel click after a play. No baseline exists, so no targets are set here.

First test, small and cheap: 5 parents and 5 centre staff. Task: "Find a story from someone like you." Compare this page against a version with Watch and Listen tabs (approach C). Pass for A: at least 4 of 5 in each group reach their own section in one move and start a story. This is a hypothesis check, since no example of a mixed hub exists.

## 9. Rollout

| Phase | Ships | Trigger |
|---|---|---|
| 1 | Sections, jump bar, 7 videos and 4 quotes as one card system, metadata row, captions on the dialog | Now. Needs transcoded files and captions |
| 2 | Voice notes row, audio card, transcript panel with language switch | 3 audio clips with consent |
| 3 | Filter chips replace the jump bar, format toggle, topic tags, play from this line, audio-only version of each video as a data saver | 12 stories |

## 10. What keeps this from reading as a template

- Organised by who is speaking and what they are answering, taken from our real inventory, not from a wall.
- Gaps are shown as gaps: no empty sections, no filler, no stock faces.
- No star ratings, no counters like "10,000 happy families", no carousel, no autoplay, no emoji, no quote marks as decoration beyond the existing card.
- Honest grouping: the NIEPID pair is one institution.
- Plain labels in sentence case: Watch, Listen, Read, "2 min", "Telugu, English captions".

## 11. Open questions

Resolved:

1. Audio testimonials are planned, not recorded. Phase 2 stands as written.
2. Speaker in the Bala Vignesh video: Chandrayya, a parent (name card). The NIEPID Director is the speaker in `B.V Ram Kumar.mp4`.
3. The parent reel leads the page.

Still open:

1. Does Chandrayya agree to be named, and does consent cover each child's first name on the name cards?
2. Is Ram Kamal's role confirmed as school, or does Chakshumathi work as a centre as well? It decides whether Schools can ever stand alone with one voice.
3. Which parents appear in the collage? Their name cards were not in the frames I sampled, so each needs a consent record.

## Revision, November 26 (card system and grid)

- One card skeleton for video and written stories: rounded 20 px shell, 1.5 px warm border, soft shadow, full row height.
- Media zone on top, always 16:9. Video: the poster and play badge. Written: a panel tinted with the quote's colour (about 10%), the avatar (72 px) and the quote mark.
- Body in one order: name and role, then the headline or pull quote (written: the quote, clamped to 4 lines with Read more), then a meta row pinned to the bottom under a hairline.
- Meta row: Watch · duration · language for video; Read · N sec for written cards (added back), from readLabel (max of 10 and words / 3.3 rounded up to 5 sec).
- Grid: 1 column below 640 px, 2 from 640 px, 3 from 1024 px. The lead card spans the full row. If the last row is short, the last card spans the remaining columns, worked out per layout by layoutSpans in sections.ts.
- A card spanning 2 or more columns lays out horizontally (media 55% left, text right); a 1-column card stays stacked. A wide written card's tint fills the card height.
- The parent reel got the headline "Parents talk about using it at home".
- The NIEPID group label was removed; the roles already say NIEPID.
- Spacing (edge to edge): hero to chips 32 px from 1024 px, 24 px below; chips to first heading 40 px, 28 px below. Section to section is unchanged.

## Revision 2, November 26 (fixed-size cards)

This replaces the earlier "last row fills" rule and the in-grid Read more. Both are gone: no card spans columns, and no text expands inside the grid.

- Four principles: (1) a card's size is a constant, whatever its type, text, position or the number of cards; (2) anything that varies happens inside fixed slots with clamps; (3) featured is a flag on a story (lead: true), not arithmetic on counts; (4) expansion happens in a viewer dialog, never in the grid.
- Card contract: one button (aria-haspopup="dialog"), a 16:9 media zone, then a body of reserved lines: name (1 line), role (2 lines reserved), meta row pinned to the bottom. No pull quote or headline in the grid. Video shows the poster and play badge; audio a tinted panel with a decorative waveform, play badge and an optional 56 px portrait; written the quote itself on its colour, cut at 5 lines. The grid uses items-start, so equal heights come from the slots, not from stretching.
- Meta row: Watch, Listen or Read, then the duration and language. The card is a container, so the row reserves a second line only when the card is under 300 px wide.
- Grid: 1 column, 2 from 640 px, 3 from 1024 px, 24 px gap, no spans. A short last row stays short and left-aligned.
- Featured: the first story with lead: true, or the only story in a block, renders above the grid at full width and is not in the grid. Horizontal from lg (media 55%, body centred), stacked below. It adds the headline (video only).
- Show more: a block's grid shows 6 cards (PAGE_SIZE). The rest sit behind a Show N more button that reveals them all, removes itself and moves focus to the first new card.
- Viewer: every card opens a dialog. Video uses VideoDialog. Audio and written use StoryDialog: audio has a player (preload none) and a Transcript disclosure when there is one; written has the full quote, name and role. The rest of the page is inert while a dialog is open, so only one can be open.
- Data: AudioStory added (no real audio yet). lead is optional on every story kind. /kit/testimonials proves the grid with 1, 2, 5, 13, 25 and long-text sample sets.

## Revision 4, November 26 (audio is a card)

This supersedes Revision 3's voice-note rows and its Listen group.

- Audio is a card, the same size as the video and written cards. It sits in the block's normal grid, counts toward the 6-card page size, and Show N more reveals it like any other card. It is never featured, and its `lead` flag is ignored.
- Audio media is a 16:9 panel tinted in one of the four quote colours (cycled by grid position so neighbours differ), with static decorative bars in a darker tint and the play badge. No portrait, no initials, nothing animates, and the bars are not a waveform of the clip.
- The body matches the other cards: name (with a Sample tag when the clip is a sample), role, and the meta row "Listen · {duration} · {language}".
- Pressing the card opens the viewer. The viewer holds the name, role, an `<audio controls>` with the story's src, and a Transcript disclosure when there is a transcript. The clip starts on open, and closing the viewer pauses it. A failed load shows the alert message. Only one viewer is open at a time.
- Removed: the Listen group, the voice-note rows (VoiceNote.tsx, ListenGroup.tsx) and their tests. Their separate paging and the in-row Transcript button went with them. Audio in a row of cards gave the same card size with less code, and one viewer for every story type.
- Sample stories: three placeholder clips (sample-voice-1 to -3) in the parents audience, flagged `sample: true`. To replace one with a real clip, add an AudioStory with: `id`, `name` and `role` (as consented), `audience`, `src` (the transcoded m4a), `seconds`, `language` ("English" or "Telugu"), `transcript` (required for non-English clips, both the original and an English version), and written consent on record. Then delete the sample entry and its file.
- Trade-off: a long run of audio clips takes grid space like any card. Show more caps it, but a block of many clips reads as a long grid of identical panels.

## Revision 5, November 26 (Schools is its own section; phone page size)

- **Schools is a top-level section, like Parents.** The earlier rule folded any audience with fewer than two stories into a neighbour. That put Schools (one story today) inside Therapists and centres. The rule is removed: every audience with stories gets its own section, heading and jump link, in the order Parents, Therapists and centres, Schools.
- **Phone page size.** Below 640 px a block's grid shows 3 cards before Show more; from 640 px it shows 6. The button reads "Show N more" for whatever is hidden at the current width. Once expanded, every card shows at every width.
