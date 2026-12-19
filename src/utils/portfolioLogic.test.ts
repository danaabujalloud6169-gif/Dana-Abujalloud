import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computePortfolioStats,
  filterWorks,
  formatSlideCounter,
  nextWorkCode,
  reorderItems,
  reorderPostsById,
  sortWorks,
  validateImportedPortfolio,
  validateWorkDraft,
  wrapSlideIndex,
} from './portfolioLogic';
import type { PortfolioWork } from '../types/portfolio';

const sampleWorks: PortfolioWork[] = [
  {
    id: 'ip-1',
    code: 'IP-01',
    kind: 'individual',
    title: 'Swiss Poster Study',
    category: 'Poster',
    year: 2026,
    dateLabel: 'Jan 2026',
    caption: 'Grid geometry experiment.',
    tools: ['Figma'],
    palette: ['#0A0A0A'],
    slides: [
      {
        id: 's1',
        title: 'Main Poster',
        caption: 'Single frame',
        surface: 'paper',
        accent: 'cobalt',
        pattern: 'grid-headline',
      },
    ],
  },
  {
    id: 'c-1',
    code: 'C-01',
    kind: 'carousel',
    title: 'Color Contrast Deck',
    category: 'Systems',
    year: 2025,
    dateLabel: 'Nov 2025',
    caption: 'Accessible ratios explained.',
    tools: ['Illustrator'],
    palette: ['#F3ACF0'],
    slides: [
      {
        id: 'cs1',
        title: 'Cover',
        caption: 'Intro',
        surface: 'sodium',
        accent: 'ink',
        pattern: 'split-field',
      },
      {
        id: 'cs2',
        title: 'Ratios',
        caption: '4.5:1 explained',
        surface: 'paper',
        accent: 'emerald',
        pattern: 'index-table',
      },
    ],
  },
  {
    id: 'c-2',
    code: 'C-02',
    kind: 'carousel',
    title: 'Type Hierarchy Notes',
    category: 'Typography',
    year: 2026,
    dateLabel: 'Feb 2026',
    caption: 'Modular scales for social.',
    tools: ['InDesign'],
    palette: ['#2BA676'],
    slides: [
      {
        id: 'ts1',
        title: 'Cover',
        caption: 'Scale',
        surface: 'ink',
        accent: 'sodium',
        pattern: 'rule-stack',
      },
      {
        id: 'ts2',
        title: 'Weights',
        caption: 'Pairing',
        surface: 'cobalt',
        accent: 'paper',
        pattern: 'staircase',
      },
      {
        id: 'ts3',
        title: 'Summary',
        caption: 'Takeaway',
        surface: 'paper',
        accent: 'ink',
        pattern: 'dot-matrix',
      },
    ],
  },
];

test('wrapSlideIndex wraps cleanly in both directions', () => {
  assert.equal(wrapSlideIndex(0, -1, 5), 4);
  assert.equal(wrapSlideIndex(4, 1, 5), 0);
  assert.equal(wrapSlideIndex(2, 1, 5), 3);
  assert.equal(wrapSlideIndex(0, 1, 0), 0);
});

test('formatSlideCounter pads slide numbers with zeros', () => {
  assert.equal(formatSlideCounter(0, 5), '01 / 05');
  assert.equal(formatSlideCounter(9, 12), '10 / 12');
  assert.equal(formatSlideCounter(20, 4), '04 / 04');
});

test('filterWorks filters by kind, category, saved ids, and query', () => {
  assert.equal(
    filterWorks(sampleWorks, { kind: 'carousel', category: 'All', query: '', savedIds: [] }).length,
    2
  );
  assert.equal(
    filterWorks(sampleWorks, { kind: 'individual', category: 'All', query: '', savedIds: [] }).length,
    1
  );
  assert.equal(
    filterWorks(sampleWorks, { kind: 'saved', category: 'All', query: '', savedIds: ['c-2'] }).length,
    1
  );
  assert.equal(
    filterWorks(sampleWorks, { kind: 'all', category: 'Systems', query: '', savedIds: [] })[0].id,
    'c-1'
  );
  assert.equal(
    filterWorks(sampleWorks, { kind: 'all', category: 'All', query: 'indesign', savedIds: [] })[0].id,
    'c-2'
  );
});

test('sortWorks orders by slides and year accurately', () => {
  const bySlidesDesc = sortWorks(sampleWorks, 'slides', 'desc');
  assert.deepEqual(
    bySlidesDesc.map((w) => w.id),
    ['c-2', 'c-1', 'ip-1']
  );

  const byYearAsc = sortWorks(sampleWorks, 'year', 'asc');
  assert.equal(byYearAsc[0].id, 'c-1');
});

test('computePortfolioStats tallies counts and total slides', () => {
  const stats = computePortfolioStats(sampleWorks, ['ip-1', 'c-1']);
  assert.deepEqual(stats, {
    individualCount: 1,
    carouselCount: 2,
    totalWorks: 3,
    totalSlides: 6,
    savedCount: 2,
  });
});

test('reorderItems moves elements without mutating input', () => {
  const input = ['a', 'b', 'c', 'd'];
  assert.deepEqual(reorderItems(input, 0, 2), ['b', 'c', 'a', 'd']);
  assert.deepEqual(input, ['a', 'b', 'c', 'd']);
});

test('reorderPostsById reorders posts, renumbers IP codes, and keeps carousels untouched', () => {
  const posts: PortfolioWork[] = [
    { ...sampleWorks[0], id: 'p-1', code: 'IP-01' },
    { ...sampleWorks[0], id: 'p-2', code: 'IP-02', title: 'Second' },
    { ...sampleWorks[0], id: 'p-3', code: 'IP-03', title: 'Third' },
    sampleWorks[1],
  ];
  const moved = reorderPostsById(posts, 'p-3', 'p-1');
  assert.deepEqual(
    moved.filter((w) => w.kind === 'individual').map((w) => [w.id, w.code]),
    [
      ['p-3', 'IP-01'],
      ['p-1', 'IP-02'],
      ['p-2', 'IP-03'],
    ]
  );
  assert.equal(moved.filter((w) => w.kind === 'carousel')[0].id, 'c-1');
});

test('validateWorkDraft enforces title, year, and carousel slide count', () => {
  const invalidCarousel = validateWorkDraft({
    title: '   ',
    category: '',
    kind: 'carousel',
    slideCount: 1,
    year: 2001,
  });
  assert.equal(invalidCarousel.valid, false);
  assert.ok(invalidCarousel.errors.title);
  assert.ok(invalidCarousel.errors.category);
  assert.ok(invalidCarousel.errors.year);
  assert.ok(invalidCarousel.errors.slides);

  const validPost = validateWorkDraft({
    title: 'New Poster',
    category: 'Poster',
    kind: 'individual',
    slideCount: 1,
    year: 2026,
  });
  assert.equal(validPost.valid, true);
});

test('nextWorkCode increments numeric suffix per work kind', () => {
  assert.equal(nextWorkCode(sampleWorks, 'individual'), 'IP-02');
  assert.equal(nextWorkCode(sampleWorks, 'carousel'), 'C-03');
});

test('validateImportedPortfolio accepts valid backup and rejects garbage', () => {
  assert.equal(validateImportedPortfolio([]), null);
  assert.equal(validateImportedPortfolio({ foo: 'bar' }), null);
  const parsed = validateImportedPortfolio(sampleWorks);
  assert.ok(parsed && parsed.length === 3);
});
