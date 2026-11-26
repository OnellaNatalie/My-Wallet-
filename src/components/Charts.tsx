import React, { useState } from "react";
import { formatMoney, type WeeklyBarPoint } from "../utils/financeMath";
import type { ExpenseCategory } from "../types/finance";

interface DailySeriesPoint {
  day: number;
  actualCumulative: number | null;
  budgetPace: number;
}

const PASTEL_PALETTE = [
  { hex: "#9E87EC", barBg: "from-[#B8A5F5] to-[#8D72E4]", dot: "bg-[#9E87EC]" },
  { hex: "#F598AA", barBg: "from-[#FFB6C4] to-[#EE7D93]", dot: "bg-[#F598AA]" },
  { hex: "#F9B363", barBg: "from-[#FFC98A] to-[#F29638]", dot: "bg-[#F9B363]" },
  { hex: "#FBD570", barBg: "from-[#FFE59B] to-[#F3C043]", dot: "bg-[#FBD570]" },
  { hex: "#9FD58A", barBg: "from-[#BBE8A8] to-[#7AC164]", dot: "bg-[#9FD58A]" },
  { hex: "#7AB7F2", barBg: "from-[#A2D0FC] to-[#569BE4]", dot: "bg-[#7AB7F2]" },
  { hex: "#B595EC", barBg: "from-[#CEB6F8] to-[#9874DE]", dot: "bg-[#B595EC]" },
];

export function ColorfulWeeklyBarChart({
  bars,
  currency,
}: {
  bars: WeeklyBarPoint[];
  currency: string;
}) {
  const [selectedIdx, setSelectedIdx] = useState<number>(bars.length - 1);
  const maxVal = Math.max(1000, ...bars.map((b) => b.amount));
  const activeBar = bars[selectedIdx] ?? bars[bars.length - 1];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-[#6E6095] dark:text-[#AFA2D9]">
          Tap a bar for daily spend
        </span>
        {activeBar && (
          <span className="font-mono-num font-semibold text-[#2D234A] dark:text-[#F6F2FF]">
            {activeBar.label} · {formatMoney(activeBar.amount, currency)}
          </span>
        )}
      </div>

      <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end h-44 pt-4">
        {bars.map((bar, idx) => {
          const pct = Math.max(12, Math.round((bar.amount / maxVal) * 100));
          const color = PASTEL_PALETTE[idx % PASTEL_PALETTE.length];
          const isSelected = idx === selectedIdx;

          return (
            <button
              key={bar.dateIso}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              onMouseEnter={() => setSelectedIdx(idx)}
              className="h-full flex flex-col items-center justify-end gap-2 group focus:outline-none"
            >
              <div className="w-full flex-1 flex items-end justify-center">
                <div
                  className={`w-full max-w-[34px] rounded-2xl bg-gradient-to-b ${color.barBg} transition-all duration-300 clay-tile ${
                    isSelected ? "scale-105 ring-2 ring-[#7D64DF]/40 dark:ring-white/30" : "opacity-90 group-hover:opacity-100"
                  }`}
                  style={{ height: `${bar.amount === 0 ? 10 : pct}%` }}
                />
              </div>
              <span
                className={`text-[11px] font-medium ${
                  isSelected
                    ? "text-[#654DC7] dark:text-[#D1C4FF] font-bold"
                    : "text-[#7D70A3] dark:text-[#A598CF]"
                }`}
              >
                {bar.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ColorfulDonutChart({
  items,
  currency,
}: {
  items: Array<{ category: ExpenseCategory; amount: number; share: number }>;
  currency: string;
}) {
  const topItems = items.slice(0, 5);
  const total = topItems.reduce((sum, i) => sum + i.amount, 0);

  if (topItems.length === 0 || total === 0) {
    return (
      <p className="text-sm text-[#7A6C9E] dark:text-[#A699CF] py-8 text-center">
        Log expenses to see your colorful category donut.
      </p>
    );
  }

  const size = 148;
  const stroke = 24;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativePct = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full -rotate-90 drop-shadow-sm">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            className="stroke-[#EFE9FA] dark:stroke-[#2B2445]"
            strokeWidth={stroke}
          />
          {topItems.map((item, idx) => {
            const pct = item.amount / total;
            const dashLength = pct * circumference;
            const dashOffset = -cumulativePct * circumference;
            cumulativePct += pct;
            const color = PASTEL_PALETTE[idx % PASTEL_PALETTE.length];
            return (
              <circle
                key={item.category}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={color.hex}
                strokeWidth={stroke}
                strokeDasharray={`${dashLength} ${circumference}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="butt"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
          <span className="text-[10px] font-medium text-[#7B6DA0] dark:text-[#ACA0D6]">
            Top 5
          </span>
          <span className="font-mono-num text-xs font-bold text-[#2D234A] dark:text-[#F6F2FF]">
            {formatMoney(total, currency)}
          </span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-2.5 min-w-0">
        {topItems.map((item, idx) => {
          const color = PASTEL_PALETTE[idx % PASTEL_PALETTE.length];
          return (
            <div key={item.category} className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${color.dot}`} />
                <span className="font-medium text-[#372B59] dark:text-[#ECE6FF] truncate">
                  {item.category}
                </span>
              </div>
              <span className="font-mono-num font-semibold text-[#2D234A] dark:text-[#F6F2FF] shrink-0">
                {Math.round(item.share)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface SpendingPaceChartProps {
  series: DailySeriesPoint[];
  currency: string;
  monthlyBudgetCap: number;
}

export function SpendingPaceChart({
  series,
  currency,
  monthlyBudgetCap,
}: SpendingPaceChartProps) {
  const [hoverDay, setHoverDay] = useState<number | null>(null);

  if (series.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-sm text-[#7A6C9E] dark:text-[#A699CF]">
        No daily data yet this month.
      </div>
    );
  }

  const width = 560;
  const height = 210;
  const padLeft = 58;
  const padRight = 14;
  const padTop = 16;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const actualValues = series
    .map((p) => p.actualCumulative)
    .filter((v): v is number => v !== null);
  const maxActual = actualValues.length > 0 ? Math.max(...actualValues) : 0;
  const maxY = Math.max(monthlyBudgetCap * 1.1, maxActual * 1.1, 1000);

  const xForDay = (day: number) =>
    padLeft + ((day - 1) / Math.max(1, series.length - 1)) * plotW;
  const yForVal = (val: number) =>
    padTop + plotH - Math.min(1, Math.max(0, val / maxY)) * plotH;

  const pacePath = series
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"}${xForDay(p.day).toFixed(1)},${yForVal(p.budgetPace).toFixed(1)}`
    )
    .join(" ");

  const actualPoints = series.filter((p) => p.actualCumulative !== null);
  const actualPath = actualPoints
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"}${xForDay(p.day).toFixed(1)},${yForVal(
          p.actualCumulative as number
        ).toFixed(1)}`
    )
    .join(" ");

  const areaPath =
    actualPoints.length > 0
      ? `${actualPath} L${xForDay(actualPoints[actualPoints.length - 1].day).toFixed(1)},${(
          padTop + plotH
        ).toFixed(1)} L${xForDay(actualPoints[0].day).toFixed(1)},${(padTop + plotH).toFixed(1)} Z`
      : "";

  const latestActual = actualPoints[actualPoints.length - 1];
  const activePoint =
    hoverDay !== null ? series.find((p) => p.day === hoverDay) ?? latestActual : latestActual;

  const yTicks = [0, 0.5, 1].map((ratio) => ({
    val: maxY * ratio,
    y: yForVal(maxY * ratio),
  }));

  const xTicks = [1, Math.round(series.length / 2), series.length];

  const formatCompactAxis = (val: number) => {
    if (val >= 1000) return `${Math.round(val / 1000)}k`;
    return `${Math.round(val)}`;
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-[#3B2F63] dark:text-[#E8E0FF] font-medium">
            <span className="w-3 h-1 bg-[#8B72E5] dark:bg-[#B29EFF] inline-block rounded-full" />
            Actual Spend
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#7A6C9E] dark:text-[#A699CF]">
            <span className="w-3 h-0.5 border-t-2 border-dashed border-[#B4A7DB] dark:border-[#63568C] inline-block" />
            Budget Pace ({formatMoney(monthlyBudgetCap, currency)})
          </span>
        </div>

        {activePoint && (
          <div className="font-mono-num text-xs text-[#594B82] dark:text-[#D5C9FA]">
            Day {activePoint.day} ·{" "}
            <span className="font-semibold text-[#2D234A] dark:text-[#F6F2FF]">
              {activePoint.actualCumulative !== null
                ? formatMoney(activePoint.actualCumulative, currency)
                : "Upcoming"}
            </span>{" "}
            <span className="text-[#8B7EB0] dark:text-[#9689C2]">
              / {formatMoney(activePoint.budgetPace, currency)}
            </span>
          </div>
        )}
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto select-none touch-pan-y"
          onMouseLeave={() => setHoverDay(null)}
          role="img"
          aria-label="Cumulative monthly spending versus budget pace chart"
        >
          <defs>
            <linearGradient id="lavenderAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8B72E5" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#8B72E5" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {yTicks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={padLeft}
                y1={tick.y}
                x2={width - padRight}
                y2={tick.y}
                className="stroke-[#EFE8FA] dark:stroke-[#2D2548]"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-[#887AAB] dark:fill-[#9D90C7] text-[10px] font-mono-num"
              >
                {formatCompactAxis(tick.val)}
              </text>
            </g>
          ))}

          {xTicks.map((d) => (
            <text
              key={d}
              x={xForDay(d)}
              y={height - 6}
              textAnchor="middle"
              className="fill-[#887AAB] dark:fill-[#9D90C7] text-[10px] font-mono-num"
            >
              Day {d}
            </text>
          ))}

          <path
            d={pacePath}
            fill="none"
            className="stroke-[#B9ACE0] dark:stroke-[#5F5386]"
            strokeWidth="1.75"
            strokeDasharray="4 4"
          />

          {areaPath && <path d={areaPath} fill="url(#lavenderAreaGrad)" />}

          {actualPath && (
            <path
              d={actualPath}
              fill="none"
              className="stroke-[#8B72E5] dark:stroke-[#B29EFF]"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {activePoint && activePoint.actualCumulative !== null && (
            <g>
              <line
                x1={xForDay(activePoint.day)}
                y1={padTop}
                x2={xForDay(activePoint.day)}
                y2={padTop + plotH}
                className="stroke-[#8B72E5]/40"
                strokeWidth="1"
              />
              <circle
                cx={xForDay(activePoint.day)}
                cy={yForVal(activePoint.actualCumulative)}
                r="5"
                className="fill-[#8B72E5] dark:fill-[#B29EFF] stroke-white dark:stroke-[#1B162C]"
                strokeWidth="2.5"
              />
            </g>
          )}

          {series.map((p) => {
            const colWidth = plotW / series.length;
            return (
              <rect
                key={p.day}
                x={xForDay(p.day) - colWidth / 2}
                y={padTop}
                width={colWidth}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHoverDay(p.day)}
                onClick={() => setHoverDay(p.day)}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
}

interface CategoryBreakdownChartProps {
  items: Array<{ category: ExpenseCategory; amount: number; share: number }>;
  currency: string;
}

export function CategoryBreakdownChart({ items, currency }: CategoryBreakdownChartProps) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-[#7A6C9E] dark:text-[#A699CF] py-6 text-center">
        Log an expense to see your category breakdown.
      </p>
    );
  }

  return (
    <div className="space-y-3.5">
      {items.slice(0, 6).map((item, idx) => {
        const palette = PASTEL_PALETTE[idx % PASTEL_PALETTE.length];
        return (
          <div key={item.category} className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-1 text-sm">
              <span className="font-medium text-[#372B59] dark:text-[#ECE6FF]">
                {item.category}
              </span>
              <span className="font-mono-num text-[#372B59] dark:text-[#D5C9FA] text-xs sm:text-sm">
                {formatMoney(item.amount, currency)}{" "}
                <span className="text-xs text-[#8A7CAE] dark:text-[#998CC4]">
                  · {Math.round(item.share)}%
                </span>
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#EFE9FA] dark:bg-[#2B2445] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 bg-gradient-to-r ${palette.barBg}`}
                style={{ width: `${Math.max(4, Math.min(100, item.share))}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
