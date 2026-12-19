import { useEffect, useRef } from 'react';

interface InteractiveRasterHeroProps {
  cellSize?: number;
}

/**
 * Interactive pixel-grid raster backdrop for the hero section.
 * Illuminates nearby square cells in cool mineral green and glacier blue
 * as the pointer sweeps across, plus crisp hairline crosshair guides.
 * Demand-driven rAF loop stops automatically once cells settle.
 */
export function InteractiveRasterHero({ cellSize = 36 }: InteractiveRasterHeroProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let energy = new Float32Array(0);
    let tone = new Uint8Array(0);
    let pointerX = -9999;
    let pointerY = -9999;
    let pointerActive = false;
    let rafId = 0;

    const drawFrame = (): boolean => {
      ctx.clearRect(0, 0, width, height);

      // Subtle architectural grid
      ctx.strokeStyle = 'rgba(38, 56, 66, 0.38)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= width; x += cellSize) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = 0; y <= height; y += cellSize) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();

      let hasEnergy = false;
      const pcx = pointerActive ? Math.floor(pointerX / cellSize) : -999;
      const pcy = pointerActive ? Math.floor(pointerY / cellSize) : -999;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          let e = energy[idx];
          if (e <= 0.015) {
            energy[idx] = 0;
            e = 0;
          } else {
            hasEnergy = true;
            energy[idx] = e * 0.945;
          }

          // Continuous subtle raster illumination around active cursor
          let level = e;
          if (pointerActive) {
            const pdist = Math.hypot(c - pcx, r - pcy);
            if (pdist <= 3.1) {
              const glow = Math.max(0, 1 - pdist / 3.4) * 0.78;
              if (glow > level) level = glow;
            }
          }

          if (level <= 0.015) continue;

          const x = c * cellSize;
          const y = r * cellSize;
          const isBlue = tone[idx] === 1;
          const alpha = level * 0.34;
          ctx.fillStyle = isBlue
            ? `rgba(76, 154, 230, ${alpha.toFixed(3)})`
            : `rgba(67, 184, 158, ${alpha.toFixed(3)})`;
          ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);

          if (level > 0.25) {
            ctx.strokeStyle = isBlue
              ? `rgba(76, 154, 230, ${(level * 0.75).toFixed(3)})`
              : `rgba(67, 184, 158, ${(level * 0.75).toFixed(3)})`;
            ctx.strokeRect(x + 0.5, y + 0.5, cellSize - 1, cellSize - 1);
          }
        }
      }

      if (pointerActive) {
        const px = Math.round(pointerX) + 0.5;
        const py = Math.round(pointerY) + 0.5;

        ctx.strokeStyle = 'rgba(67, 184, 158, 0.26)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, height);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(76, 154, 230, 0.26)';
        ctx.beginPath();
        ctx.moveTo(0, py);
        ctx.lineTo(width, py);
        ctx.stroke();

        ctx.fillStyle = '#43B89E';
        ctx.fillRect(pointerX - 2, pointerY - 2, 4, 4);
      }

      return hasEnergy;
    };

    const schedule = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const tick = () => {
      rafId = 0;
      const keepGoing = drawFrame();
      if (keepGoing) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(width / cellSize);
      rows = Math.ceil(height / cellSize);
      energy = new Float32Array(cols * rows);
      tone = new Uint8Array(cols * rows);
      for (let i = 0; i < tone.length; i++) {
        tone[i] = (i * 7 + Math.floor(i / cols) * 3) % 5 === 0 ? 1 : 0;
      }
      drawFrame();
    };

    const stamp = (x: number, y: number) => {
      const cx = Math.floor(x / cellSize);
      const cy = Math.floor(y / cellSize);
      const radius = 3;
      for (let dy = -radius; dy <= radius; dy++) {
        const ny = cy + dy;
        if (ny < 0 || ny >= rows) continue;
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = cx + dx;
          if (nx < 0 || nx >= cols) continue;
          const dist = Math.hypot(dx, dy);
          if (dist <= radius + 0.15) {
            const idx = ny * cols + nx;
            const boost = Math.max(0, 1 - dist / (radius + 0.45));
            if (boost > energy[idx]) {
              energy[idx] = boost;
              tone[idx] = Math.abs(dx + dy) % 2 === 1 ? 1 : 0;
            }
          }
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = parent.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      pointerX = x;
      pointerY = y;
      pointerActive = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      if (pointerActive) {
        stamp(x, y);
        schedule();
      } else if (rafId === 0) {
        drawFrame();
      }
    };

    const onPointerLeave = () => {
      pointerActive = false;
      schedule();
    };

    resize();
    if (prefersReduced) {
      const onResize = () => resize();
      window.addEventListener('resize', onResize);
      return () => window.removeEventListener('resize', onResize);
    }

    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    parent.addEventListener('pointerleave', onPointerLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      parent.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [cellSize]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
