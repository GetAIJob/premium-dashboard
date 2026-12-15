import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { useMotion } from '../../../lib/motion';
import { describeSection } from '../../../lib/describe';
import type { Section } from '../../../config/types';
import { MODES } from '../../../config/modes';
import { loadPayload } from '../../../data/adapters/json-adapter';
import DashboardProvider, { useDashboard } from './DashboardProvider';
import SectionShell from './SectionShell';
import KpiRow from '../kpi/KpiRow';
import AreaTrendChart from '../charts/AreaTrendChart';
import RadarProfileChart from '../charts/RadarProfileChart';
import ScatterDriftChart from '../charts/ScatterDriftChart';
import BarCompareChart from '../charts/BarCompareChart';
import DonutChart from '../charts/DonutChart';
import HeatmapChart from '../charts/HeatmapChart';
import AlertTimeline from '../charts/AlertTimeline';
import InsightPanel from '../insights/InsightPanel';
import EmptyState from '../states/EmptyState';

function spanClass(span: Section['span']): string {
  switch (span) {
    case 'half':        return 'xl:col-span-3';
    case 'third':       return 'xl:col-span-2';
    case 'two-thirds':  return 'xl:col-span-4';
    case 'full':
    default:            return 'xl:col-span-6';
  }
}

function RenderSection({ section, index }: { section: Section; index: number }) {
  const ctx = useDashboard();
  const M = useMotion();
  if (section.type === 'kpi-row') {
    return (
      <M.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.04, duration: 0.4 }}
        className={`${spanClass(section.span)}`}
      >
        <KpiRow metricIds={section.kpiIds} />
      </M.div>
    );
  }

  if (section.type === 'insights') {
    return (
      <div className={spanClass(section.span)}>
        <SectionShell title={section.title} subtitle={section.subtitle} badge={section.badge}>
          <InsightPanel insightKey={section.insightKey} />
        </SectionShell>
      </div>
    );
  }

  if (section.type === 'chart') {
    const { chart } = section;
    const body = (() => {
      switch (chart.type) {
        case 'area-trend':
          return <AreaTrendChart dataKey={chart.dataKey} options={chart.options as any} />;
        case 'radar-profile':
          return <RadarProfileChart dataKey={chart.dataKey} options={chart.options as any} />;
        case 'scatter-drift':
          return <ScatterDriftChart dataKey={chart.dataKey} options={chart.options as any} />;
        case 'bar-compare':
          return <BarCompareChart dataKey={chart.dataKey} options={chart.options as any} />;
        case 'donut':
          return <DonutChart dataKey={chart.dataKey} options={chart.options as any} />;
        case 'heatmap':
          return <HeatmapChart dataKey={chart.dataKey} options={chart.options as any} />;
        case 'alert-timeline':
          return <AlertTimeline />;
        default:
          return <div className="text-[12px] text-(color:--color-text-3) py-6 text-center">Unknown chart type</div>;
      }
    })();
    return (
      <div className={spanClass(section.span)}>
        <SectionShell
          title={section.title}
          subtitle={section.subtitle}
          badge={section.badge}
          height={chart.type === 'scatter-drift' ? 420 : 360}
          summary={describeSection(section, ctx)}
        >
          {body}
        </SectionShell>
      </div>
    );
  }

  if (section.type === 'custom') {
    const Cmp = section.component;
    return (
      <div className={spanClass(section.span)}>
        <Cmp />
      </div>
    );
  }

  return null;
}

/** Clears aria-busy on the server-rendered wrapper once the island has mounted. */
function Mounted() {
  useEffect(() => {
    document.getElementById('dashboard-engine')?.setAttribute('aria-busy', 'false');
  }, []);
  return null;
}

interface Props {
  modeId: string;
}

export default function DashboardEngine({ modeId }: Props) {
  const mode = MODES[modeId];
  if (!mode) {
    return <EmptyState title="Unknown mode" hint={`No mode registered for "${modeId}"`} />;
  }
  const payload = loadPayload(mode.dataKey);
  if (!payload) {
    return (
      <EmptyState
        title={`Dataset missing for "${mode.id}"`}
        hint="Run `node scripts/gen-mock.mjs` to generate the dataset."
      />
    );
  }
  return (
    <DashboardProvider mode={mode} payload={payload}>
      <Mounted />
      <MotionConfig reducedMotion="user">
        <div className="grid grid-cols-1 xl:grid-cols-6 gap-4 xl:gap-6">
          {mode.dashboard.sections.map((s, i) => (
            <RenderSection key={s.id} section={s} index={i} />
          ))}
        </div>
      </MotionConfig>
    </DashboardProvider>
  );
}
