import payload from '../../data/mock_metrics.json';
import type { MetricsPayload } from '../../types/metrics';
import { AlertTriangle, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { useFilteredData } from './useFilteredData';
import { fmtDateShort } from './formatters';

const data = payload as MetricsPayload;

export default function AnomalyStrip() {
  const { anomalies } = useFilteredData(data);
  const items = anomalies.slice(-6).reverse();

  if (items.length === 0) {
    return (
      <div className="glass rounded-2xl p-6 text-center">
        <p className="text-sm text-[--color-text-2]">No anomalies in this window</p>
        <p className="text-xs text-[--color-text-3] mt-1">All models within drift tolerance.</p>
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-medium text-[--color-text-1]">Recent Anomalies</h3>
          <p className="text-[11px] text-[--color-text-3] mt-1">Critical + warning events</p>
        </div>
        <span className="text-[11px] tabular text-[--color-text-3]">
          {anomalies.length} total
        </span>
      </div>
      <ul className="divide-y divide-white/5">
        {items.map((a, i) => (
          <motion.li
            key={`${a.date}-${a.modelId}-${i}`}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04, duration: 0.3 }}
            className="flex items-center gap-3 py-2.5"
          >
            <span
              className="inline-flex size-7 items-center justify-center rounded-lg shrink-0"
              style={{
                background:
                  a.severity === 'critical'
                    ? 'rgb(248 113 113 / 0.12)'
                    : 'rgb(245 158 11 / 0.12)',
                color: a.severity === 'critical' ? 'var(--color-danger)' : 'var(--color-warn)',
              }}
            >
              <AlertTriangle className="size-3.5" strokeWidth={2.25} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] text-[--color-text-1] truncate">
                {a.model}
                <span className="mx-1.5 text-[--color-text-3]">·</span>
                <span className="text-[--color-text-2]">
                  {a.type === 'accuracy-drop' ? 'Accuracy drop' : 'Latency spike'}
                </span>
              </p>
              <p className="text-[11px] text-[--color-text-3] tabular mt-0.5 flex items-center gap-1">
                <Clock className="size-3" strokeWidth={2} />
                {fmtDateShort(a.date)}
                <span>· score {a.value.toFixed(1)}</span>
              </p>
            </div>
            <span
              className="text-[10px] uppercase tracking-[0.12em] tabular px-2 py-0.5 rounded-full"
              style={{
                background:
                  a.severity === 'critical'
                    ? 'rgb(248 113 113 / 0.1)'
                    : 'rgb(245 158 11 / 0.1)',
                color: a.severity === 'critical' ? 'var(--color-danger)' : 'var(--color-warn)',
              }}
            >
              {a.severity}
            </span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
