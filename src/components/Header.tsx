import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  savedCount: number;
  onNavigateSection: (section: 'top' | 'individual' | 'carousels' | 'saved' | 'manage') => void;
  onOpenUpload?: () => void;
}

export function Header({ savedCount, onNavigateSection, onOpenUpload }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLink = (section: 'top' | 'individual' | 'carousels' | 'saved' | 'manage') => {
    setMenuOpen(false);
    if (section === 'manage') {
      onOpenUpload?.();
    } else {
      onNavigateSection(section);
    }
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-ink/95 backdrop-blur-sm text-ice">
        <div className="mx-auto flex h-[56px] max-w-[1440px] items-center justify-between gap-8 px-4 sm:h-[60px] sm:px-6 lg:px-8">
          {/* Zone 1: Designer wordmark */}
          <button
            type="button"
            onClick={() => handleLink('top')}
            className="whitespace-nowrap shrink-0 text-[16px] sm:text-[18px] font-bold tracking-[-0.03em] text-ice hover:text-sage transition-colors"
          >
            Dana Abujalloud
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 lg:gap-7 text-[13px] font-medium text-mist"
          >
            <button
              type="button"
              onClick={() => handleLink('top')}
              className="whitespace-nowrap shrink-0 py-1 hover:text-ice hover:underline underline-offset-4 transition-colors"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => handleLink('carousels')}
              className="whitespace-nowrap shrink-0 py-1 hover:text-ice hover:underline underline-offset-4 transition-colors"
            >
              Carousels
            </button>
            <button
              type="button"
              onClick={() => handleLink('individual')}
              className="whitespace-nowrap shrink-0 py-1 hover:text-ice hover:underline underline-offset-4 transition-colors"
            >
              Posts
            </button>
            <button
              type="button"
              onClick={() => handleLink('saved')}
              className="whitespace-nowrap shrink-0 py-1 hover:text-ice hover:underline underline-offset-4 transition-colors tabular-nums"
            >
              Saved{savedCount > 0 ? ` (${savedCount})` : ''}
            </button>
          </nav>

          {/* Zone 3: Direct contact action (desktop) + menu button (mobile) */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="mailto:danaabujalloud6169@gmail.com"
              className="hidden sm:inline-flex items-center justify-center whitespace-nowrap shrink-0 border border-sage bg-sage px-4 py-2 text-[13px] font-medium text-ink transition-colors hover:bg-glacier hover:border-glacier hover:text-ink"
            >
              Contact
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-10 w-10 items-center justify-center border border-line text-ice hover:border-sage hover:text-sage md:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation overlay */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          className="fixed inset-x-0 top-[56px] bottom-0 z-30 flex flex-col justify-between bg-ink p-6 text-ice md:hidden"
        >
          <nav className="flex flex-col divide-y divide-line border-y border-line">
            {[
              { id: 'top' as const, label: 'Overview' },
              { id: 'carousels' as const, label: 'Carousels' },
              { id: 'individual' as const, label: 'Posts' },
              { id: 'saved' as const, label: `Saved${savedCount > 0 ? ` (${savedCount})` : ''}` },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLink(item.id)}
                className="flex items-center justify-between py-5 text-left text-[26px] font-semibold tracking-[-0.03em] hover:text-sage transition-colors"
              >
                <span>{item.label}</span>
                <span className="font-mono text-[13px] text-glacier">→</span>
              </button>
            ))}
          </nav>

          <a
            href="mailto:danaabujalloud6169@gmail.com"
            className="w-full border border-sage bg-sage py-4 text-center text-[15px] font-medium text-ink"
          >
            Email Dana Abujalloud
          </a>
        </div>
      )}
    </>
  );
}
