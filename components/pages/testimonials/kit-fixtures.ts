import type { AudioStory, QuoteStory, Story, VideoStory } from '@/lib/testimonial-stories';

/**
 * Sample stories for /kit/testimonials only. They exist to prove the card grid holds for any number and any mix
 * of stories, audio included. Nothing here is imported by the real page, and none of it is in STORIES.
 */

const POSTERS = ['chandrayya', 'parent-reel', 'pavani', 'ram-kumar', 'sravan-reddy', 'swathi'];
const AVATARS = ['boy', 'chandrashekhar', 'girl-cotton', 'girl-headband', 'mother', 'mounila', 'pavani', 'tejaswi'];
const COLORS = ['#a85923', '#4ca154', '#2d679c', '#a95fb5'];
const SHORT_QUOTES = [
  'The games gave him something to look forward to every evening.',
  'She now asks for her practice time on her own, and she stays with each activity until it is done.',
  'We use it between sessions, so the work carries on at home. The reports help us see where to focus next, and we share them with her therapist each week.',
];

const AUDIENCE = 'parent' as const;

export const sampleVideo = (n: number, o: Partial<VideoStory> = {}): VideoStory => {
  const poster = POSTERS[n % POSTERS.length];
  return {
    kind: 'video',
    id: `sample-video-${n}`,
    audience: AUDIENCE,
    name: `Sample parent ${n}`,
    role: 'Parent',
    src: '/media/testimonials/sample-missing.mp4',
    poster: `/images/testimonials/${poster}.webp`,
    alt: `Sample video ${n}`,
    seconds: 40 + ((n * 37) % 150),
    language: n % 2 === 0 ? 'Telugu' : 'English',
    ...o,
  };
};

export const sampleAudio = (n: number, o: Partial<AudioStory> = {}): AudioStory => ({
  kind: 'audio',
  id: `sample-audio-${n}`,
  audience: AUDIENCE,
  name: `Sample voice ${n}`,
  role: 'Parent',
  // Nothing is served here, so pressing play shows the failure message.
  src: '/media/testimonials/sample-missing.mp3',
  seconds: 30 + ((n * 23) % 90),
  language: n % 2 === 0 ? 'Telugu' : 'English',
  sample: true,
  // Every third sample has no transcript, so the row without a Transcript button is on the page too.
  ...(n % 3 === 2 ? {} : { transcript: 'This is a sample transcript. It stands in for the words spoken in the recording. '.repeat(3).trim() }),
  ...o,
});

export const sampleQuote = (n: number, o: { text?: string; name?: string; role?: string } = {}): QuoteStory => ({
  kind: 'quote',
  id: `sample-quote-${n}`,
  audience: AUDIENCE,
  quote: {
    id: `sample-quote-${n}`,
    name: o.name ?? `Sample reader ${n}`,
    role: o.role ?? 'Parent',
    audience: AUDIENCE,
    avatar: AVATARS[n % AVATARS.length],
    color: COLORS[n % COLORS.length],
    text: o.text ?? SHORT_QUOTES[n % SHORT_QUOTES.length],
  },
});

/** n stories cycling video, audio, written. `lead` flags the first one as featured. */
export function mixed(n: number, lead: boolean): Story[] {
  return Array.from({ length: n }, (_, i) => {
    const kind = i % 3;
    const story = kind === 0 ? sampleVideo(i) : kind === 1 ? sampleAudio(i) : sampleQuote(i);
    return i === 0 && lead ? { ...story, lead: true } : story;
  });
}

const LONG_NAME = 'Dr. Priyadarshini Venkatasubramanian Raghunathan-Krishnamurthy';
const LONG_ROLE = 'Head of Early Intervention and Developmental Pediatrics, Sample Institute for Child Development and Rehabilitation, Hyderabad';
const LONG_QUOTE = `${SHORT_QUOTES[2]} `.repeat(8).trim();

export const SAMPLE_SETS: readonly { id: string; title: string; stories: Story[] }[] = [
  { id: 'one', title: 'Sample a: 1 story', stories: [sampleVideo(0)] },
  { id: 'two', title: 'Sample b: 3 stories, one of each kind', stories: [sampleVideo(0), sampleQuote(1), sampleAudio(2)] },
  { id: 'five', title: 'Sample c: 5 mixed stories, one featured', stories: mixed(5, true) },
  { id: 'thirteen', title: 'Sample d: 13 mixed stories', stories: mixed(13, false) },
  { id: 'twenty-five', title: 'Sample e: 25 mixed stories, one featured', stories: mixed(25, true) },
  {
    id: 'long',
    title: 'Sample f: very long names, roles and quote',
    stories: [
      sampleVideo(0, { name: LONG_NAME, role: LONG_ROLE }),
      sampleAudio(1, { name: LONG_NAME, role: LONG_ROLE }),
      sampleAudio(2, { name: LONG_NAME, role: LONG_ROLE }),
      sampleQuote(3, { name: LONG_NAME, role: LONG_ROLE }),
      sampleQuote(4, { text: LONG_QUOTE }),
    ],
  },
  { id: 'voices', title: 'Sample g: 8 audio stories, no video or written', stories: Array.from({ length: 8 }, (_, i) => sampleAudio(i + 1)) },
];
