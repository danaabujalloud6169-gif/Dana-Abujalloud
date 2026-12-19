import { useEffect, useRef } from 'react';

/**
 * Non-blocking Swiss raster cursor follower for desktop fine-pointer devices.
 * Uses a demand-driven rAF loop that settles cleanly when idle.
 */
export function CursorReticle() {
  const boxRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || prefersReduced) return;

    const box = boxRef.current;
    const dot = dotRef.current;
    if (!box || !dot) return;

    let tx = -100;
    let ty = -100;
    let cx = -100;
    let cy = -100;
    let hovering = false;
    let pressed = false;
    let visible = false;
    let rafId = 0;

    const isInteractive = (el: EventTarget | null): boolean => {
      if (!(el instanceof Element)) return false;
      return Boolean(
        el.closest('button, a, select, input, textarea, [role="button"], article[data-testid^="work-card-"]')
      );
    };

    const applyStyles = () => {
      const size = pressed ? 18 : hovering ? 34 : 20;
      const opacity = visible ? 1 : 0;

      box.style.opacity = `${opacity}`;
      box.style.width = `${size}px`;
      box.style.height = `${size}px`;
      box.style.transform = `translate3d(${(cx - size / 2).toFixed(1)}px, ${(cy - size / 2).toFixed(1)}px, 0)`;
      box.style.borderColor = hovering ? '#4C9AE6' : 'rgba(67, 184, 158, 0.85)';
      box.style.backgroundColor = hovering ? 'rgba(76, 154, 230, 0.08)' : 'transparent';

      dot.style.opacity = `${opacity}`;
      dot.style.transform = `translate3d(${(tx - 2).toFixed(1)}px, ${(ty - 2).toFixed(1)}px, 0)`;
    };

    const tick = () => {
      rafId = 0;
      const dx = tx - cx;
      const dy = ty - cy;
      cx += dx * 0.25;
      cy += dy * 0.25;
      applyStyles();
      if (Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        cx = tx;
        cy = ty;
        applyStyles();
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if (!visible) {
        cx = e.clientX;
        cy = e.clientY;
        visible = true;
      }
      tx = e.clientX;
      ty = e.clientY;
      hovering = isInteractive(e.target);
      schedule();
    };

    const onDown = () => {
      pressed = true;
      applyStyles();
    };
    const onUp = () => {
      pressed = false;
      applyStyles();
    };
    const onLeave = () => {
      visible = false;
      applyStyles();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] hidden md:block overflow-hidden">
      <div
        ref={boxRef}
        className="fixed left-0 top-0 border transition-[width,height,border-color,background-color,opacity] duration-150 ease-out"
        style={{ opacity: 0, width: 20, height: 20 }}
      />
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-1 w-1 bg-sage transition-opacity duration-150"
        style={{ opacity: 0 }}
      />
    </div>
  );
}
