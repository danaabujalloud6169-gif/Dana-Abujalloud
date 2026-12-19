import { useEffect, useRef, useState, type PointerEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  X,
} from 'lucide-react';
import { PortfolioWork } from '../types/portfolio';
import { formatSlideCounter, wrapSlideIndex } from '../utils/portfolioLogic';
import { SlideArtwork } from './SlideArtwork';

interface CarouselViewerModalProps {
  work: PortfolioWork;
  initialSlide: number;
  saved: boolean;
  onClose: () => void;
  onToggleSave: (workId: string) => void;
  onEditWork?: (workId: string) => void;
  onPrevWork: () => void;
  onNextWork: () => void;
}

export function CarouselViewerModal({
  work,
  initialSlide,
  saved,
  onClose,
  onToggleSave,
  onEditWork,
  onPrevWork,
  onNextWork,
}: CarouselViewerModalProps) {
  const [slideIdx, setSlideIdx] = useState(() =>
    Math.min(Math.max(0, initialSlide), Math.max(0, work.slides.length - 1))
  );
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const dragStartX = useRef<number | null>(null);
  const totalSlides = work.slides.length;
  const safeIdx = Math.min(slideIdx, Math.max(0, totalSlides - 1));
  const currentSlide = work.slides[safeIdx];

  useEffect(() => {
    setSlideIdx(Math.min(Math.max(0, initialSlide), Math.max(0, work.slides.length - 1)));
  }, [work.id, initialSlide, work.slides.length]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && totalSlides > 1) {
        setSlideIdx((prev) => wrapSlideIndex(prev, 1, totalSlides));
      } else if (e.key === 'ArrowLeft' && totalSlides > 1) {
        setSlideIdx((prev) => wrapSlideIndex(prev, -1, totalSlides));
      } else if (e.key.toLowerCase() === 'b') {
        onToggleSave(work.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, onToggleSave, totalSlides, work.id]);

  const goPrevSlide = () => setSlideIdx((p) => wrapSlideIndex(p, -1, totalSlides));
  const goNextSlide = () => setSlideIdx((p) => wrapSlideIndex(p, 1, totalSlides));

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (totalSlides <= 1) return;
    dragStartX.current = e.clientX;
    setDragOffset(0);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    setDragOffset(e.clientX - dragStartX.current);
  };

  const handlePointerUp = () => {
    if (dragStartX.current === null) return;
    if (dragOffset < -48) {
      goNextSlide();
    } else if (dragOffset > 48) {
      goPrevSlide();
    }
    dragStartX.current = null;
    setDragOffset(0);
  };

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex(null), 1600);
    } catch {
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex(null), 1600);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${work.title} viewer`}
      className="fixed inset-0 z-50 flex flex-col bg-ink text-ice"
      data-testid="carousel-viewer-modal"
    >
      {/* Top viewer bar */}
      <div className="flex h-[56px] shrink-0 items-center justify-between gap-4 border-b border-line bg-panel px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3 font-mono text-[12px] tabular-nums">
          <span className="shrink-0 font-medium text-glacier">{work.code}</span>
          <span aria-hidden="true" className="text-line">
            ·
          </span>
          <span className="truncate text-ice">{work.title}</span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className="hidden sm:inline font-mono text-[12px] text-mist tabular-nums mr-2"
            data-testid="viewer-slide-counter"
          >
            {formatSlideCounter(safeIdx, totalSlides)}
          </span>
          <button
            type="button"
            onClick={() => onToggleSave(work.id)}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${work.title} from saved` : `Save ${work.title}`}
            className={`inline-flex h-9 items-center gap-1.5 border px-3 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              saved
                ? 'border-sage bg-sage text-ink'
                : 'border-line bg-ink text-ice hover:border-sage hover:text-sage'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
            <span className="hidden sm:inline">{saved ? 'Saved' : 'Save'}</span>
          </button>
          {onEditWork && (
            <button
              type="button"
              onClick={() => onEditWork(work.id)}
              className="inline-flex h-9 items-center gap-1.5 border border-line bg-ink px-3 text-[12px] font-medium text-ice transition-colors hover:border-glacier hover:text-glacier whitespace-nowrap shrink-0"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Edit</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close viewer"
            className="inline-flex h-9 w-9 items-center justify-center border border-sage bg-sage text-ink transition-colors hover:bg-glacier hover:border-glacier"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main split body */}
      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[1fr_360px] lg:overflow-hidden">
        {/* Stage + Filmstrip */}
        <div className="flex min-h-0 flex-col justify-between bg-[#050708] p-4 sm:p-6">
          <div className="relative flex min-h-0 flex-1 items-center justify-center gap-3 sm:gap-6">
            {totalSlides > 1 && (
              <button
                type="button"
                onClick={goPrevSlide}
                aria-label="Previous slide"
                className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center border border-line bg-panel text-ice transition-colors hover:border-sage hover:bg-sage hover:text-ink"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            {/* Swipeable 4:5 frame */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{
                transform: dragOffset ? `translate3d(${dragOffset * 0.25}px, 0, 0)` : undefined,
                transition: dragStartX.current === null ? 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
              }}
              className={`relative w-full border border-line bg-[#0B0F13] select-none touch-pan-y ${
                currentSlide.fit === 'contain'
                  ? 'aspect-[16/9] max-w-[760px]'
                  : 'aspect-[4/5] max-w-[380px] sm:max-w-[440px] lg:max-h-[calc(100vh-220px)] lg:w-auto lg:h-full'
              } ${totalSlides > 1 ? 'cursor-grab active:cursor-grabbing' : ''}`}
            >
              <SlideArtwork
                slide={currentSlide}
                code={work.code}
                slideIndex={safeIdx}
                totalSlides={totalSlides}
                priority
              />
            </div>

            {totalSlides > 1 && (
              <button
                type="button"
                onClick={goNextSlide}
                aria-label="Next slide"
                className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center border border-line bg-panel text-ice transition-colors hover:border-sage hover:bg-sage hover:text-ink"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Mobile slide arrows + Filmstrip */}
          <div className="mt-4 flex flex-col gap-3">
            {totalSlides > 1 && (
              <div className="flex items-center justify-between sm:hidden">
                <button
                  type="button"
                  onClick={goPrevSlide}
                  aria-label="Previous slide"
                  className="inline-flex h-10 items-center gap-1 border border-line bg-panel px-4 text-[12px] font-medium text-ice"
                >
                  <ChevronLeft className="h-4 w-4" /> Prev
                </button>
                <span className="font-mono text-[12px] text-mist tabular-nums">
                  {formatSlideCounter(safeIdx, totalSlides)}
                </span>
                <button
                  type="button"
                  onClick={goNextSlide}
                  aria-label="Next slide"
                  className="inline-flex h-10 items-center gap-1 border border-line bg-panel px-4 text-[12px] font-medium text-ice"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Thumbnails */}
            <div className="studio-scroll-dark flex items-center justify-start gap-2 overflow-x-auto pb-1 sm:justify-center">
              {work.slides.map((s, idx) => {
                const active = idx === safeIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    aria-label={`Go to slide ${idx + 1}: ${s.title}`}
                    aria-current={active ? 'true' : undefined}
                    className={`relative aspect-[4/5] w-12 shrink-0 overflow-hidden border transition-opacity ${
                      active ? 'border-2 border-sage opacity-100' : 'border-line opacity-60 hover:opacity-100'
                    }`}
                  >
                    <SlideArtwork
                      slide={s}
                      code={work.code}
                      slideIndex={idx}
                      totalSlides={totalSlides}
                      thumbnail
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Editorial Spec Sidebar */}
        <aside className="studio-scroll-dark flex flex-col justify-between border-t border-line bg-panel p-5 sm:p-6 lg:overflow-y-auto lg:border-t-0 lg:border-l">
          <div className="flex flex-col gap-5">
            <div>
              <p className="font-mono text-[11px] text-sage">
                {work.kind === 'carousel' ? 'Instagram Carousel' : 'Individual Post'} · {work.dateLabel} · {work.category}
              </p>
              <h2 className="mt-2 text-[24px] font-bold leading-[1.1] tracking-[-0.025em] text-ice text-balance">
                {work.title}
              </h2>
            </div>

            <div className="border-t border-line pt-4">
              <p className="font-mono text-[11px] text-glacier tabular-nums">
                Slide {String(safeIdx + 1).padStart(2, '0')} of {String(totalSlides).padStart(2, '0')} — {currentSlide.kicker || 'Frame'}
              </p>
              <h3 className="mt-1 text-[16px] font-semibold text-ice">
                {currentSlide.title}
              </h3>
              {currentSlide.caption && (
                <p className="mt-1.5 text-[14px] leading-relaxed text-mist">
                  {currentSlide.caption}
                </p>
              )}
            </div>

            <div className="border-t border-line pt-4">
              <p className="font-mono text-[11px] text-mist">Post Caption</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-ice/80">
                {work.caption}
              </p>
            </div>

            {work.tools.length > 0 && (
              <div className="border-t border-line pt-4">
                <p className="font-mono text-[11px] text-mist">Tools</p>
                <p className="mt-1.5 text-[13px] text-ice/90">
                  {work.tools.join(' · ')}
                </p>
              </div>
            )}

            <div className="border-t border-line pt-4">
              <p className="font-mono text-[11px] text-mist">Palette (click to copy)</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {work.palette.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => handleCopyHex(hex)}
                    className="flex items-center gap-2 border border-line bg-ink px-2.5 py-1.5 font-mono text-[11px] text-ice transition-colors hover:border-sage"
                  >
                    <span
                      className="inline-block h-3.5 w-3.5 border border-ice/30"
                      style={{ backgroundColor: hex }}
                    />
                    <span>{copiedHex === hex ? 'Copied' : hex.toUpperCase()}</span>
                    {copiedHex === hex && <Check className="h-3 w-3 text-sage" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Prev / Next work navigation */}
          <div className="mt-6 grid grid-cols-2 gap-2 border-t border-line pt-4">
            <button
              type="button"
              onClick={onPrevWork}
              className="inline-flex h-10 items-center justify-center gap-1.5 border border-line bg-ink text-[12px] font-medium text-ice transition-colors hover:border-sage hover:text-sage"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Prev Work</span>
            </button>
            <button
              type="button"
              onClick={onNextWork}
              className="inline-flex h-10 items-center justify-center gap-1.5 border border-line bg-ink text-[12px] font-medium text-ice transition-colors hover:border-glacier hover:text-glacier"
            >
              <span>Next Work</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
