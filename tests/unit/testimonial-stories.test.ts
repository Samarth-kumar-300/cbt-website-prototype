import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { clockLabel, durationLabel, languageLabel, metaLabel, readLabel, STORIES, storyAriaLabel, storyMeta, type AudioStory, type QuoteStory, type VideoStory } from '@/lib/testimonial-stories';

const videos = STORIES.filter((s): s is VideoStory => s.kind === 'video');

describe('labels', () => {
  it('rounds durations to the nearest minute, with a floor of 1 min and seconds under a minute', () => {
    expect(durationLabel(45)).toBe('45 sec');
    expect(durationLabel(66)).toBe('1 min');
    expect(durationLabel(134)).toBe('2 min');
    expect(durationLabel(185)).toBe('3 min');
  });
  it('names the language, and the captions when the speech is not English', () => {
    expect(languageLabel('English')).toBe('English');
    expect(languageLabel('Telugu')).toBe('Telugu, English captions');
    expect(languageLabel('Tamil')).toBe('Tamil, English captions');
    expect(languageLabel('Malayalam')).toBe('Malayalam, English captions');
  });
  it('joins the card label', () => {
    const swathi = videos.find((v) => v.id === 'swathi')!;
    expect(metaLabel(swathi)).toBe('Watch · 1 min · Telugu, English captions');
  });
});

const written: QuoteStory = { kind: 'quote', id: 'q', audience: 'parent', quote: { id: 'q', name: 'Ravi', role: 'Therapist', audience: 'parent', avatar: 'boy', color: '#000000', text: 'Short one.' } };

const audio = STORIES.find((s): s is AudioStory => s.kind === 'audio')!;

describe('audio labels', () => {
  it('names a transcript, not captions, for Telugu audio', () => {
    expect(languageLabel('Telugu', 'audio')).toBe('Telugu, English transcript');
    expect(languageLabel('Telugu')).toBe('Telugu, English captions');
  });
  it('builds the meta row for every card kind', () => {
    expect(storyMeta(videos[0])).toMatch(/^Watch · /);
    expect(storyMeta(written)).toBe('Read · 10 sec');
    expect(storyMeta(audio)).toBe('Listen · 21 sec · English');
    expect(storyMeta({ ...audio, language: 'Telugu', seconds: 134 })).toBe('Listen · 2 min · Telugu, English transcript');
  });
  it('builds the aria-label for every card kind', () => {
    expect(storyAriaLabel(videos.find((v) => v.id === 'swathi')!)).toBe('Watch Swathi, Parent, 1 min');
    expect(storyAriaLabel(written)).toBe('Read Ravi, Therapist');
    expect(storyAriaLabel(audio)).toBe('Listen to Sample voice 1, Parent, 21 sec');
  });
});

describe('clockLabel', () => {
  it('writes m:ss with a padded seconds field', () => {
    expect(clockLabel(0)).toBe('0:00');
    expect(clockLabel(9)).toBe('0:09');
    expect(clockLabel(21)).toBe('0:21');
    expect(clockLabel(60)).toBe('1:00');
    expect(clockLabel(125.9)).toBe('2:05');
    expect(clockLabel(-3)).toBe('0:00');
  });
});

describe('readLabel', () => {
  it('floors at 10 sec and rounds up to the next 5 sec', () => {
    expect(readLabel('Short one.')).toBe('Read · 10 sec');
    expect(readLabel(Array(33).fill('word').join(' '))).toBe('Read · 10 sec');
    expect(readLabel(Array(34).fill('word').join(' '))).toBe('Read · 15 sec');
    expect(readLabel(Array(50).fill('word').join(' '))).toBe('Read · 20 sec');
  });
});

describe('STORIES', () => {
  it('has no group label and gives the lead a plain headline', () => {
    for (const v of videos) expect('group' in v, v.id).toBe(false);
    const lead = videos.find((v) => v.lead)!;
    expect([lead.name, lead.role, lead.headline]).toEqual(['Several parents', 'Families using the app', 'Parents on using the app']);
  });
  it('holds exactly 3 audio stories, all parent samples with their recordings and transcripts', () => {
    const audio = STORIES.filter((s): s is AudioStory => s.kind === 'audio');
    expect(audio.map((a) => [a.id, a.name, a.role, a.audience, a.language, a.seconds, a.sample, a.src])).toEqual([
      ['sample-voice-1', 'Sample voice 1', 'Parent', 'parent', 'English', 21, true, '/media/testimonials/sample-voice-1.m4a'],
      ['sample-voice-2', 'Sample voice 2', 'Parent', 'parent', 'English', 27, true, '/media/testimonials/sample-voice-2.m4a'],
      ['sample-voice-3', 'Sample voice 3', 'Parent', 'parent', 'English', 10, true, '/media/testimonials/sample-voice-3.m4a'],
    ]);
    for (const a of audio) expect(a.transcript?.length, a.id).toBeGreaterThan(50);
    expect(audio[0].transcript).toMatch(/^This is a sample recording, added so you can see how a voice note will look on this page\./);
    expect(audio[2].transcript).toBe('A third sample, to show how a short clip looks in the list. It is only a few seconds long, so the bar fills quickly and the time on the right stays small.');
  });
  it('has unique ids', () => {
    expect(new Set(STORIES.map((s) => s.id)).size).toBe(STORIES.length);
  });
  it('holds 13 parent video and written stories (the reel leads) plus 3 audio, 6 therapist and 3 school stories', () => {
    const n = (a: string, audio = false) => STORIES.filter((s) => s.audience === a && (s.kind === 'audio') === audio).length;
    expect([n('parent'), n('parent', true), n('therapist'), n('school')]).toEqual([13, 3, 6, 3]);
  });
  it('orders Parents with the new videos before the voice notes, Therapists with Aneesha then Sahara NGO last, and Abhila under Schools', () => {
    const ids = (a: string) => STORIES.filter((s) => s.audience === a).map((s) => s.id);
    expect(ids('parent')).toEqual([
      'parent-reel', 'swathi', 'hanish-nandan', 'ruby-anuradha', 'pavani', 'tejaswi', 'chandrayya', 'mounila',
      'sophia-mother', 'sophia', 'priyanka', 'dhanvin-parent', 'harish-parent',
      'sample-voice-1', 'sample-voice-2', 'sample-voice-3',
    ]);
    expect(ids('therapist')).toEqual(['ram-kumar', 'sravan-reddy', 'chandrashekhar', 'ruby-centre-head', 'aneesha', 'sahara-ngo']);
    expect(ids('school')).toEqual(['ram-kamal', 'abhila', 'shama-lakhani']);
  });
  it('puts the Sahara NGO before and after clip under Therapists, as a 116 second video', () => {
    const sahara = videos.find((v) => v.id === 'sahara-ngo')!;
    expect([sahara.audience, sahara.name, sahara.seconds]).toEqual(['therapist', 'Sahara NGO', 116]);
  });
  it('names the unnamed parent videos by whose mother is speaking, and Sophia by her own name', () => {
    const by = (id: string) => videos.find((v) => v.id === id)!;
    expect(['sophia-mother', 'dhanvin-parent', 'harish-parent'].map((id) => by(id).name)).toEqual(['Sophia’s mother', 'Dhanvin’s mother', 'Harish’s mother']);
    expect([by('sophia').name, by('sophia').role]).toEqual(['Sophia', 'Shares her own story']);
    expect(by('priyanka').name).toBe('Priyanka');
    expect([by('aneesha').language, by('abhila').language]).toEqual(['Malayalam', 'Tamil']);
    expect([by('sophia-mother').seconds, by('sophia').seconds, by('priyanka').seconds, by('dhanvin-parent').seconds, by('harish-parent').seconds, by('abhila').seconds, by('aneesha').seconds]).toEqual([98, 18, 97, 80, 89, 127, 105]);
  });
  it('puts Shama Lakhani third under Schools, as a 76 second English video with its file and poster', () => {
    const shama = videos.find((v) => v.id === 'shama-lakhani')!;
    expect([shama.audience, shama.name, shama.role, shama.seconds, shama.language]).toEqual(['school', 'Shama Lakhani', 'Senior rehabilitation specialist and special educator', 76, 'English']);
    expect(metaLabel(shama)).toBe('Watch · 1 min · English');
    expect(existsSync(`public${shama.src}`)).toBe(true);
  });
  it('shows each person once: Pavani is a video, not a second written quote', () => {
    expect(STORIES.filter((s) => s.kind === 'quote' && s.id === 'pavani')).toHaveLength(0);
    expect(videos.some((v) => v.id === 'pavani')).toBe(true);
  });
  it('has a committed poster for every video', () => {
    for (const v of videos) expect(existsSync(`public${v.poster}`), v.id).toBe(true);
  });
  it('keeps pull quotes to 25 words or fewer', () => {
    for (const v of videos) if (v.pullQuote) expect(v.pullQuote.split(/\s+/).length, v.id).toBeLessThanOrEqual(25);
  });
  it('has exactly one lead, and it is the parent reel', () => {
    const leads = videos.filter((v) => v.lead);
    expect(leads.map((v) => v.id)).toEqual(['parent-reel']);
  });
});
