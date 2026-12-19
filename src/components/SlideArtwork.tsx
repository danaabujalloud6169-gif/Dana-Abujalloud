import { useState } from 'react';
import { CarouselSlide } from '../types/portfolio';
import { SURFACE_HEX, SURFACE_TEXT } from '../data/seedWorks';

interface SlideArtworkProps {
  slide: CarouselSlide;
  code: string;
  slideIndex: number;
  totalSlides: number;
  compact?: boolean;
  thumbnail?: boolean;
  priority?: boolean;
}

export function SlideArtwork({
  slide,
  code,
  slideIndex,
  totalSlides,
  compact = false,
  thumbnail = false,
  priority = false,
}: SlideArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const bg = SURFACE_HEX[slide.surface] ?? '#FFFFFF';
  const fg = SURFACE_TEXT[slide.surface] ?? '#0A0A0A';
  const accentBg = SURFACE_HEX[slide.accent] ?? '#0A0A0A';
  const counterText = `${String(slideIndex + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`;

  const showVideo = Boolean(slide.videoUrl);
  const showImage = Boolean(slide.imageUrl) && !imgFailed;

  if (showVideo) {
    if (thumbnail) {
      return (
        <div
          className="relative h-full w-full overflow-hidden select-none bg-[#07090B]"
        >
          <video
            src={slide.videoUrl}
            muted
            playsInline
            preload="metadata"
            className="h-full w-full object-cover"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-0.5 right-0.5 bg-ink/85 px-1 py-0.5 font-mono text-[8px] font-semibold text-sage"
          >
            MP4
          </span>
        </div>
      );
    }

    return (
      <div className="relative h-full w-full overflow-hidden select-none bg-[#07090B]">
        <video
          src={slide.videoUrl}
          autoPlay
          loop
          muted={compact}
          controls={!compact}
          playsInline
          draggable={false}
          preload="metadata"
          className={`h-full w-full ${compact ? 'object-cover' : 'object-contain bg-black'}`}
        />
        {compact && (
          <span className="pointer-events-none absolute right-2 top-2 border border-line bg-ink/85 px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-wider text-sage">
            VIDEO
          </span>
        )}
      </div>
    );
  }

  if (showImage) {
    const objectClass =
      !compact && !thumbnail
        ? 'object-contain'
        : slide.fit === 'contain'
          ? 'object-contain'
          : 'object-cover';

    return (
      <div
        className="relative h-full w-full overflow-hidden select-none"
        style={{ backgroundColor: slide.fit === 'contain' || (!compact && !thumbnail) ? '#0B0F13' : bg }}
      >
        <img
          src={slide.imageUrl}
          alt={slide.title}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          draggable={false}
          onError={() => setImgFailed(true)}
          className={`h-full w-full ${objectClass}`}
        />
        {!compact && !thumbnail && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-4 pt-12 pb-3 text-white">
            <div className="flex items-end justify-between gap-2 font-mono text-[11px] tracking-tight opacity-95 tabular-nums">
              <span>{code}</span>
              <span>{counterText}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (thumbnail) {
    return (
      <div
        className="relative flex h-full w-full items-center justify-center overflow-hidden select-none"
        style={{ backgroundColor: bg, color: fg }}
      >
        <PatternGraphic
          pattern={slide.pattern}
          accentColor={accentBg}
          fgColor={fg}
          bgColor={bg}
          compact
        />
        <span
          className="relative z-10 px-1 py-0.5 font-mono text-[11px] font-medium tabular-nums"
          style={{ backgroundColor: bg, color: fg }}
        >
          {String(slideIndex + 1).padStart(2, '0')}
        </span>
      </div>
    );
  }

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden select-none"
      style={{ backgroundColor: bg, color: fg }}
    >
      {/* Pattern artwork layer */}
      <PatternGraphic
        pattern={slide.pattern}
        accentColor={accentBg}
        fgColor={fg}
        bgColor={bg}
        compact={compact}
      />

      {/* Top editorial folio rule */}
      <div
        className={`relative z-10 flex items-center justify-between border-b font-mono tabular-nums ${
          compact ? 'px-2.5 py-2 text-[9px]' : 'px-5 py-3 text-[11px]'
        }`}
        style={{ borderColor: fg, backgroundColor: bg }}
      >
        <span className="truncate font-medium">
          {slide.kicker || code}
        </span>
        <span className="shrink-0 pl-2">{counterText}</span>
      </div>

      {/* Main typographic center */}
      <div
        className={`relative z-10 flex flex-1 flex-col justify-between ${
          compact ? 'p-2.5' : 'p-5 sm:p-6'
        }`}
      >
        <div className="flex flex-col gap-2">
          {slide.displayStat && (
            <div
              className={`font-bold leading-[0.9] tracking-[-0.04em] tabular-nums ${
                compact ? 'text-[22px] sm:text-[26px]' : 'text-[40px] sm:text-[54px]'
              }`}
            >
              {slide.displayStat}
            </div>
          )}
          <h4
            className={`font-semibold leading-[1.06] tracking-[-0.025em] text-balance ${
              compact
                ? slide.displayStat
                  ? 'text-[11px] line-clamp-2'
                  : 'text-[15px] sm:text-[17px] line-clamp-3'
                : slide.displayStat
                  ? 'text-[20px] sm:text-[24px] max-w-[16ch]'
                  : 'text-[28px] sm:text-[34px] max-w-[14ch]'
            }`}
          >
            {slide.title}
          </h4>
        </div>

        <div className="flex flex-col gap-2">
          {!compact && slide.bulletNotes && slide.bulletNotes.length > 0 && (
            <ul
              className="border-t p-3 -mx-5 -mb-5 sm:-mx-6 sm:-mb-6 text-[12px] sm:text-[13px] font-medium leading-snug"
              style={{ borderColor: fg, backgroundColor: bg }}
            >
              {slide.bulletNotes.slice(0, 3).map((note, i) => (
                <li
                  key={note}
                  className="flex items-baseline gap-2 py-0.5"
                >
                  <span className="font-mono text-[10px] opacity-80 tabular-nums">
                    0{i + 1}
                  </span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          )}

          {!compact && !slide.bulletNotes && slide.caption && (
            <p
              className="border-t px-5 py-3.5 -mx-5 -mb-5 sm:px-6 sm:py-4 sm:-mx-6 sm:-mb-6 text-[13px] leading-snug"
              style={{ borderColor: fg, backgroundColor: bg }}
            >
              {slide.caption}
            </p>
          )}
        </div>
      </div>

      {/* Bottom Swiss bar */}
      <div
        className={`relative z-10 flex items-center justify-between border-t font-mono tabular-nums ${
          compact ? 'px-2.5 py-1.5 text-[8px]' : 'px-5 py-2.5 text-[10px]'
        }`}
        style={{ borderColor: fg, backgroundColor: bg }}
      >
        <span>{code}</span>
        <span>{totalSlides > 1 ? (slideIndex < totalSlides - 1 ? 'SWIPE →' : 'END DECK') : 'SINGLE'}</span>
      </div>
    </div>
  );
}

function PatternGraphic({
  pattern,
  accentColor,
  fgColor,
  compact,
}: {
  pattern: CarouselSlide['pattern'];
  accentColor: string;
  fgColor: string;
  bgColor: string;
  compact: boolean;
}) {
  const opacity = compact ? 0.28 : 0.22;

  switch (pattern) {
    case 'staircase':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 100 125"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {[0, 1, 2, 3, 4, 5].map((step) => (
            <rect
              key={step}
              x={step * 14 + 16}
              y={125 - (step + 1) * 16}
              width={100}
              height={16}
              fill={step % 2 === 0 ? accentColor : fgColor}
              opacity={step % 2 === 0 ? 0.52 : 0.09}
            />
          ))}
        </svg>
      );

    case 'concentric':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 100 125"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {[46, 36, 26, 16].map((r, i) => (
            <circle
              key={r}
              cx="84"
              cy="82"
              r={r}
              fill="none"
              stroke={i % 2 === 0 ? accentColor : fgColor}
              strokeWidth={i === 1 ? 3 : 1.5}
              opacity={i % 2 === 0 ? 0.75 : opacity}
            />
          ))}
        </svg>
      );

    case 'split-field':
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-[34%]"
          style={{ backgroundColor: accentColor, opacity: 0.78 }}
        />
      );

    case 'diagonal-bar':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 100 125"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <polygon points="58,0 82,0 24,125 0,125" fill={accentColor} opacity="0.55" />
          <line x1="88" y1="0" x2="30" y2="125" stroke={fgColor} strokeWidth="0.7" opacity="0.4" />
        </svg>
      );

    case 'dot-matrix':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 100 125"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {Array.from({ length: 6 }).map((_, r) =>
            Array.from({ length: 5 }).map((__, c) => (
              <rect
                key={`${r}-${c}`}
                x={c * 18 + 14}
                y={r * 16 + 22}
                width={(r + c) % 3 === 0 ? 9 : 4}
                height={(r + c) % 3 === 0 ? 9 : 4}
                fill={(r + c) % 2 === 0 ? accentColor : fgColor}
                opacity={(r + c) % 3 === 0 ? 0.7 : 0.16}
              />
            ))
          )}
        </svg>
      );

    case 'index-table':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 100 125"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {[22, 38, 54, 70, 86, 102].map((y) => (
            <line key={y} x1="0" y1={y} x2="100" y2={y} stroke={fgColor} strokeWidth="0.5" opacity="0.22" />
          ))}
          {[33, 66].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="125" stroke={accentColor} strokeWidth="0.8" opacity="0.4" />
          ))}
          <rect x="66" y="54" width="34" height="32" fill={accentColor} opacity="0.55" />
        </svg>
      );

    case 'rule-stack':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 100 125"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <rect
              key={i}
              x="0"
              y={84 + i * 7}
              width={92 - i * 16}
              height={3.5}
              fill={i === 0 ? accentColor : fgColor}
              opacity={i === 0 ? 0.85 : 0.18}
            />
          ))}
        </svg>
      );

    case 'grid-headline':
    default:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 100 125"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <rect x="62" y="18" width="28" height="28" fill={accentColor} opacity="0.72" />
          <line x1="62" y1="0" x2="62" y2="125" stroke={fgColor} strokeWidth="0.5" opacity="0.2" />
          <line x1="0" y1="46" x2="100" y2="46" stroke={fgColor} strokeWidth="0.5" opacity="0.2" />
        </svg>
      );
  }
}
