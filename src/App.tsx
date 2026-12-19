import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  LayoutGrid,
  List,
  Mail,
  Search,
  X,
} from 'lucide-react';
import {
  PortfolioWork,
  SortDirection,
  SortKey,
  ViewMode,
} from './types/portfolio';
import {
  computePortfolioStats,
  filterWorks,
  getCategories,
  reorderCarouselsById,
  reorderPostsById,
  sortWorks,
  wrapSlideIndex,
} from './utils/portfolioLogic';
import {
  fileToDataUrl,
  loadPersistedWorks,
  loadSavedIds,
  savePersistedWorks,
  saveSavedIds,
} from './utils/storage';
import { SEED_WORKS } from './data/seedWorks';
import { Header } from './components/Header';
import { PixelStaircase } from './components/PixelStaircase';
import { HeroCollageShowcase } from './components/HeroCollageShowcase';
import { WorkCard } from './components/WorkCard';
import { WorkIndexTable } from './components/WorkIndexTable';
import { CarouselViewerModal } from './components/CarouselViewerModal';
import { UploadManagerModal } from './components/UploadManagerModal';
import { InteractiveRasterHero } from './components/InteractiveRasterHero';
import { CursorReticle } from './components/CursorReticle';

const DESIGNER_NAME = 'Dana Abujalloud';
const DESIGNER_ROLE = 'Social Media Graphic Designer & Artist';
const DESIGNER_EMAIL = 'danaabujalloud6169@gmail.com';
const INSTAGRAM_LINKS = [
  { handle: '@danaabujalloud', url: 'https://www.instagram.com/danaabujalloud/' },
  { handle: '@danaabusketch', url: 'https://www.instagram.com/danaabusketch/' },
] as const;

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

// Locked — final custom order preserved in IndexedDB
const REORDER_ENABLED = false;

export function App() {
  const [works, setWorks] = useState<PortfolioWork[]>(SEED_WORKS);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Filters & view state
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortKey, setSortKey] = useState<SortKey>('code');
  const [sortDir, setSortDir] = useState<SortDirection>('asc');

  // Copy email feedback state
  const [emailCopied, setEmailCopied] = useState(false);

  // Modals & toast
  const [viewerState, setViewerState] = useState<{ workId: string; slideIndex: number } | null>(null);
  const [uploadModal, setUploadModal] = useState<{
    open: boolean;
    tab: 'edit' | 'create' | 'backup';
    workId: string | null;
  }>({ open: false, tab: 'edit', workId: null });
  const [notice, setNotice] = useState<string | null>(null);
  const [draggedPostId, setDraggedPostId] = useState<string | null>(null);
  const [dragOverPostId, setDragOverPostId] = useState<string | null>(null);
  const [draggedCarouselId, setDraggedCarouselId] = useState<string | null>(null);
  const [dragOverCarouselId, setDragOverCarouselId] = useState<string | null>(null);

  const carouselsSectionRef = useRef<HTMLElement>(null);
  const postsSectionRef = useRef<HTMLElement>(null);

  // Hydrate from IndexedDB on load
  useEffect(() => {
    let active = true;
    Promise.all([loadPersistedWorks(), loadSavedIds()]).then(([persisted, saved]) => {
      if (!active) return;
      if (persisted && persisted.length > 0) {
        const seedMap = new Map(SEED_WORKS.map((sw) => [sw.id, sw]));
        const merged = persisted
          .filter((w) => w.isCustom || seedMap.has(w.id))
          .map((w) => {
            const seed = seedMap.get(w.id);
            if (!w.isCustom && seed) {
              const seedHasUploadedCarousel =
                seed.kind === 'carousel' &&
                seed.slides.some((s) => s.imageUrl?.startsWith('/assets/aistudio/'));
              if (seedHasUploadedCarousel) {
                return { ...seed, code: w.code };
              }
              return { ...w, palette: seed.palette };
            }
            return w;
          });

        const presentIds = new Set(merged.map((w) => w.id));
        const missingSeeds = SEED_WORKS.filter((sw) => !presentIds.has(sw.id));
        if (missingSeeds.length > 0) {
          const usedCodes = new Set(merged.map((w) => w.code));
          for (const sw of missingSeeds) {
            let code = sw.code;
            if (usedCodes.has(code)) {
              const prefix = sw.kind === 'carousel' ? 'C' : 'IP';
              let idx = 1;
              while (usedCodes.has(`${prefix}-${String(idx).padStart(2, '0')}`)) idx += 1;
              code = `${prefix}-${String(idx).padStart(2, '0')}`;
            }
            usedCodes.add(code);
            merged.push({ ...sw, code });
          }
        }

        const persistedCarouselCount = persisted.filter((w) => w.kind === 'carousel').length;
        const mergedCarouselCount = merged.filter((w) => w.kind === 'carousel').length;

        // Normalize sequential carousel codes if restoring or pruning changed carousel count
        if (missingSeeds.some((sw) => sw.kind === 'carousel') || mergedCarouselCount !== persistedCarouselCount) {
          const posts = merged.filter((w) => w.kind === 'individual');
          const carousels = merged
            .filter((w) => w.kind === 'carousel')
            .sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true }))
            .map((c, idx) => ({ ...c, code: `C-${String(idx + 1).padStart(2, '0')}` }));
          setWorks([...posts, ...carousels]);
        } else {
          setWorks(merged);
        }
      }
      if (saved.length > 0) setSavedIds(saved);
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist changes
  useEffect(() => {
    if (!hydrated) return;
    void savePersistedWorks(works);
  }, [works, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    void saveSavedIds(savedIds);
  }, [savedIds, hydrated]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((curr) => (curr === msg ? null : curr)), 3200);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(DESIGNER_EMAIL);
      setEmailCopied(true);
      showNotice('Email copied to clipboard.');
      window.setTimeout(() => setEmailCopied(false), 2200);
    } catch {
      showNotice(DESIGNER_EMAIL);
    }
  };

  const categories = useMemo(() => getCategories(works), [works]);
  const stats = useMemo(() => computePortfolioStats(works, savedIds), [works, savedIds]);
  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const carouselWorks = useMemo(() => {
    const filtered = filterWorks(works, {
      kind: 'carousel',
      category: selectedCategory,
      query: searchQuery,
      savedIds,
    });
    const scoped = showSavedOnly ? filtered.filter((w) => savedSet.has(w.id)) : filtered;
    return sortWorks(scoped, sortKey, sortDir);
  }, [works, selectedCategory, searchQuery, savedIds, savedSet, showSavedOnly, sortKey, sortDir]);

  const postWorks = useMemo(() => {
    const filtered = filterWorks(works, {
      kind: 'individual',
      category: selectedCategory,
      query: searchQuery,
      savedIds,
    });
    const scoped = showSavedOnly ? filtered.filter((w) => savedSet.has(w.id)) : filtered;
    return sortWorks(scoped, sortKey, sortDir);
  }, [works, selectedCategory, searchQuery, savedIds, savedSet, showSavedOnly, sortKey, sortDir]);

  const visibleWorks = useMemo(
    () => [...carouselWorks, ...postWorks],
    [carouselWorks, postWorks]
  );

  const hasActiveFilters = showSavedOnly || selectedCategory !== 'All' || searchQuery.trim().length > 0;

  const resetFilters = () => {
    setShowSavedOnly(false);
    setSelectedCategory('All');
    setSearchQuery('');
  };

  const handleToggleSave = (workId: string) => {
    setSavedIds((prev) =>
      prev.includes(workId) ? prev.filter((id) => id !== workId) : [...prev, workId]
    );
  };

  const handleNavigateSection = (section: 'top' | 'individual' | 'carousels' | 'saved' | 'manage') => {
    if (section === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (section === 'carousels') {
      setShowSavedOnly(false);
      carouselsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (section === 'individual') {
      setShowSavedOnly(false);
      postsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (section === 'saved') {
      setShowSavedOnly(true);
      setSelectedCategory('All');
      const hasSavedCarousels = works.some((w) => w.kind === 'carousel' && savedSet.has(w.id));
      const hasSavedPosts = works.some((w) => w.kind === 'individual' && savedSet.has(w.id));
      if (!hasSavedCarousels && hasSavedPosts) {
        postsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        carouselsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'year' || key === 'slides' ? 'desc' : 'asc');
    }
  };

  const handleDropFilesOnCard = async (workId: string, files: File[]) => {
    const target = works.find((w) => w.id === workId);
    if (!target) return;
    const dataUrls = await Promise.all(files.map((f) => fileToDataUrl(f)));
    const nextSlides =
      target.kind === 'individual'
        ? [
            {
              ...target.slides[0],
              imageUrl: dataUrls[0],
            },
          ]
        : dataUrls.map((url, idx) => ({
            id: `${target.id}-drop-${Date.now()}-${idx}`,
            title: files[idx].name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
            caption: 'Dropped artwork slide.',
            imageUrl: url,
            surface: target.slides[idx % target.slides.length]?.surface ?? 'paper',
            accent: target.slides[idx % target.slides.length]?.accent ?? 'ink',
            pattern: target.slides[idx % target.slides.length]?.pattern ?? 'grid-headline',
            kicker: `Slide ${String(idx + 1).padStart(2, '0')}`,
          }));

    setWorks((prev) => prev.map((w) => (w.id === workId ? { ...w, slides: nextSlides } : w)));
    showNotice(`Updated ${target.code} with ${nextSlides.length} image${nextSlides.length === 1 ? '' : 's'}.`);
  };

  const handleUpdateWork = (updated: PortfolioWork) => {
    setWorks((prev) => prev.map((w) => (w.id === updated.id ? updated : w)));
  };

  const canReorder =
    REORDER_ENABLED && viewMode === 'grid' && !hasActiveFilters && sortKey === 'code' && sortDir === 'asc';

  const handleReorderPost = (draggedId: string, targetId: string) => {
    if (!canReorder || draggedId === targetId) return;
    setWorks((prev) => {
      const next = reorderPostsById(prev, draggedId, targetId);
      const moved = next.find((w) => w.id === draggedId);
      if (moved) {
        showNotice(`Moved "${moved.title}" to ${moved.code} (saved).`);
      }
      return next;
    });
  };

  const handleReorderCarousel = (draggedId: string, targetId: string) => {
    if (!canReorder || draggedId === targetId) return;
    setWorks((prev) => {
      const next = reorderCarouselsById(prev, draggedId, targetId);
      const moved = next.find((w) => w.id === draggedId);
      if (moved) {
        showNotice(`Moved "${moved.title}" to ${moved.code} (saved).`);
      }
      return next;
    });
  };

  const handleCreateWork = (created: PortfolioWork) => {
    setWorks((prev) => (created.kind === 'individual' ? [created, ...prev] : [...prev, created]));
    showNotice(`Added ${created.code} — ${created.title}`);
  };

  const handleDeleteWork = (workId: string) => {
    setWorks((prev) => prev.filter((w) => w.id !== workId));
    setSavedIds((prev) => prev.filter((id) => id !== workId));
    setViewerState((curr) => (curr?.workId === workId ? null : curr));
  };

  const handleResetToSeed = () => {
    setWorks(SEED_WORKS);
    setSavedIds([]);
    resetFilters();
  };

  const activeViewerWork = viewerState
    ? works.find((w) => w.id === viewerState.workId) ?? null
    : null;

  const stepViewerWork = (delta: number) => {
    if (!activeViewerWork) return;
    const pool = visibleWorks.length > 0 ? visibleWorks : works;
    const idx = pool.findIndex((w) => w.id === activeViewerWork.id);
    const nextIdx = wrapSlideIndex(idx === -1 ? 0 : idx, delta, pool.length);
    setViewerState({ workId: pool[nextIdx].id, slideIndex: 0 });
  };



  return (
    <div className="min-h-screen bg-ink text-ice">
      <Header
        savedCount={stats.savedCount}
        onNavigateSection={handleNavigateSection}
        onOpenUpload={() => setUploadModal({ open: true, tab: 'edit', workId: works[0]?.id ?? null })}
      />

      <main className="pt-[56px] sm:pt-[60px]">
        {/* Hero Split Section (Obsidian Black + Mouse-Reactive Cool Green/Blue Raster Grid) */}
        <section className="relative overflow-hidden bg-ink text-ice">
          <InteractiveRasterHero cellSize={36} />
          <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 px-4 py-10 sm:px-6 md:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
            {/* Left Identity & Typographic Anchor */}
            <div className="flex flex-col justify-between gap-7 lg:col-span-6">
              <div className="flex flex-col gap-3.5 sm:gap-4">
                <p className="font-mono text-[11px] sm:text-[12px] text-sage tracking-[0.02em]">
                  {DESIGNER_ROLE}
                </p>
                <h1 className="text-[clamp(2.6rem,5.4vw,4.7rem)] font-bold leading-[0.94] tracking-[-0.04em] text-ice text-balance">
                  Dana <span className="text-glacier">Abujalloud</span>
                </h1>
                <p className="max-w-[50ch] text-[15px] leading-[1.6] text-mist sm:text-[17px]">
                  Visual storytelling crafted for social media—spanning {stats.carouselCount} interactive multi-slide Instagram carousels and {stats.individualCount} standalone editorial posts, infographics, campaigns, and motion visuals.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                {/* Direct contact email row */}
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`mailto:${DESIGNER_EMAIL}`}
                    className="inline-flex items-center gap-2.5 border border-sage bg-sage px-5 py-3 text-[13px] sm:text-[14px] font-medium text-ink transition-colors hover:bg-glacier hover:border-glacier"
                  >
                    <Mail className="h-4 w-4 shrink-0" />
                    <span className="break-all sm:break-normal">{DESIGNER_EMAIL}</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    title="Copy email"
                    className="inline-flex h-[46px] w-[46px] items-center justify-center border border-line bg-panel text-ice transition-colors hover:border-sage hover:text-sage"
                  >
                    {emailCopied ? <Check className="h-4 w-4 text-sage" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>

                {/* Social handles */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-0.5 font-mono text-[12px] text-mist">
                  {INSTAGRAM_LINKS.map((ig) => (
                    <a
                      key={ig.handle}
                      href={ig.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-ice/90 transition-colors hover:text-sage underline-offset-4 hover:underline"
                    >
                      <InstagramIcon className="h-3.5 w-3.5 text-glacier" />
                      <span>{ig.handle}</span>
                    </a>
                  ))}
                </div>

                {/* Section jump actions */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => handleNavigateSection('carousels')}
                    className="inline-flex items-center justify-center gap-2 border border-glacier/60 bg-fjord/40 px-4 py-2.5 text-[13px] font-medium text-ice transition-colors hover:border-glacier hover:bg-fjord"
                  >
                    <span>Browse Carousels ({stats.carouselCount})</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigateSection('individual')}
                    className="inline-flex items-center justify-center gap-2 border border-line bg-panel/80 px-4 py-2.5 text-[13px] font-medium text-ice transition-colors hover:border-sage hover:text-sage"
                  >
                    <span>Browse Posts ({stats.individualCount})</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Glowing Scattered Portfolio Summary Collage */}
            <div className="flex flex-col lg:col-span-6 lg:items-end">
              <HeroCollageShowcase
                works={works}
                onOpenWork={(workId) => setViewerState({ workId, slideIndex: 0 })}
              />
            </div>
          </div>

          {/* Full-width Horizontal Metrics Strip below Hero Split */}
          <div className="relative z-10 border-t border-line bg-panel">
            <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-x divide-line px-0 sm:px-6 lg:px-8">
              {[
                { label: 'Carousels', value: String(stats.carouselCount).padStart(2, '0'), tone: 'text-sage' },
                { label: 'Posts', value: String(stats.individualCount).padStart(2, '0'), tone: 'text-glacier' },
              ].map((item) => (
                <div key={item.label} className="flex flex-col gap-1 px-4 py-5 sm:px-6 first:sm:pl-0 last:sm:pr-0">
                  <span className="font-mono text-[11px] text-mist">{item.label}</span>
                  <span className={`text-[28px] font-bold leading-none tracking-[-0.03em] tabular-nums sm:text-[34px] ${item.tone}`}>
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Signature Cool Green/Blue Pixel Staircase Divider */}
        <PixelStaircase topColor="#0E1418" bottomColor="#43B89E" accentColor="#4C9AE6" height={26} />

        {/* SECTION 1: CAROUSELS (Obsidian Surface) */}
        <section
          ref={carouselsSectionRef}
          id="carousels"
          className="scroll-mt-[60px] bg-ink text-ice"
        >
          <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
            {/* Saved-only filter banner */}
            {showSavedOnly && (
              <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border border-sage/70 bg-pine/50 px-4 py-3 text-[13px] text-ice">
                <span className="font-mono text-[12px] text-sage">
                  Showing saved works only · {carouselWorks.length} carousel{carouselWorks.length === 1 ? '' : 's'} · {postWorks.length} post{postWorks.length === 1 ? '' : 's'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowSavedOnly(false)}
                  className="border border-sage bg-sage px-3 py-1 text-[12px] font-medium text-ink hover:bg-glacier hover:border-glacier transition-colors"
                >
                  Show All Works
                </button>
              </div>
            )}

            {/* Section 1 Heading + Shared Search / Discipline / View Controls */}
            <div className="flex flex-col gap-6 border-b border-line pb-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="font-mono text-[11px] text-sage tabular-nums">
                  Section 01 · {String(stats.carouselCount).padStart(2, '0')} Multi-Slide Decks
                </p>
                <h2 className="mt-1 text-[clamp(1.85rem,3.4vw,2.75rem)] font-bold leading-[1.03] tracking-[-0.03em] text-ice">
                  Carousels
                </h2>
                <p className="mt-2 max-w-[46ch] text-[14px] text-mist">
                  Swipe through multi-slide Instagram decks directly in the grid, or open any deck full screen to inspect every frame.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[190px] sm:flex-initial sm:w-[220px]">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mist"
                  />
                  <input
                    type="search"
                    aria-label="Search carousels and posts"
                    placeholder="Search title, tool, or code..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-[42px] w-full border border-line bg-panel pl-9 pr-8 text-[13px] text-ice placeholder:text-mist/65 focus:border-glacier"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-mist hover:text-sage"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <label className="sr-only" htmlFor="category-filter">
                  Filter by discipline
                </label>
                <select
                  id="category-filter"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="h-[42px] border border-line bg-panel px-3 text-[13px] font-medium text-ice"
                >
                  <option value="All">All Disciplines</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>

                <div className="flex border border-line bg-panel" role="group" aria-label="View mode">
                  <button
                    type="button"
                    aria-pressed={viewMode === 'grid'}
                    aria-label="Grid view"
                    onClick={() => setViewMode('grid')}
                    className={`flex h-[40px] w-[40px] items-center justify-center transition-colors ${
                      viewMode === 'grid' ? 'bg-glacier text-ink' : 'bg-panel text-mist hover:text-ice hover:bg-panel-alt'
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-pressed={viewMode === 'index'}
                    aria-label="Index table view"
                    onClick={() => setViewMode('index')}
                    className={`flex h-[40px] w-[40px] items-center justify-center border-l border-line transition-colors ${
                      viewMode === 'index' ? 'bg-glacier text-ink' : 'bg-panel text-mist hover:text-ice hover:bg-panel-alt'
                    }`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active results count */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[12px] font-mono text-mist tabular-nums">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span data-testid="carousels-count">
                  Showing {carouselWorks.length} of {stats.carouselCount} carousels
                </span>
                {REORDER_ENABLED && (
                  <span className="text-sage" data-testid="carousel-reorder-status">
                    {canReorder
                      ? 'Drag cards to reorder · saves automatically'
                      : 'Clear filters & switch to Grid view to drag-reorder'}
                  </span>
                )}
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-sage underline underline-offset-2 hover:text-glacier"
                >
                  Reset filters
                </button>
              )}
            </div>

            {/* Carousels Grid / Index / Empty */}
            <div className="mt-6">
              {carouselWorks.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 border border-line bg-panel px-6 py-14 text-center">
                  <p className="text-[18px] font-semibold text-ice">
                    {showSavedOnly ? 'No saved carousels yet.' : 'No carousels match your filters.'}
                  </p>
                  <p className="max-w-[38ch] text-[14px] text-mist">
                    {showSavedOnly
                      ? 'Tap the bookmark icon on any carousel card to save it to your shortlist.'
                      : 'Try clearing the search or picking a different discipline.'}
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="border border-sage bg-sage px-5 py-2 text-[13px] font-medium text-ink hover:bg-glacier hover:border-glacier"
                  >
                    Show All Carousels
                  </button>
                </div>
              ) : viewMode === 'grid' ? (
                <div
                  className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  data-testid="carousels-grid"
                >
                  {carouselWorks.map((work, i) => (
                    <WorkCard
                      key={work.id}
                      work={work}
                      saved={savedSet.has(work.id)}
                      onOpen={(workId, slideIndex) => setViewerState({ workId, slideIndex })}
                      onToggleSave={handleToggleSave}
                      onDropFiles={handleDropFilesOnCard}
                      priority={i < 4}
                      reorderable={canReorder}
                      isDragging={draggedCarouselId === work.id}
                      isDropTarget={dragOverCarouselId === work.id && draggedCarouselId !== work.id}
                      onReorderStart={(id) => setDraggedCarouselId(id)}
                      onReorderEnter={(id) => {
                        if (draggedCarouselId && draggedCarouselId !== id) setDragOverCarouselId(id);
                      }}
                      onReorderDrop={handleReorderCarousel}
                      onReorderEnd={() => {
                        setDraggedCarouselId(null);
                        setDragOverCarouselId(null);
                      }}
                    />
                  ))}
                </div>
              ) : (
                <WorkIndexTable
                  works={carouselWorks}
                  savedIds={savedSet}
                  sortKey={sortKey}
                  sortDir={sortDir}
                  onSort={handleSort}
                  onOpen={(workId, slideIndex) => setViewerState({ workId, slideIndex })}
                  onToggleSave={handleToggleSave}
                />
              )}
            </div>
          </div>
        </section>

        {/* Clear visual break between Carousels and Posts */}
        <PixelStaircase topColor="#07090B" bottomColor="#0E1418" accentColor="#43B89E" variant="wave" height={24} />

        {/* SECTION 2: POSTS (Deep Cool Slate Surface) */}
        <section
          ref={postsSectionRef}
          id="posts"
          className="scroll-mt-[60px] bg-panel text-ice border-t border-line"
        >
          <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
            <div className="flex flex-col gap-3 border-b border-line pb-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="font-mono text-[11px] text-glacier tabular-nums">
                  Section 02 · {String(stats.individualCount).padStart(2, '0')} Standalone Pieces
                </p>
                <h2 className="mt-1 text-[clamp(1.85rem,3.4vw,2.75rem)] font-bold leading-[1.03] tracking-[-0.03em] text-ice">
                  Posts
                </h2>
                <p className="mt-2 max-w-[46ch] text-[14px] text-mist">
                  Standalone editorial graphics, data infographics, event posters, campaign visuals, motion reels, and podcast thumbnails.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[12px] text-mist tabular-nums">
                <span data-testid="posts-count">
                  Showing {postWorks.length} of {stats.individualCount} posts
                </span>
                {REORDER_ENABLED && (
                  <span className="text-sage" data-testid="reorder-status">
                    {canReorder
                      ? 'Drag cards to reorder · saves automatically'
                      : 'Clear filters & switch to Grid view to drag-reorder'}
                  </span>
                )}
              </div>
            </div>

            {/* Posts Grid / Index / Empty */}
            <div className="mt-6">
              {postWorks.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 border border-line bg-ink px-6 py-14 text-center">
                  <p className="text-[18px] font-semibold text-ice">
                    {showSavedOnly ? 'No saved posts yet.' : 'No posts match your filters.'}
                  </p>
                  <p className="max-w-[38ch] text-[14px] text-mist">
                    {showSavedOnly
                      ? 'Tap the bookmark icon on any post card to save it to your shortlist.'
                      : 'Try clearing the search or picking a different discipline.'}
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="border border-sage bg-sage px-5 py-2 text-[13px] font-medium text-ink hover:bg-glacier hover:border-glacier"
                  >
                    Show All Posts
                  </button>
                </div>
              ) : viewMode === 'grid' ? (
                <div
                  className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  data-testid="posts-grid"
                >
                  {postWorks.map((work) => (
                    <WorkCard
                      key={work.id}
                      work={work}
                      saved={savedSet.has(work.id)}
                      onOpen={(workId, slideIndex) => setViewerState({ workId, slideIndex })}
                      onToggleSave={handleToggleSave}
                      onDropFiles={handleDropFilesOnCard}
                      reorderable={canReorder}
                      isDragging={draggedPostId === work.id}
                      isDropTarget={dragOverPostId === work.id && draggedPostId !== work.id}
                      onReorderStart={(id) => setDraggedPostId(id)}
                      onReorderEnter={(id) => {
                        if (draggedPostId && draggedPostId !== id) setDragOverPostId(id);
                      }}
                      onReorderDrop={handleReorderPost}
                      onReorderEnd={() => {
                        setDraggedPostId(null);
                        setDragOverPostId(null);
                      }}
                    />
                  ))}
                </div>
              ) : (
                <WorkIndexTable
                  works={postWorks}
                  savedIds={savedSet}
                  sortKey={sortKey}
                  sortDir={sortDir}
                  onSort={handleSort}
                  onOpen={(workId, slideIndex) => setViewerState({ workId, slideIndex })}
                  onToggleSave={handleToggleSave}
                />
              )}
            </div>
          </div>
        </section>

        {/* Subtle editorial marquee ribbon divider */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-y border-line bg-fjord py-3 font-mono text-[12px] font-medium text-ice"
        >
          <div className="marquee-track">
            {Array.from({ length: 8 }).map((_, i) => (
              <span key={i} className="whitespace-nowrap px-6">
                {DESIGNER_NAME} · {DESIGNER_ROLE} · {stats.carouselCount} carousels · {stats.individualCount} posts
              </span>
            ))}
          </div>
        </div>

        {/* Obsidian Footer */}
        <footer className="bg-panel text-ice">
          <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
              <div>
                <p className="text-[22px] font-bold tracking-[-0.03em] text-sage">{DESIGNER_NAME}</p>
                <p className="mt-1 font-mono text-[11px] text-glacier">{DESIGNER_ROLE}</p>
                <p className="mt-3 max-w-[36ch] text-[14px] leading-relaxed text-mist">
                  An interactive portfolio of {stats.carouselCount} multi-slide Instagram carousels and {stats.individualCount} standalone social posts spanning editorial design, campaigns, infographics, and motion.
                </p>
                <a
                  href={`mailto:${DESIGNER_EMAIL}`}
                  className="mt-4 inline-flex items-center gap-2 font-mono text-[12px] text-ice hover:text-sage underline underline-offset-4 transition-colors"
                >
                  <Mail className="h-3.5 w-3.5 text-sage" />
                  <span>{DESIGNER_EMAIL}</span>
                </a>
              </div>

              <div className="flex flex-col gap-2 text-[14px]">
                <p className="font-mono text-[11px] text-glacier mb-1">Explore</p>
                <button
                  type="button"
                  onClick={() => handleNavigateSection('carousels')}
                  className="self-start text-ice hover:text-sage hover:underline underline-offset-4"
                >
                  Carousels ({stats.carouselCount})
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigateSection('individual')}
                  className="self-start text-ice hover:text-sage hover:underline underline-offset-4"
                >
                  Posts ({stats.individualCount})
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigateSection('saved')}
                  className="self-start text-ice hover:text-sage hover:underline underline-offset-4"
                >
                  Saved Shortlist ({stats.savedCount})
                </button>
              </div>

              <div className="flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-2.5 text-[14px]">
                  <p className="font-mono text-[11px] text-glacier mb-0.5">Connect</p>
                  {INSTAGRAM_LINKS.map((ig) => (
                    <a
                      key={ig.handle}
                      href={ig.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex self-start items-center gap-2 font-mono text-[13px] text-ice transition-colors hover:text-sage hover:underline underline-offset-4"
                    >
                      <InstagramIcon className="h-4 w-4 text-glacier" />
                      <span>{ig.handle}</span>
                    </a>
                  ))}
                  <a
                    href={`mailto:${DESIGNER_EMAIL}`}
                    className="inline-flex self-start items-center gap-2 font-mono text-[13px] text-ice transition-colors hover:text-sage hover:underline underline-offset-4"
                  >
                    <Mail className="h-4 w-4 text-sage" />
                    <span>Email</span>
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="self-start md:self-end font-mono text-[12px] text-mist hover:text-sage"
                >
                  Back to top ↑
                </button>
              </div>
            </div>
          </div>
          <PixelStaircase topColor="#0E1418" bottomColor="#4C9AE6" accentColor="#43B89E" variant="wave" height={20} />
        </footer>
      </main>

      {/* Inline non-blocking toast notice */}
      {notice && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 border border-sage bg-sage px-4 py-3 text-[13px] font-medium text-ink"
        >
          {notice}
        </div>
      )}

      {/* Fullscreen Interactive Carousel Viewer */}
      {activeViewerWork && (
        <CarouselViewerModal
          work={activeViewerWork}
          initialSlide={viewerState?.slideIndex ?? 0}
          saved={savedSet.has(activeViewerWork.id)}
          onClose={() => setViewerState(null)}
          onToggleSave={handleToggleSave}
          onPrevWork={() => stepViewerWork(-1)}
          onNextWork={() => stepViewerWork(1)}
        />
      )}

      {/* Drag-and-Drop Upload & Manage Studio */}
      {uploadModal.open && (
        <UploadManagerModal
          works={works}
          initialTab={uploadModal.tab}
          initialWorkId={uploadModal.workId}
          onClose={() => setUploadModal((m) => ({ ...m, open: false }))}
          onUpdateWork={handleUpdateWork}
          onCreateWork={handleCreateWork}
          onDeleteWork={handleDeleteWork}
          onReplaceAllWorks={(nextWorks) => {
            setWorks(nextWorks);
            showNotice(`Loaded ${nextWorks.length} works from backup.`);
          }}
          onResetToSeed={handleResetToSeed}
        />
      )}

      {/* Desktop Swiss raster cursor reticle */}
      <CursorReticle />
    </div>
  );
}

export default App;
