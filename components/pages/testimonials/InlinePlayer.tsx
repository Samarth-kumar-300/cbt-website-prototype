'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState, type Ref } from 'react';
import { PlayBadge } from '@/components/shared/VideoTestimonialCard';
import { clockLabel, type VideoStory } from '@/lib/testimonial-stories';

/**
 * Plays a testimonial video inside its card. Nothing covers the burned-in captions at the bottom of the picture:
 * tap the picture to pause or resume; speed and mute sit top left, full screen top right; a 6 px progress line (10 px on hover)
 * sits on the bottom edge and seeks on tap or drag.
 */

const PLAY_EVENT = 'story-video-play';

const ICON = 'text-white';
const Icon = {
  play: <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" />,
  pause: <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" />,
  stop: <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />,
  full: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />,
  exitFull: <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />,
  mute: <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4zM16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />,
  sound: <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />,
};
function Glyph({ d, size = 20 }: { d: keyof typeof Icon; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={ICON}>
      {Icon[d]}
    </svg>
  );
}

const SPEEDS = [1, 1.25, 1.5, 2] as const;
const ROUND = 'flex size-11 items-center justify-center rounded-full bg-black/55 backdrop-blur-sm hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

export function InlinePlayer({ story, featured, playRef, label }: { story: VideoStory; featured: boolean; playRef?: Ref<HTMLButtonElement>; label: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const zone = useRef<HTMLSpanElement>(null);
  const [speed, setSpeed] = useState<number>(1);
  const [fs, setFs] = useState(false);
  const [warm, setWarm] = useState(false); // video element mounted and loading behind the poster, before any click
  const [active, setActive] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(true); // true from the click until the first frame plays, and while it stalls
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [failed, setFailed] = useState(false);

  // One video at a time: starting one pauses the others.
  useEffect(() => {
    const onOther = (e: Event) => {
      if ((e as CustomEvent<string>).detail !== story.id) video.current?.pause();
    };
    window.addEventListener(PLAY_EVENT, onOther);
    return () => window.removeEventListener(PLAY_EVENT, onOther);
  }, [story.id]);

  useEffect(() => {
    const onChange = () => setFs(document.fullscreenElement === zone.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const cycleSpeed = () => {
    const next = SPEEDS[(SPEEDS.indexOf(speed as (typeof SPEEDS)[number]) + 1) % SPEEDS.length];
    setSpeed(next);
    if (video.current) video.current.playbackRate = next;
  };

  const toggleFullscreen = () => {
    const z = zone.current;
    const v = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (z?.requestFullscreen) void z.requestFullscreen().catch(() => undefined);
    else v?.webkitEnterFullscreen?.(); // iPhone Safari only fullscreens the video itself
  };

  // Start from the click itself. The element is usually already loading (see warmUp), so playback begins at once.
  const start = () => {
    setActive(true);
    const v = video.current;
    if (v) void v.play().catch(() => undefined);
  };
  const warmUp = () => setWarm(true);

  const toggle = useCallback(() => {
    const v = video.current;
    if (!v) return;
    if (v.paused) void v.play().catch(() => setFailed(true));
    else v.pause();
  }, []);

  const stop = useCallback(() => {
    video.current?.pause();
    setActive(false);
    setWarm(false);
    setPlaying(false);
    setBuffering(true);
    setTime(0);
    setFailed(false);
    setSpeed(1);
    if (document.fullscreenElement) void document.exitFullscreen();
  }, []);

  const seekTo = (e: React.PointerEvent<HTMLElement>) => {
    const v = video.current;
    if (!v || !v.duration) return;
    const r = e.currentTarget.getBoundingClientRect();
    v.currentTime = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * v.duration;
  };

  const duration = story.seconds;
  const pct = Math.min(100, (time / duration) * 100);

  const el = (
    <video
      ref={video}
      src={story.src}
      poster={story.poster}
      autoPlay={active}
      playsInline
      preload="auto"
      aria-label={label}
      onPlay={() => {
        window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: story.id }));
      }}
      onPlaying={() => {
        setPlaying(true);
        setBuffering(false);
      }}
      onWaiting={() => setBuffering(true)}
      onPause={() => setPlaying(false)}
      onEnded={stop}
      onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
      onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
      onError={() => setFailed(true)}
      onClick={toggle}
      className={`absolute inset-0 size-full cursor-pointer bg-black ${fs ? 'object-contain' : 'object-cover'}`}
    />
  );

  return (
    <span className="block w-full">
      <span ref={zone} style={fs ? { aspectRatio: 'auto' } : undefined} className="group relative block aspect-video w-full overflow-hidden bg-black">
        {warm || active ? el : null}
        {!active ? (
          <button
            ref={playRef}
            type="button"
            onClick={start}
            onPointerEnter={warmUp}
            onPointerDown={warmUp}
            onFocus={warmUp}
            aria-label={label}
            className="absolute inset-0 z-10 block size-full cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brand-teal"
          >
            <Image
              src={story.poster}
              alt=""
              width={1280}
              height={720}
              sizes={featured ? '(min-width: 1024px) 690px, 100vw' : '(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw'}
              className="size-full object-cover"
            />
            <PlayBadge />
          </button>
        ) : (
          <>
            <>
                {buffering && !failed ? (
                  <span role="status" aria-label="Loading video" className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <span className="size-12 animate-spin rounded-full border-4 border-white/40 border-t-white" />
                  </span>
                ) : null}
                {!playing && !buffering && !failed ? (
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20">
                    <span className="flex size-14 items-center justify-center rounded-full bg-[#f8f2f9] shadow-[0px_6px_20px_rgba(10,13,18,0.18)] lg:size-16">
                      <svg viewBox="0 0 24 24" width="26" height="26" className="text-content-brand-secondary"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor" /></svg>
                    </span>
                  </span>
                ) : null}
                <span className="absolute left-2 top-2 flex gap-2">
                  <button type="button" onClick={cycleSpeed} aria-label={`Playback speed ${speed}x. Press to change`} className={`${ROUND} text-[14px] font-semibold tabular-nums text-white`}>
                    {speed}x
                  </button>
                  <button type="button" onClick={() => { if (video.current) video.current.muted = !video.current.muted; }} aria-label={muted ? 'Unmute' : 'Mute'} aria-pressed={muted} className={ROUND}>
                    <Glyph d={muted ? 'mute' : 'sound'} />
                  </button>
                </span>
                <span className="absolute right-2 top-2">
                  <button type="button" onClick={toggleFullscreen} aria-label={fs ? 'Exit full screen' : 'Full screen'} className={ROUND}>
                    <Glyph d={fs ? 'exitFull' : 'full'} />
                  </button>
                </span>
                <span
                  role="slider"
                  tabIndex={0}
                  aria-label="Seek"
                  aria-valuemin={0}
                  aria-valuemax={duration}
                  aria-valuenow={Math.round(time)}
                  aria-valuetext={`${clockLabel(time)} of ${clockLabel(duration)}`}
                  onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); seekTo(e); }}
                  onPointerMove={(e) => { if (e.buttons) seekTo(e); }}
                  onKeyDown={(e) => {
                    const v = video.current;
                    if (!v) return;
                    if (e.key === 'ArrowRight') v.currentTime += 5;
                    if (e.key === 'ArrowLeft') v.currentTime -= 5;
                  }}
                  className="group/seek absolute inset-x-0 bottom-0 flex h-7 cursor-pointer touch-none items-end focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
                >
                  <span className="block h-[6px] w-full bg-white/40 transition-[height] duration-150 group-hover/seek:h-[10px] group-focus-visible/seek:h-[10px] group-active/seek:h-[10px]">
                    <span className="block h-full bg-brand-teal" style={{ width: `${pct}%` }} />
                  </span>
                </span>
            </>
            {failed ? (
              <span role="alert" className="absolute inset-x-3 bottom-3 rounded-[12px] bg-white px-4 py-3 text-[14px] leading-[22px] text-text-default">
                This video isn’t loading. Check your connection and try again.
              </span>
            ) : null}
          </>
        )}
      </span>
    </span>
  );
}
