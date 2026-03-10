import { formatChange, formatMonthLabel, formatValue } from '../lib/timeline';
import type { TimelinePoint } from '../types';

interface MetricPointTooltipProps {
  metricName: string;
  point: TimelinePoint;
}

export function MetricPointTooltip({ metricName, point }: MetricPointTooltipProps) {
  return (
    <div className="metric-tooltip" role="tooltip">
      <strong>{metricName}</strong>
      <span>{formatMonthLabel(point.month_key)}</span>
      <span>{formatValue(point.value, point.unit)}</span>
      <span>전월 {formatChange(point.mom_pct)}</span>
      <span>전년 {formatChange(point.yoy_pct)}</span>
    </div>
  );
}
