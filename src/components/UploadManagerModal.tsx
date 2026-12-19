import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { CarouselSlide, PortfolioWork, PosterPattern, PosterSurface, WorkKind } from '../types/portfolio';
import {
  nextWorkCode,
  reorderItems,
  validateImportedPortfolio,
  validateWorkDraft,
} from '../utils/portfolioLogic';
import { fileToDataUrl } from '../utils/storage';
import { SlideArtwork } from './SlideArtwork';

interface UploadManagerModalProps {
  works: PortfolioWork[];
  initialTab?: 'edit' | 'create' | 'backup';
  initialWorkId?: string | null;
  onClose: () => void;
  onUpdateWork: (updated: PortfolioWork) => void;
  onCreateWork: (created: PortfolioWork) => void;
  onDeleteWork: (workId: string) => void;
  onReplaceAllWorks: (nextWorks: PortfolioWork[]) => void;
  onResetToSeed: () => void;
}

const SURFACES: PosterSurface[] = ['sodium', 'paper', 'ink', 'cobalt', 'emerald', 'lavender', 'coral', 'mint', 'rose'];
const PATTERNS: PosterPattern[] = [
  'grid-headline',
  'split-field',
  'staircase',
  'concentric',
  'index-table',
  'diagonal-bar',
  'dot-matrix',
  'rule-stack',
];

function makeSlideFromImage(imageUrl: string, name: string, index: number, workId: string): CarouselSlide {
  return {
    id: `${workId}-u-${Date.now()}-${index}`,
    title: name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') || `Slide ${index + 1}`,
    caption: 'Uploaded artwork slide.',
    imageUrl,
    surface: SURFACES[index % SURFACES.length],
    accent: 'ink',
    pattern: PATTERNS[index % PATTERNS.length],
    kicker: `Slide ${String(index + 1).padStart(2, '0')}`,
  };
}

export function UploadManagerModal({
  works,
  initialTab = 'edit',
  initialWorkId = null,
  onClose,
  onUpdateWork,
  onCreateWork,
  onDeleteWork,
  onReplaceAllWorks,
  onResetToSeed,
}: UploadManagerModalProps) {
  const [tab, setTab] = useState<'edit' | 'create' | 'backup'>(initialTab);
  const [selectedId, setSelectedId] = useState<string>(initialWorkId || works[0]?.id || '');
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Edit state
  const selectedWork = works.find((w) => w.id === selectedId) || works[0];
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editYear, setEditYear] = useState('2026');
  const [editCaption, setEditCaption] = useState('');
  const [editTools, setEditTools] = useState('');
  const [editSlides, setEditSlides] = useState<CarouselSlide[]>([]);
  const [replaceMode, setReplaceMode] = useState<'replace' | 'append'>('append');

  // Create state
  const [newKind, setNewKind] = useState<WorkKind>('carousel');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Editorial');
  const [newYear, setNewYear] = useState('2026');
  const [newCaption, setNewCaption] = useState('');
  const [newTools, setNewTools] = useState('Figma');
  const [newSlides, setNewSlides] = useState<CarouselSlide[]>([]);

  const editFileRef = useRef<HTMLInputElement>(null);
  const createFileRef = useRef<HTMLInputElement>(null);
  const importFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  useEffect(() => {
    if (!selectedWork) return;
    setEditTitle(selectedWork.title);
    setEditCategory(selectedWork.category);
    setEditYear(String(selectedWork.year));
    setEditCaption(selectedWork.caption);
    setEditTools(selectedWork.tools.join(', '));
    setEditSlides(selectedWork.slides);
    setErrors({});
    setConfirmDelete(false);
  }, [selectedWork]);

  const readFilesAsSlides = async (files: FileList | File[], prefixId: string): Promise<CarouselSlide[]> => {
    const imageFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      setFeedback({ kind: 'err', text: 'Select PNG, JPG, or WebP image files.' });
      return [];
    }
    const results: CarouselSlide[] = [];
    for (let i = 0; i < imageFiles.length; i++) {
      const dataUrl = await fileToDataUrl(imageFiles[i]);
      results.push(makeSlideFromImage(dataUrl, imageFiles[i].name, i, prefixId));
    }
    return results;
  };

  const handleEditFiles = async (files: FileList | File[]) => {
    if (!selectedWork) return;
    const uploaded = await readFilesAsSlides(files, selectedWork.id);
    if (uploaded.length === 0) return;

    if (replaceMode === 'replace' || selectedWork.kind === 'individual') {
      setEditSlides(selectedWork.kind === 'individual' ? [uploaded[0]] : uploaded);
    } else {
      setEditSlides((prev) => [...prev, ...uploaded]);
    }
    setFeedback({
      kind: 'ok',
      text: `Loaded ${uploaded.length} image${uploaded.length === 1 ? '' : 's'}. Click Save Changes to persist.`,
    });
  };

  const handleCreateFiles = async (files: FileList | File[]) => {
    const uploaded = await readFilesAsSlides(files, 'new');
    if (uploaded.length === 0) return;
    if (newKind === 'individual') {
      setNewSlides([uploaded[0]]);
    } else {
      setNewSlides((prev) => [...prev, ...uploaded]);
    }
    setErrors((prev) => ({ ...prev, slides: '' }));
    setFeedback({ kind: 'ok', text: `Added ${uploaded.length} image slide${uploaded.length === 1 ? '' : 's'}.` });
  };

  const handleSaveEdit = () => {
    if (!selectedWork) return;
    const yearNum = Number.parseInt(editYear, 10);
    const check = validateWorkDraft({
      title: editTitle,
      category: editCategory,
      kind: selectedWork.kind,
      slideCount: editSlides.length,
      year: yearNum,
    });
    if (!check.valid) {
      setErrors(check.errors);
      setFeedback(null);
      return;
    }

    onUpdateWork({
      ...selectedWork,
      title: editTitle.trim(),
      category: editCategory.trim(),
      year: yearNum,
      dateLabel: `${yearNum}`,
      caption: editCaption.trim(),
      tools: editTools
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      slides: editSlides,
    });
    setErrors({});
    setFeedback({ kind: 'ok', text: `Saved updates to ${selectedWork.code}.` });
  };

  const handleCreateSubmit = () => {
    const yearNum = Number.parseInt(newYear, 10);
    const check = validateWorkDraft({
      title: newTitle,
      category: newCategory,
      kind: newKind,
      slideCount: newSlides.length,
      year: yearNum,
    });
    if (!check.valid) {
      setErrors(check.errors);
      setFeedback(null);
      return;
    }

    const code = nextWorkCode(works, newKind);
    const id = `${code.toLowerCase()}-${Date.now()}`;
    const created: PortfolioWork = {
      id,
      code,
      kind: newKind,
      title: newTitle.trim(),
      category: newCategory.trim(),
      year: yearNum,
      dateLabel: `${yearNum}`,
      caption: newCaption.trim() || 'Added via portfolio upload studio.',
      tools: newTools
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      palette: ['#43B89E', '#4C9AE6', '#07090B'],
      slides: newSlides,
      isCustom: true,
    };

    onCreateWork(created);
    setNewTitle('');
    setNewCaption('');
    setNewSlides([]);
    setErrors({});
    setFeedback({ kind: 'ok', text: `Created ${code} (${created.title}).` });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(works, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'folio27-portfolio-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ kind: 'ok', text: 'Exported portfolio backup JSON.' });
  };

  const handleImportJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const valid = validateImportedPortfolio(parsed);
      if (!valid) {
        setFeedback({ kind: 'err', text: 'Invalid portfolio JSON format.' });
        return;
      }
      onReplaceAllWorks(valid);
      setSelectedId(valid[0].id);
      setFeedback({ kind: 'ok', text: `Imported ${valid.length} portfolio works.` });
    } catch {
      setFeedback({ kind: 'err', text: 'Could not read that JSON file.' });
    } finally {
      e.target.value = '';
    }
  };

  const handleDropZone = (e: DragEvent<HTMLDivElement>, mode: 'edit' | 'create') => {
    e.preventDefault();
    if (e.dataTransfer.files?.length) {
      if (mode === 'edit') void handleEditFiles(e.dataTransfer.files);
      else void handleCreateFiles(e.dataTransfer.files);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Upload and manage works"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6"
      data-testid="upload-manager-modal"
    >
      <div className="flex max-h-[92vh] w-full max-w-[960px] flex-col border-2 border-line bg-panel text-ice">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line bg-pine px-5 py-4">
          <div>
            <h2 className="text-[20px] font-bold tracking-[-0.02em] text-ice">Upload &amp; Manage Works</h2>
            <p className="text-[12px] text-ice/80">
              Drop your real Instagram PNG/JPG exports directly into any post or carousel slot. Saved locally in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close upload studio"
            className="flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-ink text-ice hover:border-sage hover:bg-sage hover:text-ink transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode tabs */}
        <div className="flex overflow-x-auto border-b border-line bg-ink">
          {[
            { id: 'edit' as const, label: 'Edit & Replace Slides' },
            { id: 'create' as const, label: 'Add New Post / Carousel' },
            { id: 'backup' as const, label: 'Backup & Reset' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setFeedback(null);
                setErrors({});
              }}
              className={`whitespace-nowrap shrink-0 border-r border-line px-5 py-3 text-[13px] font-medium transition-colors ${
                tab === item.id ? 'bg-sage text-ink' : 'bg-ink text-mist hover:text-ice hover:bg-panel-alt'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Inline feedback banner */}
        {feedback && (
          <div
            role="status"
            className={`border-b border-line px-5 py-2.5 text-[13px] font-medium ${
              feedback.kind === 'ok' ? 'bg-pine text-ice' : 'bg-[#3A1919] text-[#F7C5C5]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Body */}
        <div className="studio-scroll min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
          {tab === 'edit' && selectedWork && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
              {/* Slot Picker */}
              <div className="flex flex-col gap-2">
                <label htmlFor="select-work" className="font-mono text-[11px] font-medium text-mist">
                  Choose Slot ({works.length})
                </label>
                <div className="studio-scroll max-h-[360px] overflow-y-auto border border-line divide-y divide-line">
                  {works.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setSelectedId(w.id)}
                      className={`flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-[13px] transition-colors ${
                        w.id === selectedWork.id
                          ? 'bg-sage text-ink font-medium'
                          : 'bg-ink text-ice hover:bg-panel-alt'
                      }`}
                    >
                      <span className="min-w-0 truncate">
                        <span className={`font-mono text-[11px] mr-1.5 tabular-nums ${w.id === selectedWork.id ? 'text-ink' : 'text-glacier'}`}>
                          {w.code}
                        </span>
                        {w.title}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] opacity-80 tabular-nums">
                        {w.slides.length}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Editor Form */}
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="edit-title" className="block font-mono text-[11px] text-mist">
                      Title
                    </label>
                    <input
                      id="edit-title"
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="mt-1 w-full border border-line bg-ink px-3 py-2 text-[14px] text-ice focus:border-glacier"
                    />
                    {errors.title && <p className="mt-1 text-[12px] font-medium text-[#F59B9B]">{errors.title}</p>}
                  </div>
                  <div>
                    <label htmlFor="edit-category" className="block font-mono text-[11px] text-mist">
                      Category
                    </label>
                    <input
                      id="edit-category"
                      type="text"
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className="mt-1 w-full border border-line bg-ink px-3 py-2 text-[14px] text-ice focus:border-glacier"
                    />
                    {errors.category && <p className="mt-1 text-[12px] font-medium text-[#F59B9B]">{errors.category}</p>}
                  </div>
                  <div>
                    <label htmlFor="edit-year" className="block font-mono text-[11px] text-mist">
                      Year
                    </label>
                    <input
                      id="edit-year"
                      type="number"
                      value={editYear}
                      onChange={(e) => setEditYear(e.target.value)}
                      className="mt-1 w-full border border-line bg-ink px-3 py-2 text-[14px] text-ice tabular-nums focus:border-glacier"
                    />
                    {errors.year && <p className="mt-1 text-[12px] font-medium text-[#F59B9B]">{errors.year}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="edit-caption" className="block font-mono text-[11px] text-mist">
                    Post Caption
                  </label>
                  <textarea
                    id="edit-caption"
                    rows={2}
                    value={editCaption}
                    onChange={(e) => setEditCaption(e.target.value)}
                    className="mt-1 w-full border border-line bg-ink px-3 py-2 text-[14px] text-ice focus:border-glacier"
                  />
                </div>

                <div>
                  <label htmlFor="edit-tools" className="block font-mono text-[11px] text-mist">
                    Tools (comma separated)
                  </label>
                  <input
                    id="edit-tools"
                    type="text"
                    value={editTools}
                    onChange={(e) => setEditTools(e.target.value)}
                    className="mt-1 w-full border border-line bg-ink px-3 py-2 text-[14px] text-ice focus:border-glacier"
                  />
                </div>

                {/* Upload / Drop zone */}
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => handleDropZone(e, 'edit')}
                  className="border border-dashed border-glacier/70 bg-fjord/30 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[13px] font-semibold text-ice">Drop images for {selectedWork.code}</p>
                      <p className="text-[12px] text-mist">
                        {selectedWork.kind === 'carousel'
                          ? 'Choose whether dropped images replace existing slides or append to the end.'
                          : 'Replaces the single post artwork.'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {selectedWork.kind === 'carousel' && (
                        <div className="flex border border-line text-[12px]">
                          <button
                            type="button"
                            onClick={() => setReplaceMode('replace')}
                            className={`px-2.5 py-1.5 ${replaceMode === 'replace' ? 'bg-glacier text-ink font-medium' : 'bg-ink text-mist hover:text-ice'}`}
                          >
                            Replace
                          </button>
                          <button
                            type="button"
                            onClick={() => setReplaceMode('append')}
                            className={`px-2.5 py-1.5 border-l border-line ${replaceMode === 'append' ? 'bg-glacier text-ink font-medium' : 'bg-ink text-mist hover:text-ice'}`}
                          >
                            Append
                          </button>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => editFileRef.current?.click()}
                        className="inline-flex items-center gap-1.5 border border-sage bg-sage px-3 py-1.5 text-[12px] font-medium text-ink hover:bg-glacier hover:border-glacier"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>Browse Files</span>
                      </button>
                      <input
                        ref={editFileRef}
                        type="file"
                        accept="image/*"
                        multiple={selectedWork.kind === 'carousel'}
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files) void handleEditFiles(e.target.files);
                          e.target.value = '';
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Slide list with reorder & delete */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[11px] text-mist tabular-nums">
                      Slides ({editSlides.length})
                    </span>
                    {errors.slides && (
                      <span className="text-[12px] font-medium text-[#F59B9B]">{errors.slides}</span>
                    )}
                  </div>
                  <div className="divide-y divide-line border border-line bg-ink">
                    {editSlides.map((slide, idx) => (
                      <div key={slide.id} className="flex items-center gap-3 p-2.5">
                        <div className="h-14 w-11 shrink-0 overflow-hidden border border-line">
                          <SlideArtwork
                            slide={slide}
                            code={selectedWork.code}
                            slideIndex={idx}
                            totalSlides={editSlides.length}
                            thumbnail
                          />
                        </div>
                        <div className="min-w-0 flex-1 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                          <input
                            type="text"
                            aria-label={`Slide ${idx + 1} title`}
                            value={slide.title}
                            onChange={(e) => {
                              const val = e.target.value;
                              setEditSlides((prev) =>
                                prev.map((s, i) => (i === idx ? { ...s, title: val } : s))
                              );
                            }}
                            className="border border-line bg-panel px-2 py-1 text-[12px] text-ice focus:border-glacier"
                          />
                          <input
                            type="text"
                            aria-label={`Slide ${idx + 1} note`}
                            value={slide.caption}
                            onChange={(e) => {
                              const val = e.target.value;
                              setEditSlides((prev) =>
                                prev.map((s, i) => (i === idx ? { ...s, caption: val } : s))
                              );
                            }}
                            className="border border-line bg-panel px-2 py-1 text-[12px] text-ice focus:border-glacier"
                          />
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => setEditSlides((p) => reorderItems(p, idx, idx - 1))}
                            aria-label={`Move slide ${idx + 1} up`}
                            className="flex h-8 w-8 items-center justify-center border border-line text-ice disabled:opacity-30 hover:border-sage hover:text-sage"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === editSlides.length - 1}
                            onClick={() => setEditSlides((p) => reorderItems(p, idx, idx + 1))}
                            aria-label={`Move slide ${idx + 1} down`}
                            className="flex h-8 w-8 items-center justify-center border border-line text-ice disabled:opacity-30 hover:border-sage hover:text-sage"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={editSlides.length <= 1}
                            onClick={() => setEditSlides((p) => p.filter((_, i) => i !== idx))}
                            aria-label={`Delete slide ${idx + 1}`}
                            className="flex h-8 w-8 items-center justify-center border border-line text-ice disabled:opacity-30 hover:border-danger hover:text-danger"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                  <div>
                    {selectedWork.isCustom && (
                      confirmDelete ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteWork(selectedWork.id);
                              setConfirmDelete(false);
                              setFeedback({ kind: 'ok', text: `Deleted ${selectedWork.code}.` });
                            }}
                            className="border border-danger bg-danger px-3 py-2 text-[12px] font-medium text-ink"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(false)}
                            className="border border-line px-3 py-2 text-[12px] text-ice"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(true)}
                          className="border border-line px-3 py-2 text-[12px] text-mist hover:border-danger hover:text-danger"
                        >
                          Delete Custom Work
                        </button>
                      )
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveEdit}
                    className="border border-sage bg-sage px-5 py-2.5 text-[13px] font-medium text-ink transition-colors hover:bg-glacier hover:border-glacier"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'create' && (
            <div className="flex flex-col gap-5 max-w-[680px]">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] text-mist">Format</span>
                <div className="flex border border-line text-[13px]">
                  <button
                    type="button"
                    onClick={() => setNewKind('individual')}
                    className={`px-4 py-2 ${newKind === 'individual' ? 'bg-sage text-ink font-medium' : 'bg-ink text-mist hover:text-ice'}`}
                  >
                    Individual Post
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewKind('carousel')}
                    className={`px-4 py-2 border-l border-line ${newKind === 'carousel' ? 'bg-sage text-ink font-medium' : 'bg-ink text-mist hover:text-ice'}`}
                  >
                    Instagram Carousel
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="new-title" className="block font-mono text-[11px] text-mist">
                    Title
                  </label>
                  <input
                    id="new-title"
                    type="text"
                    placeholder="e.g. Variable Font Axis Study"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="mt-1 w-full border border-line bg-ink px-3 py-2 text-[14px] text-ice placeholder:text-mist/55 focus:border-glacier"
                  />
                  {errors.title && <p className="mt-1 text-[12px] font-medium text-[#F59B9B]">{errors.title}</p>}
                </div>

                <div>
                  <label htmlFor="new-category" className="block font-mono text-[11px] text-mist">
                    Discipline
                  </label>
                  <input
                    id="new-category"
                    type="text"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="mt-1 w-full border border-line bg-ink px-3 py-2 text-[14px] text-ice focus:border-glacier"
                  />
                  {errors.category && <p className="mt-1 text-[12px] font-medium text-[#F59B9B]">{errors.category}</p>}
                </div>

                <div>
                  <label htmlFor="new-year" className="block font-mono text-[11px] text-mist">
                    Year
                  </label>
                  <input
                    id="new-year"
                    type="number"
                    value={newYear}
                    onChange={(e) => setNewYear(e.target.value)}
                    className="mt-1 w-full border border-line bg-ink px-3 py-2 text-[14px] text-ice tabular-nums focus:border-glacier"
                  />
                  {errors.year && <p className="mt-1 text-[12px] font-medium text-[#F59B9B]">{errors.year}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="new-caption" className="block font-mono text-[11px] text-mist">
                    Caption
                  </label>
                  <textarea
                    id="new-caption"
                    rows={2}
                    placeholder="Short editorial context for the lightbox sidebar..."
                    value={newCaption}
                    onChange={(e) => setNewCaption(e.target.value)}
                    className="mt-1 w-full border border-line bg-ink px-3 py-2 text-[14px] text-ice placeholder:text-mist/55 focus:border-glacier"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="new-tools" className="block font-mono text-[11px] text-mist">
                    Tools (comma separated)
                  </label>
                  <input
                    id="new-tools"
                    type="text"
                    value={newTools}
                    onChange={(e) => setNewTools(e.target.value)}
                    className="mt-1 w-full border border-line bg-ink px-3 py-2 text-[14px] text-ice focus:border-glacier"
                  />
                </div>
              </div>

              {/* Create slide uploader */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleDropZone(e, 'create')}
                className="border border-dashed border-glacier/70 bg-fjord/30 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[14px] font-semibold text-ice">
                      Upload {newKind === 'carousel' ? 'Carousel Slides (2+)' : 'Post Image'}
                    </p>
                    <p className="text-[12px] text-mist">
                      Drag files here, pick from your device, or add a typographic poster slide.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => createFileRef.current?.click()}
                      className="inline-flex items-center gap-1.5 border border-sage bg-sage px-3 py-2 text-[12px] font-medium text-ink hover:bg-glacier hover:border-glacier"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload Images</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const idx = newSlides.length;
                        setNewSlides((prev) => [
                          ...prev,
                          {
                            id: `draft-${Date.now()}-${idx}`,
                            title: newTitle.trim() ? `${newTitle.trim()} — ${idx + 1}` : `Draft Slide ${idx + 1}`,
                            caption: newCaption.trim() || 'Typographic slide draft.',
                            surface: SURFACES[idx % SURFACES.length],
                            accent: 'ink',
                            pattern: PATTERNS[idx % PATTERNS.length],
                            kicker: `Slide ${String(idx + 1).padStart(2, '0')}`,
                          },
                        ]);
                        setErrors((prev) => ({ ...prev, slides: '' }));
                      }}
                      className="inline-flex items-center gap-1.5 border border-line bg-ink px-3 py-2 text-[12px] font-medium text-ice hover:border-glacier hover:text-glacier"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Poster Slide</span>
                    </button>
                  </div>
                  <input
                    ref={createFileRef}
                    type="file"
                    accept="image/*"
                    multiple={newKind === 'carousel'}
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files) void handleCreateFiles(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </div>
                {errors.slides && <p className="mt-2 text-[12px] font-medium text-[#F59B9B]">{errors.slides}</p>}

                {newSlides.length > 0 && (
                  <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                    {newSlides.map((s, idx) => (
                      <div key={s.id} className="relative w-20 shrink-0 border border-line">
                        <div className="aspect-[4/5]">
                          <SlideArtwork slide={s} code="NEW" slideIndex={idx} totalSlides={newSlides.length} thumbnail />
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove draft slide ${idx + 1}`}
                          onClick={() => setNewSlides((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute right-0.5 top-0.5 flex h-5 w-5 items-center justify-center bg-ink text-sage border border-sage"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleCreateSubmit}
                  className="border border-sage bg-sage px-5 py-2.5 text-[13px] font-medium text-ink transition-colors hover:bg-glacier hover:border-glacier"
                >
                  Add to Portfolio
                </button>
              </div>
            </div>
          )}

          {tab === 'backup' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex flex-col justify-between gap-4 border border-line bg-ink p-4">
                <div>
                  <h3 className="text-[16px] font-semibold text-ice">Export JSON Backup</h3>
                  <p className="mt-1 text-[13px] text-mist">
                    Download your entire portfolio including uploaded slides, captions, and custom carousels.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center justify-center gap-2 border border-sage bg-sage px-4 py-2.5 text-[13px] font-medium text-ink hover:bg-glacier hover:border-glacier"
                >
                  <Download className="h-4 w-4" />
                  <span>Export JSON</span>
                </button>
              </div>

              <div className="flex flex-col justify-between gap-4 border border-line bg-ink p-4">
                <div>
                  <h3 className="text-[16px] font-semibold text-ice">Import JSON Backup</h3>
                  <p className="mt-1 text-[13px] text-mist">
                    Restore a previously exported archive file straight into your browser storage.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => importFileRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 border border-glacier bg-transparent px-4 py-2.5 text-[13px] font-medium text-glacier hover:bg-glacier hover:text-ink"
                >
                  <Upload className="h-4 w-4" />
                  <span>Import File</span>
                </button>
                <input
                  ref={importFileRef}
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={handleImportJson}
                />
              </div>

              <div className="flex flex-col justify-between gap-4 border border-line bg-ink p-4">
                <div>
                  <h3 className="text-[16px] font-semibold text-ice">Reset Archive</h3>
                  <p className="mt-1 text-[13px] text-mist">
                    Restore the default 6 individual posts and 22 starter carousels.
                  </p>
                </div>
                {confirmReset ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetToSeed();
                        setConfirmReset(false);
                        setFeedback({ kind: 'ok', text: 'Portfolio reset to default archive.' });
                      }}
                      className="flex-1 border border-danger bg-danger px-3 py-2.5 text-[12px] font-medium text-ink"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="border border-line px-3 py-2.5 text-[12px] text-ice"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center justify-center gap-2 border border-line bg-panel px-4 py-2.5 text-[13px] font-medium text-ice hover:border-danger hover:text-danger"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Reset to Default</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
