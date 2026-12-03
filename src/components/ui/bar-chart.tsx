"use client";

// Групповая столбчатая диаграмма на чистом SVG: сетка, оси, скруглённые бары,
// hover-перекрестие с тултипом. Своя, а не chart-либа: нужен один тип графика,
// а тащить ради него 150 КБ зависимости и чужую темизацию — плохой размен.
// Цвета — CSS-переменные темы (fill="var(--success)"), поэтому светлая и
// тёмная темы работают сами.

import React, { useMemo, useRef, useState } from "react";

export type BarChartSeries = {
  key: string;
  label: string;
  /** CSS-значение цвета: var(--success), #0ab39c и т.п. */
  color: string;
};

export type BarChartPoint = { x: string; [series: string]: number | string };

/** Красивый максимум оси: 1/1.5/2/2.5/5 × 10^n — подписи круглые, не 137. */
export function niceMax(v: number): number {
  if (v <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const m = v / pow;
  if (m <= 1) return pow;
  if (m <= 1.5) return 1.5 * pow;
  if (m <= 2) return 2 * pow;
  if (m <= 2.5) return 2.5 * pow;
  if (m <= 5) return 5 * pow;
  return 10 * pow;
}

/** Подписи оси Y: ноль, красивый максимум и его половина. */
export function yTicks(max: number): number[] {
  const nice = niceMax(max);
  return [0, nice / 2, nice];
}

export function fmtAxis(v: number): string {
  if (v >= 1000) {
    const k = v / 1000;
    return `${Number.isInteger(k) ? k : k.toFixed(1)} тыс.`;
  }
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
}

const W = 720;
const H = 220;
const PAD_L = 46;
const PAD_R = 10;
const PAD_T = 12;
const PAD_B = 26;
const PLOT_W = W - PAD_L - PAD_R;
const PLOT_H = H - PAD_T - PAD_B;

export function BarChart({
  data,
  series,
  formatY = fmtAxis,
}: {
  data: BarChartPoint[];
  series: BarChartSeries[];
  formatY?: (v: number) => string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  const maxVal = useMemo(() => {
    let m = 0;
    for (const d of data) {
      for (const s of series) {
        const v = Number(d[s.key]) || 0;
        if (v > m) m = v;
      }
    }
    return niceMax(m);
  }, [data, series]);

  const ticks = useMemo(() => yTicks(maxVal), [maxVal]);
  const y = (v: number) => PAD_T + PLOT_H - (v / maxVal) * PLOT_H;
  const slotW = data.length ? PLOT_W / data.length : PLOT_W;
  const barW = Math.min(14, (slotW * 0.62) / Math.max(1, series.length));
  const groupW = barW * series.length;

  const labelEvery = Math.max(1, Math.ceil(data.length / 8));

  const onMove = (e: React.MouseEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || !data.length) return;
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const idx = Math.round((px - PAD_L - slotW / 2) / slotW);
    setHover(idx >= 0 && idx < data.length ? idx : null);
  };

  return (
    <div ref={ref} className="relative select-none">
      {/* Легенда — чипы с точками, как в референсе. */}
      <div className="mb-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        {series.map(s => (
          <span key={s.key} className="inline-flex items-center gap-1.5">
            <span
              className="size-2 rounded-full"
              style={{ background: s.color }}
            />
            {s.label}
          </span>
        ))}
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
        role="img"
      >
        {/* Сетка и подписи оси Y */}
        {ticks.map(t => (
          <g key={t}>
            <line
              x1={PAD_L}
              x2={W - PAD_R}
              y1={y(t)}
              y2={y(t)}
              className="stroke-border"
              strokeDasharray="3 4"
              strokeOpacity={t === 0 ? 1 : 0.5}
            />
            <text
              x={PAD_L - 6}
              y={y(t) + 3}
              textAnchor="end"
              className="fill-muted-foreground"
              fontSize="10"
            >
              {formatY(t)}
            </text>
          </g>
        ))}

        {/* Подсветка колонки под курсором */}
        {hover !== null && (
          <rect
            x={PAD_L + hover * slotW}
            y={PAD_T - 4}
            width={slotW}
            height={PLOT_H + 4}
            className="fill-muted"
            fillOpacity={0.5}
            rx={3}
          />
        )}

        {/* Бары */}
        {data.map((d, i) => {
          const cx = PAD_L + i * slotW + (slotW - groupW) / 2;
          return (
            <g key={d.x}>
              {series.map((s, j) => {
                const v = Number(d[s.key]) || 0;
                const h = Math.max(v === 0 ? 0 : 2, (v / maxVal) * PLOT_H);
                return (
                  <rect
                    key={s.key}
                    x={cx + j * barW}
                    y={PAD_T + PLOT_H - h}
                    width={Math.max(barW - 2, 1.5)}
                    height={h}
                    rx={Math.min(3, barW / 3)}
                    fill={s.color}
                    fillOpacity={hover === null || hover === i ? 1 : 0.45}
                  />
                );
              })}
              {i % labelEvery === 0 && (
                <text
                  x={PAD_L + i * slotW + slotW / 2}
                  y={H - 8}
                  textAnchor="middle"
                  className="fill-muted-foreground"
                  fontSize="10"
                >
                  {d.x}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Тултип поверх графика */}
      {hover !== null && data[hover] && (
        <div
          className="pointer-events-none absolute top-0 z-10 min-w-32 rounded-md border bg-popover px-3 py-2 text-xs shadow-md"
          style={{
            left: `${(((PAD_L + hover * slotW + slotW / 2) / W) * 100).toFixed(2)}%`,
            transform: `translateX(${hover > data.length / 2 ? "-110%" : "10%"})`,
          }}
        >
          <div className="mb-1 font-medium">{data[hover].x}</div>
          {series.map(s => (
            <div key={s.key} className="flex items-center gap-1.5">
              <span
                className="size-2 rounded-full"
                style={{ background: s.color }}
              />
              <span className="text-muted-foreground">{s.label}</span>
              <span className="ml-auto pl-3 font-medium tabular">
                {formatY(Number(data[hover][s.key]) || 0)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
