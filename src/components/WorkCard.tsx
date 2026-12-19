import { useState, type DragEvent, type MouseEvent, type PointerEvent } from 'react';
import { Bookmark, ChevronLeft, ChevronRight, GripVertical, Upload } from 'lucide-react';
import { PortfolioWork } from '../types/portfolio';
import { formatSlideCounter, wrapSlideIndex } from '../utils/portfolioLogic';
import { SlideArtwork } from './SlideArtwork';

const POST_REORDER_MIME = 'application/x-folio-post-id';
const CAROUSEL_REORDER_MIME = 'application/x-folio-carousel-id';

interface WorkCardProps {
  work: PortfolioWork;
  saved: boolean;
  onOpen: (workId: string, initialSlide: number) => void;
  onToggleSave: (workId: string) => void;
  onDropFiles: (workId: string, files: File[]) => void;
  priority?: boolean;
  reorderable?: boolean;
  isDragging?: boolean;
  isDropTarget?: boolean;
  onReorderStart?: (workId: string) => void;
  onReorderEnter?: (workId: string) => void;
  onReorderDrop?: (draggedId: string, targetId: string) => void;
  onReorderEnd?: () => void;
}

export function WorkCard({
  work,
  saved,
  onOpen,
  onToggleSave,
  onDropFiles,
  priority = false,
  reorderable = false,
  isDragging = false,
  isDropTarget = false,
  onReorderStart,
  onReorderEnter,
  onReorderDrop,
  onReorderEnd,
}: WorkCardProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false);

  const totalSlides = work.slides.length;
  const safeIndex = Math.min(slideIdx, Math.max(0, totalSlides - 1));
  const currentSlide = work.slides[safeIndex];
  const isCarousel = work.kind === 'carousel' && totalSlides > 1;

  const handlePrev = (e: MouseEvent) => {
    e.stopPropagation();
    setSlideIdx((prev) => wrapSlideIndex(prev, -1, totalSlides));
  };

  const handleNext = (e: MouseEvent) => {
    e.stopPropagation();
    setSlideIdx((prev) => wrapSlideIndex(prev, 1, totalSlides));
  };

  const handleSave = (e: MouseEvent) => {
    e.stopPropagation();
    onToggleSave(work.id);
  };

  const reorderMime = work.kind === 'carousel' ? CAROUSEL_REORDER_MIME : POST_REORDER_MIME;

  const isInternalDrag = (e: DragEvent<HTMLElement>) =>
    Array.from(e.dataTransfer.types).includes(reorderMime);

  const handleDragStart = (e: DragEvent<HTMLElement>) => {
    if (!reorderable) return;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData(reorderMime, work.id);
    e.dataTransfer.setData('text/plain', work.id);
    onReorderStart?.(work.id);
  };

  const handleDragEnd = () => {
    if (!reorderable) return;
    onReorderEnd?.();
  };

  const handleDragOver = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (reorderable && isInternalDrag(e)) {
      e.dataTransfer.dropEffect = 'move';
      onReorderEnter?.(work.id);
      return;
    }
    const hasFiles = Array.from(e.dataTransfer.types).includes('Files');
    if (hasFiles && !isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    if (reorderable && isInternalDrag(e)) {
      const draggedId = e.dataTransfer.getData(reorderMime) || e.dataTransfer.getData('text/plain');
      if (draggedId && draggedId !== work.id) {
        onReorderDrop?.(draggedId, work.id);
      }
      onReorderEnd?.();
      return;
    }

    const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith('image/'));
    if (files.length > 0) {
      onDropFiles(work.id, files);
    }
  };

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
    e.currentTarget.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
  };

  return (
    <article
      draggable={reorderable}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className={`card-reactive group flex flex-col border bg-panel text-ice transition-opacity ${
        reorderable ? 'cursor-grab active:cursor-grabbing' : ''
      } ${
        isDragging
          ? 'opacity-40 border-dashed border-glacier'
          : isDropTarget
            ? 'border-sage ring-2 ring-sage ring-inset'
            : isDragOver
              ? 'ring-4 ring-glacier ring-inset border-glacier'
              : 'border-line hover:border-sage/85'
      }`}
      onPointerMove={handlePointerMove}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      data-testid={`work-card-${work.id}`}
    >
      {/* 4:5 Instagram Portrait Media Stage */}
      <div className="relative aspect-[4/5] w-full overflow-hidden border-b border-line bg-ink">
        <button
          type="button"
          onClick={() => onOpen(work.id, safeIndex)}
          aria-label={`Open ${work.title}, ${work.kind === 'carousel' ? `${totalSlides} slides` : 'single post'}`}
          className="block h-full w-full text-left focus-visible:outline-offset-[-3px]"
        >
          <SlideArtwork
            slide={currentSlide}
            code={work.code}
            slideIndex={safeIndex}
            totalSlides={totalSlides}
            compact
            priority={priority}
          />
        </button>

        {reorderable && (
          <span
            aria-hidden="true"
            title="Drag to reorder"
            className="pointer-events-none absolute left-2 top-2 flex items-center gap-1 border border-line bg-ink/85 px-1.5 py-1 font-mono text-[10px] text-ice/90 group-hover:border-sage group-hover:text-sage transition-colors"
          >
            <GripVertical className="h-3.5 w-3.5" />
            <span>{work.code.replace(/^(IP|C)-/, '')}</span>
          </span>
        )}

        {/* Inline carousel controls */}
        {isCarousel && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label={`Previous slide of ${work.title}`}
              className="absolute left-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center border border-line bg-ink/90 text-ice opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity hover:border-sage hover:bg-sage hover:text-ink"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label={`Next slide of ${work.title}`}
              className="absolute right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center border border-line bg-ink/90 text-ice opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity hover:border-sage hover:bg-sage hover:text-ink"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            {/* Segmented progress bar */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 flex gap-[2px] bg-ink/60 p-[2px]"
            >
              {work.slides.map((s, idx) => (
                <span
                  key={s.id}
                  className="h-[3px] flex-1 transition-colors"
                  style={{
                    backgroundColor: idx === safeIndex ? '#43B89E' : 'rgba(232,241,243,0.28)',
                  }}
                />
              ))}
            </div>
          </>
        )}

        {/* Drag-drop replacement cue */}
        {isDragOver && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-ink/90 text-sage">
            <Upload className="h-6 w-6" />
            <span className="font-mono text-[11px] uppercase tracking-wider">
              Drop image to replace
            </span>
          </div>
        )}
      </div>

      {/* Editorial unboxed metadata footer */}
      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => onOpen(work.id, safeIndex)}
            className="text-left group/title"
          >
            <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] font-mono text-mist tabular-nums">
              <span className="text-glacier">{work.code}</span>
              <span aria-hidden="true">·</span>
              <span>{work.kind === 'carousel' ? `${totalSlides} slides` : 'Single'}</span>
              <span aria-hidden="true">·</span>
              <span>{work.year}</span>
            </div>
            <h3 className="mt-1 text-[16px] font-semibold leading-[1.2] tracking-[-0.015em] text-ice group-hover/title:text-sage transition-colors">
              {work.title}
            </h3>
          </button>

          <button
            type="button"
            onClick={handleSave}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${work.title} from saved` : `Save ${work.title}`}
            className={`shrink-0 flex h-9 w-9 items-center justify-center border transition-colors ${
              saved
                ? 'border-sage bg-sage text-ink'
                : 'border-line bg-ink text-mist hover:border-sage hover:text-sage'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
          </button>
        </div>

        <div className="flex items-center justify-between border-t border-line pt-2.5 text-[12px] text-mist">
          <span className="truncate">{work.category}</span>
          <span className="shrink-0 font-mono text-[11px] text-ice/80 tabular-nums">
            {isCarousel ? formatSlideCounter(safeIndex, totalSlides) : work.dateLabel}
          </span>
        </div>
      </div>
    </article>
  );
}
