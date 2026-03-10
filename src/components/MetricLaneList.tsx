import { MetricLaneRow } from './MetricLaneRow';
import type { DisplayMode, MetricCatalogRow, TimelinePoint } from '../types';

interface MetricLaneListProps {
  metrics: MetricCatalogRow[];
  monthKeys: string[];
  pointMap: Record<string, TimelinePoint[]>;
  pointIndexMap: Record<string, Record<string, TimelinePoint>>;
  selectedMonth: string | null;
  hoverMonth: string | null;
  displayMode: DisplayMode;
  highlightMetricIds: string[];
  onSelectMonth: (monthKey: string) => void;
  onHoverMonth: (monthKey: string | null) => void;
}

export function MetricLaneList({
  metrics,
  monthKeys,
  pointMap,
  pointIndexMap,
  selectedMonth,
  hoverMonth,
  displayMode,
  highlightMetricIds,
  onSelectMonth,
  onHoverMonth,
}: MetricLaneListProps) {
  return (
    <div className="lane-list">
      {metrics.map((metric) => (
        <MetricLaneRow
          key={metric.metric_id}
          metric={metric}
          monthKeys={monthKeys}
          points={pointMap[metric.metric_id] ?? []}
          pointIndex={pointIndexMap[metric.metric_id] ?? {}}
          selectedMonth={selectedMonth}
          hoverMonth={hoverMonth}
          displayMode={displayMode}
          isEventFocus={highlightMetricIds.includes(metric.metric_id)}
          onSelectMonth={onSelectMonth}
          onHoverMonth={onHoverMonth}
        />
      ))}
    </div>
  );
}
