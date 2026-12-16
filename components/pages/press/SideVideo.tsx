import type { ReleaseVideo } from './content';

// The video of a video release: the browser's own player and a plain-text caption. Nothing is added on top of the picture.
export function SideVideo({ video }: { video: ReleaseVideo }) {
  return (
    <figure className="m-0 flex flex-col gap-3">
      <video
        controls
        playsInline
        preload="metadata"
        poster={video.poster}
        aria-label={video.title}
        className="aspect-video w-full rounded-[12px] bg-black object-contain"
      >
        <source src={video.src} type="video/mp4" />
      </video>
      <figcaption className="text-[15px] leading-[24px] text-content-secondary lg:text-[16px]">{video.caption}</figcaption>
    </figure>
  );
}
