'use client';

import React, { useMemo } from 'react';
import { AreaChart, DataPoint, SeriesConfig } from '@/components/ui/area-chart';

// ── Developer Activity Data ───────────────────────────────────────────────────
function generateDevData(): DataPoint[] {
  const months = [
    new Date(2024, 0, 1), // Jan 2024
    new Date(2024, 1, 1),
    new Date(2024, 2, 1),
    new Date(2024, 3, 1),
    new Date(2024, 4, 1),
    new Date(2024, 5, 1),
    new Date(2024, 6, 1),
    new Date(2024, 7, 1),
    new Date(2024, 8, 1),
    new Date(2024, 9, 1),
    new Date(2024, 10, 1),
    new Date(2024, 11, 1),
    new Date(2025, 0, 1), // Jan 2025
    new Date(2025, 1, 1),
    new Date(2025, 2, 1),
  ];

  const learningDepth = [12, 18, 22, 28, 35, 42, 38, 50, 58, 65, 72, 80, 88, 92, 98];
  const buildOutput   = [5,  8,  14, 20, 18, 30, 35, 28, 42, 55, 60, 68, 75, 82, 90];

  return months.map((date, i) => ({
    date,
    learningDepth: learningDepth[i],
    buildOutput: buildOutput[i],
  }));
}

const SERIES: SeriesConfig[] = [
  {
    key: 'learningDepth',
    label: 'Learning',
    color: '#00B4FF',
    gradientId: 'grad-learning',
  },
  {
    key: 'buildOutput',
    label: 'Builds',
    color: '#60CFFF',
    gradientId: 'grad-builds',
  },
];

// ── Skill Growth Data (for Journey page) ─────────────────────────────────────
function generateSkillData(): DataPoint[] {
  const months = [
    new Date(2023, 8, 1),  // Sep 2023
    new Date(2023, 11, 1), // Dec 2023
    new Date(2024, 2, 1),  // Mar 2024
    new Date(2024, 5, 1),  // Jun 2024
    new Date(2024, 8, 1),  // Sep 2024
    new Date(2025, 0, 1),  // Jan 2025
    new Date(2025, 2, 1),  // Mar 2025
  ];

  const projects    = [0, 1, 3, 6, 10, 14, 18];
  const experiments = [0, 2, 5, 10, 18, 26, 34];

  return months.map((date, i) => ({
    date,
    projects: projects[i],
    experiments: experiments[i],
  }));
}

const SKILL_SERIES: SeriesConfig[] = [
  {
    key: 'projects',
    label: 'Projects',
    color: '#A78BFA',
    gradientId: 'grad-projects',
  },
  {
    key: 'experiments',
    label: 'Experiments',
    color: '#68D391',
    gradientId: 'grad-experiments',
  },
];

// ── Dashboard Activity Chart ──────────────────────────────────────────────────
export function DashboardActivityChart() {
  const data = useMemo(() => generateDevData(), []);

  return (
    <div
      style={{
        background: 'rgba(8, 12, 24, 0.6)',
        border: '1px solid rgba(0, 180, 255, 0.12)',
        borderRadius: 16,
        padding: '24px 24px 20px',
        boxShadow: '0 8px 40px rgba(0,0,0,0.4), 0 0 40px rgba(0,180,255,0.04)',
      }}
    >
      {/* Card header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <div
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 9,
              color: 'rgba(0,180,255,0.5)',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              marginBottom: 6,
            }}
          >
            // growth_metrics.ts
          </div>
          <h3
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 16,
              fontWeight: 700,
              color: '#F0F6FF',
              marginBottom: 2,
            }}
          >
            Learning Growth
          </h3>
          <p
            style={{
              fontSize: 12,
              color: 'rgba(139,165,200,0.6)',
              fontFamily: '"JetBrains Mono", monospace',
            }}
          >
            15-month developer activity overview
          </p>
        </div>
        <div
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 9,
            color: 'rgba(0,180,255,0.35)',
            letterSpacing: '0.15em',
            padding: '4px 10px',
            border: '1px solid rgba(0,180,255,0.12)',
            borderRadius: 6,
            background: 'rgba(0,180,255,0.04)',
          }}
        >
          2024 → 2025
        </div>
      </div>

      <AreaChart
        data={data}
        series={SERIES}
        height={240}
        margin={{ top: 16, right: 16, bottom: 36, left: 44 }}
        showGrid
        showTooltip
        formatYLabel={(v) => `${v}`}
        formatXLabel={(d) => d.toLocaleDateString('en-US', { month: 'short' })}
        formatTooltipValue={(v) => `${v} pts`}
      />
    </div>
  );
}

// ── Journey Growth Chart ──────────────────────────────────────────────────────
export function JourneyGrowthChart() {
  const data = useMemo(() => generateSkillData(), []);

  return (
    <div
      style={{
        background: 'rgba(8, 12, 24, 0.6)',
        border: '1px solid rgba(0, 180, 255, 0.12)',
        borderRadius: 16,
        padding: '24px 24px 20px',
        boxShadow: '0 8px 40px rgba(0,0,0,0.4), 0 0 40px rgba(0,180,255,0.04)',
      }}
    >
      {/* Card header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <div
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 9,
              color: 'rgba(0,180,255,0.5)',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              marginBottom: 6,
            }}
          >
            // output_tracker.ts
          </div>
          <h3
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 16,
              fontWeight: 700,
              color: '#F0F6FF',
              marginBottom: 2,
            }}
          >
            Build Output
          </h3>
          <p
            style={{
              fontSize: 12,
              color: 'rgba(139,165,200,0.6)',
              fontFamily: '"JetBrains Mono", monospace',
            }}
          >
            Projects & experiments over time
          </p>
        </div>
        <div
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 9,
            color: 'rgba(0,180,255,0.35)',
            letterSpacing: '0.15em',
            padding: '4px 10px',
            border: '1px solid rgba(0,180,255,0.12)',
            borderRadius: 6,
            background: 'rgba(0,180,255,0.04)',
          }}
        >
          Sep 2023 → Now
        </div>
      </div>

      <AreaChart
        data={data}
        series={SKILL_SERIES}
        height={220}
        margin={{ top: 16, right: 16, bottom: 36, left: 44 }}
        showGrid
        showTooltip
        formatYLabel={(v) => `${v}`}
        formatXLabel={(d) => d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })}
        formatTooltipValue={(v, key) => `${v} ${key === 'projects' ? 'projects' : 'experiments'}`}
      />
    </div>
  );
}
