import { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PortfolioWork } from '../types/portfolio';
import { SlideArtwork } from './SlideArtwork';

interface HeroCollageShowcaseProps {
  works: PortfolioWork[];
  onOpenWork: (workId: string) => void;
}

const SHOWCASE_IDS = ['c-15', 'c-18', 'ip-04', 'ip-01', 'c-09'] as const;

interface CardSlot {
  id: string;
  positionClass: string;
  baseRotate: number;
  depth: number;
  zBase: number;
  glow: string;
}

const CARD_SLOTS: CardSlot[] = [
  // Upper-left: Vintage Route 213 red bus
  {
    id: 'c-18',
    positionClass: 'left-[0%] top-[2%] w-[38%] sm:left-[0%] sm:top-[3%] sm:w-[37%]',
    baseRotate: -11,
    depth: 1.35,
    zBase: 10,
    glow: 'rgba(76, 154, 230, 0.34)',
  },
  // Upper-right: Hijri 1448 golden poster
  {
    id: 'ip-04',
    positionClass: 'right-[0%] top-[4%] w-[37%] sm:right-[0%] sm:top-[5%] sm:w-[36%]',
    baseRotate: 10,
    depth: 1.15,
    zBase: 11,
    glow: 'rgba(67, 184, 158, 0.34)',
  },
  // Lower-left: Nakba 78 dramatic portrait
  {
    id: 'ip-01',
    positionClass: 'bottom-[2%] left-[2%] w-[37%] sm:bottom-[3%] sm:left-[2%] sm:w-[36%]',
    baseRotate: -6.5,
    depth: 0.9,
    zBase: 12,
    glow: 'rgba(76, 154, 230, 0.32)',
  },
  // Lower-right: Coastal beaches polaroids
  {
    id: 'c-09',
    positionClass: 'bottom-[3%] right-[1%] w-[38%] sm:bottom-[4%] sm:right-[1%] sm:w-[37%]',
    baseRotate: 8.5,
    depth: 1.5,
    zBase: 13,
    glow: 'rgba(67, 184, 158, 0.38)',
  },
  // Center anchor: UK Pension Tax Age 75 zine collage
  {
    id: 'c-15',
    positionClass: 'left-1/2 top-1/2 w-[42%] sm:w-[41%]',
    baseRotate: -1.5,
    depth: 0.55,
    zBase: 20,
    glow: 'rgba(67, 184, 158, 0.54)',
  },
];

export function HeroCollageShowcase({ works, onOpenWork }: HeroCollageShowcaseProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const selectedWorks = (() => {
    const byId = new Map(works.map((w) => [w.id, w]));
    const picked: PortfolioWork[] = [];
    for (const id of SHOWCASE_IDS) {
      const match = byId.get(id);
      if (match) picked.push(match);
    }
    if (picked.length < 5) {
      const used = new Set(picked.map((p) => p.id));
      for (const w of works) {
        if (picked.length >= 5) break;
        if (!used.has(w.id) && w.slides[0]?.imageUrl) {
          picked.push(w);
          used.add(w.id);
        }
      }
    }
    return picked;
  })();

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || !stageRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setParallax({ x: nx, y: ny });
  };

  const handlePointerLeave = () => {
    setParallax({ x: 0, y: 0 });
    setHoveredId(null);
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative mx-auto w-full max-w-[540px] h-[390px] sm:h-[470px] lg:h-[520px] select-none"
      aria-label="Curated summary showcase of selected works"
    >
      {/* Ambient mineral-sage & glacier glow field */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[-6%] rounded-full blur-[68px] opacity-60 transition-transform duration-500 ease-out"
        style={{
          background:
            'radial-gradient(circle at 38% 42%, rgba(67,184,158,0.42) 0%, rgba(76,154,230,0.22) 45%, rgba(7,9,11,0) 74%)',
          transform: `translate3d(${(parallax.x * -18).toFixed(1)}px, ${(parallax.y * -14).toFixed(1)}px, 0)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[2%] bottom-[8%] h-[52%] w-[52%] rounded-full blur-[60px] opacity-50 transition-transform duration-500 ease-out"
        style={{
          background:
            'radial-gradient(circle, rgba(76,154,230,0.36) 0%, rgba(26,94,99,0.16) 50%, rgba(7,9,11,0) 76%)',
          transform: `translate3d(${(parallax.x * 20).toFixed(1)}px, ${(parallax.y * 16).toFixed(1)}px, 0)`,
        }}
      />

      {/* Fine graphic crosshair / registration frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 sm:inset-4 border border-ice/[0.08]"
      >
        <span className="absolute -left-[1px] -top-[1px] h-3.5 w-3.5 border-l-2 border-t-2 border-sage/80" />
        <span className="absolute -right-[1px] -top-[1px] h-3.5 w-3.5 border-r-2 border-t-2 border-glacier/80" />
        <span className="absolute -bottom-[1px] -left-[1px] h-3.5 w-3.5 border-b-2 border-l-2 border-glacier/80" />
        <span className="absolute -bottom-[1px] -right-[1px] h-3.5 w-3.5 border-b-2 border-r-2 border-sage/80" />
      </div>

      {/* Layered floating 4:5 cards */}
      {CARD_SLOTS.map((slot, idx) => {
        const work = selectedWorks.find((w) => w.id === slot.id) ?? selectedWorks[idx];
        if (!work) return null;
        const isHovered = hoveredId === work.id;
        const isDimmed = hoveredId !== null && !isHovered;
        const isCenter = slot.id === 'c-15' || idx === 4;

        const tx = parallax.x * slot.depth * 22;
        const ty = parallax.y * slot.depth * 18;
        const rotate = isHovered ? 0 : slot.baseRotate + parallax.x * slot.depth * 2.5;
        const scale = isHovered ? 1.07 : isDimmed ? 0.965 : 1;

        return (
          <button
            key={`${slot.id}-${work.id}`}
            type="button"
            onClick={() => onOpenWork(work.id)}
            onMouseEnter={() => setHoveredId(work.id)}
            onMouseLeave={() => setHoveredId((curr) => (curr === work.id ? null : curr))}
            onFocus={() => setHoveredId(work.id)}
            onBlur={() => setHoveredId((curr) => (curr === work.id ? null : curr))}
            aria-label={`Open highlight ${work.title}`}
            className={`group absolute aspect-[4/5] overflow-hidden border bg-panel text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage ${
              slot.positionClass
            } ${
              isHovered
                ? 'border-sage/90'
                : isCenter
                  ? 'border-sage/55'
                  : 'border-ice/20'
            }`}
            style={{
              zIndex: isHovered ? 40 : slot.zBase,
              opacity: isDimmed ? 0.72 : 1,
              transform: `${isCenter ? 'translate(-50%, -50%) ' : ''}translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rotate.toFixed(2)}deg) scale(${scale})`,
              boxShadow: isHovered
                ? `0 24px 60px rgba(0,0,0,0.75), 0 0 38px ${slot.glow}`
                : isCenter
                  ? `0 22px 54px rgba(0,0,0,0.72), 0 0 34px ${slot.glow}`
                  : `0 16px 38px rgba(0,0,0,0.62), 0 0 18px ${slot.glow}`,
              transition:
                'transform 340ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 260ms ease, opacity 240ms ease, border-color 240ms ease',
            }}
          >
            <SlideArtwork
              slide={work.slides[0]}
              code={work.code}
              slideIndex={0}
              totalSlides={work.slides.length}
              compact
              priority
            />
            {/* Soft glossy edge sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(135deg, rgba(232,241,243,0.16) 0%, rgba(232,241,243,0) 38%, rgba(7,9,11,0.18) 100%)',
              }}
            />
            {/* Hover caption reveal */}
            <div
              className={`pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-ink via-ink/90 to-transparent px-2.5 pb-2 pt-7 transition-opacity duration-200 ${
                isHovered ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <span className="truncate font-mono text-[10px] font-medium text-ice">
                {work.title}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-sage" />
            </div>
          </button>
        );
      })}
    </div>
  );
}
