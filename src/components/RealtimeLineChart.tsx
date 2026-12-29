import React from 'react';

interface SeriesPoint {
  label?: string;
  value: number;
}

export const RealtimeLineChart: React.FC<{
  data: SeriesPoint[];
  height?: number;
  min?: number;
  max?: number;
  unit?: string;
  color?: string;
  label?: string;
}> = ({
  data,
  height = 140,
  min = 0,
  max = 120,
  unit = '',
  color = 'var(--aether-accent)',
  label,
}) => {
  const width = 440;
  const padX = 10;
  const padY = 12;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const safeData = data.length >= 2 ? data : [...data, { value: data[0]?.value ?? 0 }];
  const span = Math.max(1, max - min);

  const points = safeData.map((pt, i) => {
    const x = padX + (i / Math.max(1, safeData.length - 1)) * innerW;
    const clamped = Math.min(max, Math.max(min, pt.value));
    const y = padY + innerH - ((clamped - min) / span) * innerH;
    return { x, y, value: pt.value };
  });

  const pathD = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaD = `${pathD} L ${points[points.length - 1].x.toFixed(1)} ${(padY + innerH).toFixed(
    1
  )} L ${points[0].x.toFixed(1)} ${(padY + innerH).toFixed(1)} Z`;

  const latest = safeData[safeData.length - 1]?.value ?? 0;
  const avg = safeData.reduce((a, b) => a + b.value, 0) / safeData.length;
  const gradId = `grad-${Math.abs(label?.length ?? 5)}-${unit.replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <div className="w-full">
      {label && (
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-medium text-[var(--aether-text-secondary)]">{label}</span>
          <div className="flex items-center gap-3 font-mono-num">
            <span className="text-[var(--aether-text-muted)]">
              avg {avg.toFixed(1)}
              {unit}
            </span>
            <span className="font-semibold" style={{ color }}>
              {latest}
              {unit}
            </span>
          </div>
        </div>
      )}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full rounded-xl overflow-hidden border"
        style={{
          height,
          backgroundColor: 'var(--aether-surface-alt)',
          borderColor: 'var(--aether-stroke-soft)',
        }}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.34" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75].map((ratio) => {
          const y = padY + innerH * ratio;
          return (
            <line
              key={ratio}
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke="var(--aether-stroke)"
              strokeOpacity="0.35"
              strokeDasharray="3 4"
            />
          );
        })}

        <path d={areaD} fill={`url(#${gradId})`} />
        <path
          d={pathD}
          fill="none"
          stroke={color}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx={points[points.length - 1].x}
          cy={points[points.length - 1].y}
          r="3.8"
          fill={color}
        />
      </svg>
    </div>
  );
};
