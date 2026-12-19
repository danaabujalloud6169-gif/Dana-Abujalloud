export type WorkKind = 'individual' | 'carousel';

export type PosterPattern =
  | 'grid-headline'
  | 'staircase'
  | 'concentric'
  | 'split-field'
  | 'index-table'
  | 'diagonal-bar'
  | 'dot-matrix'
  | 'rule-stack';

export type PosterSurface =
  | 'sodium'
  | 'ink'
  | 'paper'
  | 'cobalt'
  | 'rose'
  | 'emerald'
  | 'lavender'
  | 'coral'
  | 'mint';

export interface CarouselSlide {
  id: string;
  title: string;
  caption: string;
  imageUrl?: string;
  videoUrl?: string;
  fit?: 'cover' | 'contain';
  surface: PosterSurface;
  accent: PosterSurface;
  pattern: PosterPattern;
  kicker?: string;
  displayStat?: string;
  bulletNotes?: string[];
}

export interface PortfolioWork {
  id: string;
  code: string;
  kind: WorkKind;
  title: string;
  category: string;
  year: number;
  dateLabel: string;
  caption: string;
  tools: string[];
  palette: string[];
  slides: CarouselSlide[];
  featured?: boolean;
  isCustom?: boolean;
}

export type FilterKind = 'all' | 'individual' | 'carousel' | 'saved';
export type ViewMode = 'grid' | 'index';
export type SortKey = 'code' | 'title' | 'year' | 'slides' | 'category';
export type SortDirection = 'asc' | 'desc';

export interface FilterCriteria {
  kind: FilterKind;
  category: string;
  query: string;
  savedIds: string[];
}

export interface PortfolioStats {
  individualCount: number;
  carouselCount: number;
  totalWorks: number;
  totalSlides: number;
  savedCount: number;
}
