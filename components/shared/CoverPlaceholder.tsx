/** The cover a card shows when it has no supplied image: a solid tint with two soft rings and a white circle holding an icon. The caller sets the shape (aspect ratio, width and any hover motion). */
export function CoverPlaceholder({ tint, iconFg, iconPath, className = '' }: { tint: string; iconFg: string; iconPath: string; className?: string }) {
  return (
    <div data-cover="placeholder" aria-hidden="true" className={`relative flex items-center justify-center overflow-hidden rounded-[12px] sm:rounded-[16px] ${className}`} style={{ backgroundColor: tint }}>
      <span className="absolute size-[70%] rounded-full border border-white/70" />
      <span className="absolute size-[110%] rounded-full border border-white/50" />
      <span className="relative flex size-[56px] items-center justify-center rounded-full bg-white shadow-[0px_6px_20px_0px_rgba(15,74,77,0.08)] sm:size-[72px] lg:size-[88px]">
        <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" className="size-6 sm:size-[34px]" style={{ color: iconFg }}>
          <path d={iconPath} />
        </svg>
      </span>
    </div>
  );
}
