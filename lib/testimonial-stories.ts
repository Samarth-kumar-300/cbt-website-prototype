import { TESTIMONIALS, VIDEO_TESTIMONIAL, type Testimonial } from '@/lib/testimonials';

export type Audience = Testimonial['audience'];

/**
 * Where the transcoded 720p files are served from. They live in public/media/testimonials (gitignored)
 * until they are uploaded to the media bucket. When they are, change this one constant.
 */
export const TESTIMONIAL_MEDIA_BASE = '/media/testimonials';

type StoryBase = {
  readonly id: string;
  readonly audience: Audience;
  /** Marks the story to feature above its block's grid. The first flagged story in a block is the one shown. */
  readonly lead?: boolean;
};


export type VideoStory = StoryBase & {
  readonly kind: 'video';
  readonly name: string;
  readonly role: string;
  readonly src: string;
  readonly poster: string;
  readonly alt: string;
  readonly seconds: number;
  readonly language: 'English' | 'Telugu' | 'Tamil' | 'Malayalam';
  /** The video's topic. Shown in the featured slot only. */
  readonly headline?: string;
  /** A verbatim line from the video's captions. The grid no longer shows it; the viewer may use it later. */
  readonly pullQuote?: string;
  /** Draws the card's picture as a tinted panel with a logo and the play badge, in place of the poster. The poster stays for the player. */
  readonly panel?: { readonly logo: string; readonly logoAlt: string };
};

export type AudioStory = StoryBase & {
  readonly kind: 'audio';
  readonly name: string;
  readonly role: string;
  readonly src: string;
  readonly seconds: number;
  readonly language: 'English' | 'Telugu' | 'Tamil' | 'Malayalam';
  /** The words spoken. For a clip that is not in English, the original and an English version. Shown under the player in the viewer. */
  readonly transcript?: string;
  /** A placeholder recording, shown with a Sample tag on its card. Delete the story when a real clip replaces it. */
  readonly sample?: boolean;
};

/** Every story draws as a card in the grid. Audio cards open the viewer, which holds the player. */
export type CardStory = VideoStory | QuoteStory | AudioStory;

export type QuoteStory = StoryBase & {
  readonly kind: 'quote';
  readonly quote: Testimonial;
};

export type Story = VideoStory | AudioStory | QuoteStory;

export function durationLabel(seconds: number): string {
  if (seconds < 60) return `${seconds} sec`;
  return `${Math.max(1, Math.round(seconds / 60))} min`;
}

/** The language, and what carries the English for someone who does not speak it: captions on video, a transcript on audio. */
export function languageLabel(language: VideoStory['language'], kind: 'video' | 'audio' = 'video'): string {
  if (language === 'English') return 'English';
  return `${language}, English ${kind === 'audio' ? 'transcript' : 'captions'}`;
}

export function metaLabel(story: VideoStory): string {
  return `Watch · ${durationLabel(story.seconds)} · ${languageLabel(story.language)}`;
}

/** A time on a player, as m:ss. */
export function clockLabel(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** How long a written story takes to read, at about 3.3 words a second, rounded up to the next 5 seconds (10 at the least). */
export function readLabel(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const seconds = Math.max(10, Math.ceil(words / 3.3 / 5) * 5);
  return `Read · ${seconds} sec`;
}

export function storyName(story: Story): string {
  return story.kind === 'quote' ? story.quote.name : story.name;
}

export function storyRole(story: Story): string {
  return story.kind === 'quote' ? story.quote.role : story.role;
}

export function audioMetaLabel(story: AudioStory): string {
  return `Listen · ${durationLabel(story.seconds)} · ${languageLabel(story.language, 'audio')}`;
}

/** The line under the person on a card: what pressing it does, how long it takes, and in what language. */
export function storyMeta(story: CardStory): string {
  if (story.kind === 'quote') return readLabel(story.quote.text);
  if (story.kind === 'audio') return audioMetaLabel(story);
  return metaLabel(story);
}

/** The accessible name of a card. The dialog it opens is titled "{name}, {role}". */
export function storyAriaLabel(story: CardStory): string {
  const who = `${storyName(story)}, ${storyRole(story)}`;
  if (story.kind === 'video') return `Watch ${who}, ${durationLabel(story.seconds)}`;
  if (story.kind === 'audio') return `Listen to ${who}, ${durationLabel(story.seconds)}`;
  return `Read ${who}`;
}

const local = (id: string, o: Omit<VideoStory, 'kind' | 'src' | 'poster' | 'alt'>): VideoStory => ({
  kind: 'video',
  src: `${TESTIMONIAL_MEDIA_BASE}/${id}.mp4`,
  poster: `/images/testimonials/${id}.webp`,
  alt: `${o.name}, ${o.role}, in a testimonial video`,
  ...o,
});

const quote = (id: string): QuoteStory => {
  const q = TESTIMONIALS.find((t) => t.id === id);
  if (!q) throw new Error(`No testimonial with id ${id}`);
  return { kind: 'quote', id, audience: q.audience, quote: q };
};

const sampleVoice = (n: number, seconds: number, transcript: string): AudioStory => ({
  kind: 'audio',
  id: `sample-voice-${n}`,
  audience: 'parent',
  name: `Sample voice ${n}`,
  role: 'Parent',
  src: `${TESTIMONIAL_MEDIA_BASE}/sample-voice-${n}.m4a`,
  seconds,
  language: 'English',
  sample: true,
  transcript,
});

/** Source order. The page groups each audience by format: video, then written, then audio (see buildSections). */
export const STORIES: readonly Story[] = [
  // Parents
  local('parent-reel', { id: 'parent-reel', audience: 'parent', name: 'Several parents', role: 'Families using the app', seconds: 123, language: 'Telugu', lead: true, headline: 'Parents on using the app' }),
  local('swathi', { id: 'swathi', audience: 'parent', name: 'Swathi', role: 'Parent', seconds: 66, language: 'Telugu', pullQuote: 'After playing the game, he remembers it.' }),
  local('hanish-nandan', { id: 'hanish-nandan', audience: 'parent', name: 'Hanish Nandan’s mother', role: 'Parent', seconds: 44, language: 'English' }),
  local('ruby-anuradha', { id: 'ruby-anuradha', audience: 'parent', name: 'Ruby Anuradha', role: 'Parent', seconds: 128, language: 'English' }),
  local('pavani', { id: 'pavani', audience: 'parent', name: 'Pavani', role: 'Parent', seconds: 134, language: 'Telugu', pullQuote: 'We have noticed many positive changes.' }),
  quote('tejaswi'),
  local('chandrayya', { id: 'chandrayya', audience: 'parent', name: 'Chandrayya', role: 'Parent', seconds: 72, language: 'Telugu' }),
  quote('mounila'),
  local('sophia-mother', { id: 'sophia-mother', audience: 'parent', name: 'Sophia’s mother', role: 'Parent', seconds: 98, language: 'English' }),
  local('sophia', { id: 'sophia', audience: 'parent', name: 'Sophia', role: 'Shares her own story', seconds: 18, language: 'English' }),
  local('priyanka', { id: 'priyanka', audience: 'parent', name: 'Priyanka', role: 'Parent', seconds: 97, language: 'English' }),
  local('dhanvin-parent', { id: 'dhanvin-parent', audience: 'parent', name: 'Dhanvin’s mother', role: 'Parent', seconds: 80, language: 'Telugu' }),
  local('harish-parent', { id: 'harish-parent', audience: 'parent', name: 'Harish’s mother', role: 'Parent', seconds: 89, language: 'Telugu' }),
  // Samples. Delete these three stories and public/media/testimonials/sample-voice-*.m4a when real clips arrive.
  sampleVoice(1, 21, 'This is a sample recording, added so you can see how a voice note will look on this page. When a parent shares a real voice note, you will hear it here, in their own voice. The transcript sits below the player, so you can read along or skip the audio altogether. Press play to hear this sample, and use the bar to move around.'),
  sampleVoice(2, 27, 'This is a second sample, a little longer than the first. Real voice notes are short, usually under a minute, and they are not edited to sound polished. That is the point. You hear a parent talk, in the language they use at home. If the clip is not in English, the transcript will show both the original and an English version. Starting another voice note pauses this one, so you only ever hear one at a time.'),
  sampleVoice(3, 10, 'A third sample, to show how a short clip looks in the list. It is only a few seconds long, so the bar fills quickly and the time on the right stays small.'),
  // Therapists and centres
  local('ram-kumar', { id: 'ram-kumar', audience: 'therapist', name: 'Dr. Major B.V. Ram Kumar', role: 'Director, NIEPID', seconds: 85, language: 'English', pullQuote: 'Early intervention is very important.' }),
  local('sravan-reddy', { id: 'sravan-reddy', audience: 'therapist', name: 'Dr. V. Sravan Reddy', role: 'Deputy Director (Admn.) Incharge, NIEPID', seconds: 93, language: 'English' }),
  quote('chandrashekhar'),
  local('aneesha', { id: 'aneesha', audience: 'therapist', name: 'Aneesha', role: 'Behaviour therapist, Resplice Child Development Centre', seconds: 105, language: 'Malayalam' }),
  local('ruby-centre-head', { id: 'ruby-centre-head', audience: 'therapist', name: 'Ruby centre head', role: 'Centre head, Ruby', seconds: 82, language: 'English' }),
  local('sahara-ngo', { id: 'sahara-ngo', audience: 'therapist', name: 'Sahara NGO', role: 'Before and after using the app', seconds: 116, language: 'English', panel: { logo: '/images/testimonials/sahara-logo.webp', logoAlt: 'Sahara logo' } }),
  // Schools
  {
    kind: 'video',
    id: VIDEO_TESTIMONIAL.id,
    audience: 'school',
    name: VIDEO_TESTIMONIAL.name,
    role: VIDEO_TESTIMONIAL.role,
    src: VIDEO_TESTIMONIAL.src,
    poster: '/images/testimonials/ram-kamal.webp',
    alt: VIDEO_TESTIMONIAL.alt,
    seconds: 185,
    language: 'English',
    headline: VIDEO_TESTIMONIAL.title,
  },
  local('abhila', { id: 'abhila', audience: 'school', name: 'Abhila', role: 'Special educator, Resplice Child Development Centre', seconds: 127, language: 'Tamil' }),
  local('shama-lakhani', { id: 'shama-lakhani', audience: 'school', name: 'Shama Lakhani', role: 'Senior rehabilitation specialist and special educator', seconds: 76, language: 'English' }),
];
