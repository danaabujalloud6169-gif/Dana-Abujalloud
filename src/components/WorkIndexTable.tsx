import { ArrowDown, ArrowUp, Bookmark } from 'lucide-react';
import { PortfolioWork, SortDirection, SortKey } from '../types/portfolio';
import { SlideArtwork } from './SlideArtwork';

interface WorkIndexTableProps {
  works: PortfolioWork[];
  savedIds: Set<string>;
  sortKey: SortKey;
  sortDir: SortDirection;
  onSort: (key: SortKey) => void;
  onOpen: (workId: string, initialSlide: number) => void;
  onToggleSave: (workId: string) => void;
}

export function WorkIndexTable({
  works,
  savedIds,
  sortKey,
  sortDir,
  onSort,
  onOpen,
  onToggleSave,
}: WorkIndexTableProps) {
  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) return null;
    return sortDir === 'asc' ? (
      <ArrowUp className="ml-1 inline h-3.5 w-3.5 text-sage" />
    ) : (
      <ArrowDown className="ml-1 inline h-3.5 w-3.5 text-sage" />
    );
  };

  return (
    <div className="overflow-x-auto border border-line bg-panel text-ice">
      <table className="w-full min-w-[680px] border-collapse text-left text-[14px]">
        <thead>
          <tr className="border-b-2 border-sage/70 bg-panel-alt font-mono text-[11px] text-mist">
            <th className="px-4 py-3 font-medium">
              <button type="button" onClick={() => onSort('code')} className="whitespace-nowrap hover:text-ice">
                Code{renderSortIcon('code')}
              </button>
            </th>
            <th className="px-4 py-3 font-medium">Preview</th>
            <th className="px-4 py-3 font-medium">
              <button type="button" onClick={() => onSort('title')} className="whitespace-nowrap hover:text-ice">
                Title{renderSortIcon('title')}
              </button>
            </th>
            <th className="px-4 py-3 font-medium">Format</th>
            <th className="px-4 py-3 font-medium">
              <button type="button" onClick={() => onSort('category')} className="whitespace-nowrap hover:text-ice">
                Discipline{renderSortIcon('category')}
              </button>
            </th>
            <th className="px-4 py-3 text-right font-medium">
              <button type="button" onClick={() => onSort('slides')} className="whitespace-nowrap hover:text-ice">
                Slides{renderSortIcon('slides')}
              </button>
            </th>
            <th className="px-4 py-3 text-right font-medium">
              <button type="button" onClick={() => onSort('year')} className="whitespace-nowrap hover:text-ice">
                Year{renderSortIcon('year')}
              </button>
            </th>
            <th className="px-4 py-3 text-right font-medium">Save</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {works.map((work) => {
            const isSaved = savedIds.has(work.id);
            return (
              <tr
                key={work.id}
                className="group transition-colors hover:bg-fjord/60"
              >
                <td className="px-4 py-3 font-mono text-[12px] text-glacier tabular-nums whitespace-nowrap">
                  {work.code}
                </td>
                <td className="px-4 py-2">
                  <button
                    type="button"
                    onClick={() => onOpen(work.id, 0)}
                    aria-label={`Inspect ${work.title}`}
                    className="block h-12 w-10 overflow-hidden border border-line"
                  >
                    <SlideArtwork
                      slide={work.slides[0]}
                      code={work.code}
                      slideIndex={0}
                      totalSlides={work.slides.length}
                      thumbnail
                    />
                  </button>
                </td>
                <td className="px-4 py-3 font-semibold text-ice">
                  <button
                    type="button"
                    onClick={() => onOpen(work.id, 0)}
                    className="text-left hover:text-sage hover:underline underline-offset-2 transition-colors"
                  >
                    {work.title}
                  </button>
                </td>
                <td className="px-4 py-3 text-[13px] text-mist whitespace-nowrap">
                  {work.kind === 'carousel' ? 'Carousel' : 'Individual'}
                </td>
                <td className="px-4 py-3 text-[13px] text-ice/85 whitespace-nowrap">
                  {work.category}
                </td>
                <td className="px-4 py-3 text-right font-mono text-[13px] text-ice/90 tabular-nums">
                  {String(work.slides.length).padStart(2, '0')}
                </td>
                <td className="px-4 py-3 text-right font-mono text-[13px] text-mist tabular-nums">
                  {work.year}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onToggleSave(work.id)}
                    aria-pressed={isSaved}
                    aria-label={isSaved ? `Remove ${work.title} from saved` : `Save ${work.title}`}
                    className={`inline-flex h-8 w-8 items-center justify-center border transition-colors ${
                      isSaved
                        ? 'border-sage bg-sage text-ink'
                        : 'border-line bg-ink text-mist hover:border-sage hover:text-sage'
                    }`}
                  >
                    <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
