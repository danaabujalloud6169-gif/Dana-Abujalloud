import {
  CarouselSlide,
  FilterCriteria,
  PortfolioStats,
  PortfolioWork,
  SortDirection,
  SortKey,
  WorkKind,
} from '../types/portfolio';

export function wrapSlideIndex(current: number, delta: number, total: number): number {
  if (total <= 0) return 0;
  return ((current + delta) % total + total) % total;
}

export function formatSlideCounter(index: number, total: number): string {
  const safeTotal = Math.max(1, total);
  const safeIdx = Math.min(Math.max(0, index), safeTotal - 1) + 1;
  return `${String(safeIdx).padStart(2, '0')} / ${String(safeTotal).padStart(2, '0')}`;
}

export function getCategories(works: PortfolioWork[]): string[] {
  const unique = new Set<string>();
  for (const w of works) {
    if (w.category.trim()) unique.add(w.category.trim());
  }
  return Array.from(unique).sort((a, b) => a.localeCompare(b));
}

export function filterWorks(works: PortfolioWork[], criteria: FilterCriteria): PortfolioWork[] {
  const q = criteria.query.trim().toLowerCase();
  const savedSet = new Set(criteria.savedIds);

  return works.filter((work) => {
    if (criteria.kind === 'individual' && work.kind !== 'individual') return false;
    if (criteria.kind === 'carousel' && work.kind !== 'carousel') return false;
    if (criteria.kind === 'saved' && !savedSet.has(work.id)) return false;

    if (criteria.category !== 'All' && work.category !== criteria.category) return false;

    if (q) {
      const haystack = [
        work.code,
        work.title,
        work.category,
        work.caption,
        work.tools.join(' '),
        ...work.slides.map((s) => `${s.title} ${s.caption}`),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}

export function sortWorks(
  works: PortfolioWork[],
  key: SortKey,
  direction: SortDirection
): PortfolioWork[] {
  const factor = direction === 'asc' ? 1 : -1;
  return [...works].sort((a, b) => {
    switch (key) {
      case 'code':
        if (a.kind !== b.kind) return (a.kind === 'individual' ? -1 : 1) * factor;
        return a.code.localeCompare(b.code, undefined, { numeric: true }) * factor;
      case 'title':
        return a.title.localeCompare(b.title) * factor;
      case 'category':
        return a.category.localeCompare(b.category) * factor;
      case 'year':
        return (a.year - b.year) * factor;
      case 'slides':
        return (a.slides.length - b.slides.length) * factor;
    }
  });
}

export function computePortfolioStats(works: PortfolioWork[], savedIds: string[]): PortfolioStats {
  let individualCount = 0;
  let carouselCount = 0;
  let totalSlides = 0;
  const savedSet = new Set(savedIds);
  let savedCount = 0;

  for (const w of works) {
    if (w.kind === 'individual') individualCount += 1;
    else carouselCount += 1;
    totalSlides += w.slides.length;
    if (savedSet.has(w.id)) savedCount += 1;
  }

  return {
    individualCount,
    carouselCount,
    totalWorks: works.length,
    totalSlides,
    savedCount,
  };
}

export function reorderItems<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length
  ) {
    return [...items];
  }
  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

function reorderKindById(
  works: PortfolioWork[],
  kind: WorkKind,
  prefix: 'IP' | 'C',
  draggedId: string,
  targetId: string
): PortfolioWork[] {
  if (draggedId === targetId) return works;
  const posts = works.filter((w) => w.kind === 'individual');
  const carousels = works.filter((w) => w.kind !== 'individual');
  const group = kind === 'individual' ? posts : carousels;
  const fromIdx = group.findIndex((item) => item.id === draggedId);
  const toIdx = group.findIndex((item) => item.id === targetId);
  if (fromIdx === -1 || toIdx === -1) return works;

  const reorderedGroup = reorderItems(group, fromIdx, toIdx).map((item, idx) => ({
    ...item,
    code: `${prefix}-${String(idx + 1).padStart(2, '0')}`,
  }));

  return kind === 'individual' ? [...reorderedGroup, ...carousels] : [...posts, ...reorderedGroup];
}

export function reorderPostsById(
  works: PortfolioWork[],
  draggedId: string,
  targetId: string
): PortfolioWork[] {
  return reorderKindById(works, 'individual', 'IP', draggedId, targetId);
}

export function reorderCarouselsById(
  works: PortfolioWork[],
  draggedId: string,
  targetId: string
): PortfolioWork[] {
  return reorderKindById(works, 'carousel', 'C', draggedId, targetId);
}

export interface WorkDraftValidation {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateWorkDraft(input: {
  title: string;
  category: string;
  kind: WorkKind;
  slideCount: number;
  year: number;
}): WorkDraftValidation {
  const errors: Record<string, string> = {};

  if (!input.title.trim()) {
    errors.title = 'Enter a title for this work.';
  } else if (input.title.trim().length > 80) {
    errors.title = 'Keep the title under 80 characters.';
  }

  if (!input.category.trim()) {
    errors.category = 'Choose or enter a discipline category.';
  }

  if (!Number.isInteger(input.year) || input.year < 2015 || input.year > 2035) {
    errors.year = 'Enter a year between 2015 and 2035.';
  }

  if (input.slideCount <= 0) {
    errors.slides = 'Add at least one image or slide.';
  } else if (input.kind === 'carousel' && input.slideCount < 2) {
    errors.slides = 'A carousel needs at least 2 slides. Switch format to Individual for a single frame.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function nextWorkCode(works: PortfolioWork[], kind: WorkKind): string {
  const prefix = kind === 'individual' ? 'IP' : 'C';
  let maxNum = 0;
  for (const w of works) {
    if (w.kind !== kind) continue;
    const match = /\d+/.exec(w.code);
    if (match) {
      const n = Number.parseInt(match[0], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `${prefix}-${String(maxNum + 1).padStart(2, '0')}`;
}

export function validateImportedPortfolio(raw: unknown): PortfolioWork[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const cleaned: PortfolioWork[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') return null;
    const obj = item as Partial<PortfolioWork>;
    if (
      typeof obj.id !== 'string' ||
      typeof obj.code !== 'string' ||
      (obj.kind !== 'individual' && obj.kind !== 'carousel') ||
      typeof obj.title !== 'string' ||
      !Array.isArray(obj.slides) ||
      obj.slides.length === 0
    ) {
      return null;
    }

    const validSlides: CarouselSlide[] = obj.slides.map((s, idx) => ({
      id: typeof s?.id === 'string' ? s.id : `${obj.id}-s${idx + 1}`,
      title: typeof s?.title === 'string' ? s.title : `Slide ${idx + 1}`,
      caption: typeof s?.caption === 'string' ? s.caption : '',
      imageUrl: typeof s?.imageUrl === 'string' ? s.imageUrl : undefined,
      videoUrl: typeof s?.videoUrl === 'string' ? s.videoUrl : undefined,
      fit: s?.fit === 'contain' || s?.fit === 'cover' ? s.fit : undefined,
      surface: s?.surface || 'paper',
      accent: s?.accent || 'cobalt',
      pattern: s?.pattern || 'grid-headline',
      kicker: typeof s?.kicker === 'string' ? s.kicker : undefined,
      displayStat: typeof s?.displayStat === 'string' ? s.displayStat : undefined,
      bulletNotes: Array.isArray(s?.bulletNotes)
        ? s.bulletNotes.filter((b): b is string => typeof b === 'string')
        : undefined,
    }));

    cleaned.push({
      id: obj.id,
      code: obj.code,
      kind: obj.kind,
      title: obj.title,
      category: typeof obj.category === 'string' ? obj.category : 'Editorial',
      year: typeof obj.year === 'number' ? obj.year : 2026,
      dateLabel: typeof obj.dateLabel === 'string' ? obj.dateLabel : String(obj.year ?? 2026),
      caption: typeof obj.caption === 'string' ? obj.caption : '',
      tools: Array.isArray(obj.tools)
        ? obj.tools.filter((t): t is string => typeof t === 'string')
        : [],
      palette: Array.isArray(obj.palette)
        ? obj.palette.filter((p): p is string => typeof p === 'string')
        : ['#43B89E', '#4C9AE6', '#07090B'],
      slides: validSlides,
      featured: Boolean(obj.featured),
      isCustom: Boolean(obj.isCustom),
    });
  }

  return cleaned;
}
