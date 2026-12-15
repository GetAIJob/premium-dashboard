import AnomalyStrip from './AnomalyStrip';
import AlertTimeline from '../charts/AlertTimeline';

interface Props {
  insightKey: 'anomalies' | 'highlights' | 'alerts';
}

export default function InsightPanel({ insightKey }: Props) {
  if (insightKey === 'anomalies') return <AnomalyStrip />;
  if (insightKey === 'alerts') return <AlertTimeline />;
  return (
    <div className="text-center py-6">
      <p className="text-sm text-(color:--color-text-2)">No insight adapter for key "{insightKey}"</p>
    </div>
  );
}
