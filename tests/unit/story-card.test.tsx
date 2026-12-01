import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoryCard } from '@/components/pages/testimonials/StoryCard';
import { sampleAudio, sampleQuote, sampleVideo } from '@/components/pages/testimonials/kit-fixtures';
import { STORIES, type CardStory, type VideoStory } from '@/lib/testimonial-stories';

const play = vi.spyOn(HTMLMediaElement.prototype, 'play');
const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause');

beforeEach(() => {
  play.mockImplementation(() => Promise.resolve());
  pause.mockImplementation(() => undefined);
});

afterEach(() => {
  cleanup();
  document.body.style.overflow = '';
  play.mockClear();
  pause.mockClear();
});

const swathi = STORIES.find((s) => s.id === 'swathi') as VideoStory;
const ramKamal = STORIES.find((s) => s.id === 'ram-kamal') as VideoStory;
const video = sampleVideo(1, { name: 'Vera', role: 'Parent', seconds: 130, language: 'Telugu' });
const written = sampleQuote(1, { name: 'Maya', role: 'Parent', text: 'A short quote.' });
const audio = sampleAudio(1, { name: 'Asha', role: 'Parent', seconds: 21, language: 'English', transcript: 'The words that were spoken.', sample: true });
const cards: [string, CardStory, string, string][] = [
  ['video', video, 'Watch Vera, Parent, 2 min', 'Watch · 2 min · Telugu, English captions'],
  ['written', written, 'Read Maya, Parent', 'Read · 10 sec'],
  ['audio', audio, 'Listen to Asha, Parent, 21 sec', 'Listen · 21 sec · English'],
];

describe('StoryCard anatomy', () => {
  it.each(cards)('a %s card has an aria-label, a media zone, name, role and meta row', (_kind, story, label, meta) => {
    render(<StoryCard story={story} />);
    const button = screen.getByRole('button', { name: label });
    // A video plays inside its card, so the card is a container and the picture is the play button. The others open a dialog.
    const card = _kind === 'video' ? button.closest('[data-story-card]')! : button;
    if (_kind === 'video') expect(button).not.toHaveAttribute('aria-haspopup');
    else expect(button).toHaveAttribute('aria-haspopup', 'dialog');
    // The same three slots, in the same order, on every card.
    const [media, body] = [card.children[0], card.children[1]];
    expect(media.querySelector('.aspect-video')).not.toBeNull();
    expect([...body.children].map((c) => c.getAttribute('data-slot'))).toEqual(['name', 'role', 'meta']);
    expect(body.children[0]).toHaveTextContent(/Vera|Maya|Asha/);
    expect(body.children[2]).toHaveTextContent(meta);
    expect(body.children[2].className).toContain('border-t');
  });
  it('gives the role a two-line slot, so a short role keeps the space', () => {
    render(<StoryCard story={written} />);
    expect(screen.getByText('Parent').className).toContain('min-h-[42px]');
    expect(screen.getByText('Parent').className).toContain('line-clamp-2');
  });
  it('shows no pull quote and no headline in a grid card', () => {
    render(<StoryCard story={swathi} />);
    expect(screen.queryByText(/After playing the game/)).toBeNull();
    cleanup();
    render(<StoryCard story={ramKamal} />);
    expect(screen.queryByText(ramKamal.headline!)).toBeNull();
  });
  it('shows the headline in the featured slot, for video only', () => {
    render(<StoryCard story={ramKamal} featured />);
    expect(screen.getByText(ramKamal.headline!)).toBeInTheDocument();
  });
  it('draws the video poster, and loads no video until pressed', () => {
    render(<StoryCard story={video} />);
    expect(document.querySelector('img')).not.toBeNull();
    expect(document.querySelector('video')).toBeNull();
  });
  it('puts the quote itself on the written card, cut at 5 lines', () => {
    render(<StoryCard story={written} />);
    const text = screen.getByText('A short quote.');
    expect(text.className).toContain('line-clamp-5');
    expect(screen.queryByRole('button', { name: /Read more/ })).toBeNull();
  });
});

describe('StoryCard audio', () => {
  it('draws a tinted panel with decorative bars and the play badge, and no picture of a person', () => {
    const { container } = render(<StoryCard story={audio} />);
    const media = screen.getByRole('button').children[0];
    expect(media.querySelector('.aspect-video')).not.toBeNull();
    const bars = media.querySelectorAll('[aria-hidden="true"] > span');
    expect(bars.length).toBeGreaterThan(5);
    expect(media.querySelector('svg')).not.toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('video')).toBeNull();
    expect(container.querySelector('audio')).toBeNull();
    expect(container.querySelector('[class*="animate-"]')).toBeNull();
  });
  it('shows the Sample tag after the name for a sample, and no tag for a real clip', () => {
    const { unmount } = render(<StoryCard story={audio} />);
    expect(screen.getByText('Sample')).toBeInTheDocument();
    expect(screen.getByText('Asha').closest('[data-slot="name"]')).toContainElement(screen.getByText('Sample'));
    unmount();
    render(<StoryCard story={{ ...audio, sample: undefined }} />);
    expect(screen.queryByText('Sample')).toBeNull();
  });
  it('gives the name, role and meta the same lines as a video card', () => {
    render(<StoryCard story={audio} />);
    const name = screen.getByText('Asha');
    expect(name.className).toContain('truncate');
    expect(name.parentElement!.className).toContain('min-w-0');
    expect(screen.getByText('Parent').className).toContain('min-h-[42px]');
    expect(screen.getByText('Listen · 21 sec · English').className).toContain('min-h-[44px]');
  });
  it('names a Telugu clip with a transcript in the meta row', () => {
    render(<StoryCard story={{ ...audio, language: 'Telugu' }} />);
    expect(screen.getByRole('button', { name: 'Listen to Asha, Parent, 21 sec' })).toHaveTextContent('Listen · 21 sec · Telugu, English transcript');
  });
  it('loads and plays nothing until pressed', () => {
    render(<StoryCard story={audio} />);
    expect(document.querySelector('audio')).toBeNull();
    expect(play).not.toHaveBeenCalled();
  });
  it('opens the viewer with the audio element, starts it, and shows the transcript disclosure', async () => {
    const user = userEvent.setup();
    render(<StoryCard story={audio} />);
    const card = screen.getByRole('button', { name: 'Listen to Asha, Parent, 21 sec' });
    await user.click(card);
    const dialog = screen.getByRole('dialog', { name: 'Asha, Parent' });
    const el = dialog.querySelector('audio')!;
    expect(el).toHaveAttribute('src', audio.src);
    expect(el).toHaveAttribute('controls');
    expect(play).toHaveBeenCalledTimes(1);
    expect(play.mock.contexts).toContain(el);
    expect(within(dialog).getByRole('button', { name: 'Transcript' })).toHaveAttribute('aria-expanded', 'false');
    expect(within(dialog).getByText('The words that were spoken.')).not.toBeVisible();
    await user.click(within(dialog).getByRole('button', { name: 'Transcript' }));
    expect(within(dialog).getByText('The words that were spoken.')).toBeVisible();
  });
  it('has no transcript disclosure when the story has no transcript', async () => {
    const user = userEvent.setup();
    render(<StoryCard story={{ ...audio, transcript: undefined }} />);
    await user.click(screen.getByRole('button', { name: /^Listen to Asha/ }));
    expect(screen.getByRole('dialog').querySelector('audio')).not.toBeNull();
    expect(screen.queryByRole('button', { name: 'Transcript' })).toBeNull();
  });
  it('pauses the audio when the viewer closes, and returns focus to the card', async () => {
    const user = userEvent.setup();
    render(<StoryCard story={audio} />);
    const card = screen.getByRole('button', { name: /^Listen to Asha/ });
    await user.click(card);
    const el = screen.getByRole('dialog').querySelector('audio')!;
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(pause.mock.contexts).toContain(el);
    expect(card).toHaveFocus();
  });
  it('pauses the audio when closed from the close button and from the backdrop', async () => {
    const user = userEvent.setup();
    render(<StoryCard story={audio} />);
    await user.click(screen.getByRole('button', { name: /^Listen to Asha/ }));
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(screen.getByRole('button', { name: /^Listen to Asha/ }));
    fireEvent.mouseDown(screen.getByRole('dialog').parentElement!);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(pause).toHaveBeenCalledTimes(2);
  });
  it('says so in plain words when the file fails to load', async () => {
    const user = userEvent.setup();
    render(<StoryCard story={audio} />);
    await user.click(screen.getByRole('button', { name: /^Listen to Asha/ }));
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent.error(screen.getByRole('dialog').querySelector('audio')!);
    expect(screen.getByRole('alert')).toHaveTextContent('This audio isn’t loading. Check your connection and try again.');
  });
  it('keeps one dialog open at a time, so an audio card cannot be opened behind another', async () => {
    const user = userEvent.setup();
    render(
      <>
        <StoryCard story={audio} />
        <StoryCard story={{ ...audio, id: 'sample-voice-2', name: 'Bala' }} />
      </>,
    );
    await user.click(screen.getByRole('button', { name: /^Listen to Asha/ }));
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(document.body.firstElementChild).toHaveProperty('inert', true);
    await user.keyboard('{Escape}');
    expect(document.body.firstElementChild).toHaveProperty('inert', false);
  });
});

describe('StoryCard viewer', () => {
  it('plays a video in its own card, with no dialog, and stop returns the poster', async () => {
    const user = userEvent.setup();
    render(<StoryCard story={swathi} />);
    await user.click(screen.getByRole('button', { name: /^Watch Swathi/ }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.querySelector('video')).toHaveAttribute('src', swathi.src);
    expect(screen.queryByRole('button', { name: 'Close video' })).toBeNull();
    expect(screen.getByRole('button', { name: /^Playback speed 1x/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mute' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Full screen' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Playback speed/ }));
    expect(screen.getByRole('button', { name: /^Playback speed 1.25x/ })).toBeInTheDocument();
  });
  it('opens a written story with the full quote, the name and the role, and Escape returns focus', async () => {
    const long = sampleQuote(2, { name: 'Maya', role: 'Parent', text: 'word '.repeat(80).trim() });
    const user = userEvent.setup();
    render(<StoryCard story={long} />);
    const card = screen.getByRole('button', { name: 'Read Maya, Parent' });
    await user.click(card);
    const dialog = screen.getByRole('dialog', { name: 'Maya, Parent' });
    expect(dialog.querySelector('blockquote')).toHaveTextContent(long.quote.text);
    expect(within(dialog).getByText('Parent')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(card).toHaveFocus();
  });
  it('closes from the close button and from the backdrop', async () => {
    const user = userEvent.setup();
    render(<StoryCard story={written} />);
    const card = screen.getByRole('button', { name: /^Read / });
    await user.click(card);
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(card).toHaveFocus();
    await user.click(card);
    fireEvent.mouseDown(screen.getByRole('dialog').parentElement!);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('keeps the dialog panel within the screen so the close button stays on screen in landscape', async () => {
    const user = userEvent.setup();
    render(<StoryCard story={written} />);
    await user.click(screen.getByRole('button', { name: /^Read / }));
    expect(screen.getByRole('dialog').innerHTML).toContain('max-h-[calc(100svh-96px)]');
  });
  it('does not make the page inert when a video plays, since there is no dialog', async () => {
    const user = userEvent.setup();
    render(
      <>
        <StoryCard story={video} />
        <StoryCard story={written} />
      </>,
    );
    await user.click(screen.getByRole('button', { name: /^Watch Vera/ }));
    expect(Boolean((document.body.firstElementChild as HTMLElement & { inert?: boolean }).inert)).toBe(false);
    await user.click(screen.getByRole('button', { name: /^Read / }));
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });
});
