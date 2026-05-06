'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AreaClosed, Bar } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { GridRows, GridColumns } from '@visx/grid';
import { scaleTime, scaleLinear } from '@visx/scale';
import { localPoint } from '@visx/event';
import { LinearGradient } from '@visx/gradient';
import { max, extent, bisector } from 'd3-array';
import { Group } from '@visx/group';

import useMeasure from 'react-use-measure';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// ── Utility ──────────────────────────────────────────────────────────────────
function cn(...inputs: (string | undefined | null | boolean)[]) {
  return twMerge(clsx(inputs));
}

// ── Types ─────────────────────────────────────────────────────────────────────
export interface DataPoint {
  date: Date;
  [key: string]: number | Date;
}

export interface SeriesConfig {
  key: string;
  label: string;
  color: string;
  gradientId: string;
}

export interface AreaChartProps {
  data: DataPoint[];
  series: SeriesConfig[];
  height?: number;
  margin?: { top: number; right: number; bottom: number; left: number };
  className?: string;
  showGrid?: boolean;
  showTooltip?: boolean;
  formatXLabel?: (date: Date) => string;
  formatYLabel?: (value: number) => string;
  formatTooltipValue?: (value: number, key: string) => string;
  title?: string;
  subtitle?: string;
  animationDuration?: number;
}

interface TooltipData {
  x: number;
  y: number;
  points: { key: string; label: string; value: number; color: string }[];
  date: Date;
}

// ── Chart Context ─────────────────────────────────────────────────────────────
interface ChartContextValue {
  tooltip: TooltipData | null;
  setTooltip: (t: TooltipData | null) => void;
}

const ChartContext = createContext<ChartContextValue>({
  tooltip: null,
  setTooltip: () => {},
});

function useChartContext() {
  return useContext(ChartContext);
}

// ── Tooltip Portal ────────────────────────────────────────────────────────────
function TooltipPortal({
  tooltip,
  series,
  formatValue,
  containerRef,
}: {
  tooltip: TooltipData;
  series: SeriesConfig[];
  formatValue?: (value: number, key: string) => string;
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  const [pos, setPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    let x = tooltip.x + 16;
    let y = tooltip.y - 60;

    // Clamp to container bounds
    const tooltipWidth = 180;
    const tooltipHeight = 80 + tooltip.points.length * 28;
    if (x + tooltipWidth > rect.width) x = tooltip.x - tooltipWidth - 16;
    if (y < 0) y = 8;
    if (y + tooltipHeight > rect.height) y = rect.height - tooltipHeight - 8;

    setPos({ x, y });
  }, [tooltip, containerRef]);

  const dateStr = tooltip.date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

  return (
    <div
      style={{
        position: 'absolute',
        left: pos.x,
        top: pos.y,
        pointerEvents: 'none',
        zIndex: 50,
        transition: 'left 0.12s ease, top 0.12s ease',
      }}
    >
      <div
        style={{
          background: 'rgba(8, 14, 28, 0.96)',
          border: '1px solid rgba(0, 180, 255, 0.25)',
          borderRadius: 10,
          padding: '12px 16px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.6), 0 0 20px rgba(0,180,255,0.08)',
          backdropFilter: 'blur(12px)',
          minWidth: 160,
        }}
      >
        <div
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 10,
            color: 'rgba(0,180,255,0.6)',
            letterSpacing: '0.12em',
            marginBottom: 10,
            textTransform: 'uppercase',
          }}
        >
          {dateStr}
        </div>
        {tooltip.points.map((pt) => (
          <div
            key={pt.key}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              marginBottom: 6,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: pt.color,
                  boxShadow: `0 0 6px ${pt.color}`,
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 11,
                  color: 'rgba(240,246,255,0.55)',
                }}
              >
                {pt.label}
              </span>
            </div>
            <span
              style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 12,
                fontWeight: 700,
                color: pt.color,
              }}
            >
              {formatValue ? formatValue(pt.value, pt.key) : pt.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Inner Chart (SVG) ─────────────────────────────────────────────────────────
function InnerAreaChart({
  data,
  series,
  width,
  height,
  margin = { top: 20, right: 20, bottom: 40, left: 48 },
  showGrid = true,
  formatXLabel,
  formatYLabel,
  formatTooltipValue,
  containerRef,
}: {
  data: DataPoint[];
  series: SeriesConfig[];
  width: number;
  height: number;
  margin?: { top: number; right: number; bottom: number; left: number };
  showGrid?: boolean;
  formatXLabel?: (date: Date) => string;
  formatYLabel?: (value: number) => string;
  formatTooltipValue?: (value: number, key: string) => string;
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  const { setTooltip } = useChartContext();
  const [animProgress, setAnimProgress] = useState(0);
  const animRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const ANIM_DURATION = 900;

  useEffect(() => {
    setAnimProgress(0);
    startRef.current = null;
    const animate = (ts: number) => {
      if (!startRef.current) startRef.current = ts;
      const elapsed = ts - startRef.current;
      const progress = Math.min(elapsed / ANIM_DURATION, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimProgress(eased);
      if (progress < 1) {
        animRef.current = requestAnimationFrame(animate);
      }
    };
    animRef.current = requestAnimationFrame(animate);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [data]);

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const getDate = (d: DataPoint) => d.date;
  const bisectDate = bisector<DataPoint, Date>((d) => d.date).left;

  // Scales
  const xScale = useMemo(
    () =>
      scaleTime({
        range: [0, innerWidth],
        domain: extent(data, getDate) as [Date, Date],
      }),
    [data, innerWidth]
  );

  const allValues = useMemo(
    () => data.flatMap((d) => series.map((s) => d[s.key] as number)),
    [data, series]
  );

  const yScale = useMemo(
    () =>
      scaleLinear({
        range: [innerHeight, 0],
        domain: [0, (max(allValues) ?? 0) * 1.15],
        nice: true,
      }),
    [allValues, innerHeight]
  );

  // Animated clip path
  const clipWidth = innerWidth * animProgress;

  const handleMouseMove = useCallback(
    (event: React.MouseEvent<SVGRectElement>) => {
      const point = localPoint(event);
      if (!point) return;
      const x0 = xScale.invert(point.x - margin.left);
      const index = bisectDate(data, x0, 1);
      const d0 = data[index - 1];
      const d1 = data[index];
      if (!d0) return;
      const d = d1 && x0.valueOf() - d0.date.valueOf() > d1.date.valueOf() - x0.valueOf() ? d1 : d0;

      const points = series.map((s) => ({
        key: s.key,
        label: s.label,
        value: d[s.key] as number,
        color: s.color,
      }));

      setTooltip({
        x: xScale(d.date) + margin.left,
        y: Math.min(...points.map((p) => yScale(p.value))) + margin.top,
        points,
        date: d.date,
      });
    },
    [xScale, yScale, data, series, bisectDate, margin, setTooltip]
  );

  const handleMouseLeave = useCallback(() => {
    setTooltip(null);
  }, [setTooltip]);

  // Tick formatting
  const xTickFormat = formatXLabel ?? ((d: Date) => d.toLocaleDateString('en-US', { month: 'short' }));
  const yTickFormat = formatYLabel ?? ((v: number) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v)));

  const xTicks = xScale.ticks(Math.min(data.length, 6));
  const yTicks = yScale.ticks(5);

  return (
    <svg width={width} height={height} style={{ overflow: 'visible' }}>
      <defs>
        <clipPath id="chart-clip">
          <rect x={0} y={-margin.top} width={clipWidth} height={innerHeight + margin.top + margin.bottom} />
        </clipPath>
        {series.map((s) => (
          <LinearGradient
            key={s.gradientId}
            id={s.gradientId}
            from={s.color}
            to={s.color}
            fromOpacity={0.22}
            toOpacity={0.0}
            vertical
          />
        ))}
      </defs>

      <Group left={margin.left} top={margin.top}>
        {/* Grid */}
        {showGrid && (
          <>
            <GridRows
              scale={yScale}
              width={innerWidth}
              strokeDasharray="3,4"
              stroke="rgba(0,180,255,0.07)"
              strokeWidth={1}
            />
            <GridColumns
              scale={xScale}
              height={innerHeight}
              strokeDasharray="3,4"
              stroke="rgba(0,180,255,0.04)"
              strokeWidth={1}
            />
          </>
        )}

        {/* Area fills */}
        <g clipPath="url(#chart-clip)">
          {series.map((s) => (
            <AreaClosed
              key={`area-${s.key}`}
              data={data}
              x={(d) => xScale(getDate(d))}
              y={(d) => yScale(d[s.key] as number)}
              yScale={yScale}
              curve={curveMonotoneX}
              fill={`url(#${s.gradientId})`}
            />
          ))}

          {/* Lines */}
          {series.map((s) => (
            <AreaClosed
              key={`line-${s.key}`}
              data={data}
              x={(d) => xScale(getDate(d))}
              y={(d) => yScale(d[s.key] as number)}
              yScale={yScale}
              curve={curveMonotoneX}
              fill="transparent"
              stroke={s.color}
              strokeWidth={2}
              strokeOpacity={0.9}
            />
          ))}
        </g>

        {/* X Axis */}
        <g transform={`translate(0, ${innerHeight})`}>
          <line x1={0} x2={innerWidth} stroke="rgba(0,180,255,0.12)" strokeWidth={1} />
          {xTicks.map((tick, i) => (
            <g key={i} transform={`translate(${xScale(tick)}, 0)`}>
              <line y2={4} stroke="rgba(0,180,255,0.2)" />
              <text
                y={18}
                textAnchor="middle"
                fill="rgba(139,165,200,0.7)"
                fontSize={10}
                fontFamily='"JetBrains Mono", monospace'
              >
                {xTickFormat(tick)}
              </text>
            </g>
          ))}
        </g>

        {/* Y Axis */}
        <g>
          <line y1={0} y2={innerHeight} stroke="rgba(0,180,255,0.12)" strokeWidth={1} />
          {yTicks.map((tick, i) => (
            <g key={i} transform={`translate(0, ${yScale(tick)})`}>
              <line x2={-4} stroke="rgba(0,180,255,0.2)" />
              <text
                x={-10}
                textAnchor="end"
                dominantBaseline="middle"
                fill="rgba(139,165,200,0.7)"
                fontSize={10}
                fontFamily='"JetBrains Mono", monospace'
              >
                {yTickFormat(tick)}
              </text>
            </g>
          ))}
        </g>

        {/* Invisible hover bar */}
        <Bar
          x={0}
          y={0}
          width={innerWidth}
          height={innerHeight}
          fill="transparent"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{ cursor: 'crosshair' }}
        />
      </Group>
    </svg>
  );
}

// ── Main Export ───────────────────────────────────────────────────────────────
export function AreaChart({
  data,
  series,
  height = 280,
  margin,
  className,
  showGrid = true,
  showTooltip = true,
  formatXLabel,
  formatYLabel,
  formatTooltipValue,
  title,
  subtitle,
}: AreaChartProps) {
  const [tooltip, setTooltip] = useState<TooltipData | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [ref, bounds] = useMeasure();

  const contextValue = useMemo(() => ({ tooltip, setTooltip }), [tooltip]);

  return (
    <ChartContext.Provider value={contextValue}>
      <div
        ref={containerRef}
        className={cn('relative w-full', className)}
        style={{ position: 'relative' }}
      >
        {/* Header */}
        {(title || subtitle) && (
          <div style={{ marginBottom: 16 }}>
            {title && (
              <div
                style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'rgba(240,246,255,0.85)',
                  letterSpacing: '0.05em',
                  marginBottom: 2,
                }}
              >
                {title}
              </div>
            )}
            {subtitle && (
              <div
                style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 10,
                  color: 'rgba(139,165,200,0.55)',
                  letterSpacing: '0.08em',
                }}
              >
                {subtitle}
              </div>
            )}
          </div>
        )}

        {/* Legend */}
        <div style={{ display: 'flex', gap: 20, marginBottom: 12, flexWrap: 'wrap' }}>
          {series.map((s) => (
            <div key={s.key} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div
                style={{
                  width: 24,
                  height: 2,
                  background: s.color,
                  borderRadius: 1,
                  boxShadow: `0 0 6px ${s.color}80`,
                }}
              />
              <span
                style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 10,
                  color: 'rgba(139,165,200,0.7)',
                  letterSpacing: '0.08em',
                }}
              >
                {s.label}
              </span>
            </div>
          ))}
        </div>

        {/* Chart area */}
        <div ref={ref} style={{ width: '100%', height }}>
          {bounds.width > 0 && (
            <InnerAreaChart
              data={data}
              series={series}
              width={bounds.width}
              height={height}
              margin={margin}
              showGrid={showGrid}
              formatXLabel={formatXLabel}
              formatYLabel={formatYLabel}
              formatTooltipValue={formatTooltipValue}
              containerRef={containerRef}
            />
          )}
        </div>

        {/* Tooltip */}
        {showTooltip && tooltip && (
          <TooltipPortal
            tooltip={tooltip}
            series={series}
            formatValue={formatTooltipValue}
            containerRef={containerRef}
          />
        )}
      </div>
    </ChartContext.Provider>
  );
}

export default AreaChart;
