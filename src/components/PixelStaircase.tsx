import { useState, type PointerEvent } from 'react';

interface PixelStaircaseProps {
  topColor?: string;
  bottomColor?: string;
  accentColor?: string;
  variant?: 'wave' | 'steps';
  height?: number;
}

export function PixelStaircase({
  topColor = '#07090B',
  bottomColor = '#43B89E',
  accentColor = '#4C9AE6',
  variant = 'steps',
  height = 28,
}: PixelStaircaseProps) {
  const cols = 36;
  const rows = 4;
  const pattern =
    variant === 'steps'
      ? [0, 0, 1, 1, 2, 2, 3, 3, 3, 2, 2, 1, 1, 0, 0, 0, 1, 2, 3, 3, 2, 1, 0, 0, 2, 2, 3, 3, 3, 1, 1, 0, 0, 1, 2, 3]
      : [0, 1, 2, 3, 3, 2, 1, 0, 1, 2, 2, 1, 0, 0, 1, 2, 3, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0, 0, 1, 1, 2, 3, 3, 2, 1, 0];

  const [hoverCol, setHoverCol] = useState<number | null>(null);

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / Math.max(1, rect.width);
    setHoverCol(Math.floor(ratio * cols));
  };

  return (
    <div
      aria-hidden="true"
      onPointerMove={handleMove}
      onPointerLeave={() => setHoverCol(null)}
      className="w-full overflow-hidden leading-none select-none"
      style={{ backgroundColor: topColor, height }}
    >
      <svg
        viewBox={`0 0 ${cols} ${rows}`}
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
        className="block h-full w-full"
      >
        {Array.from({ length: cols }).map((_, x) => {
          const baseLevel = pattern[x % pattern.length];
          const dist = hoverCol === null ? 999 : Math.abs(x - hoverCol);
          const lift = dist === 0 ? 3 : dist === 1 ? 2 : dist === 2 ? 1 : 0;
          const level = Math.min(rows, baseLevel + lift);
          const isAccent = x % 7 === 3 || dist <= 1;
          return (
            <g key={x}>
              <rect
                x={x}
                y={rows - level}
                width={1}
                height={level}
                fill={isAccent ? accentColor : bottomColor}
                style={{ transition: 'y 110ms steps(2, end), height 110ms steps(2, end), fill 120ms linear' }}
              />
              {level === rows && (
                <rect x={x} y={0} width={1} height={1} fill={dist <= 1 ? bottomColor : accentColor} />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
