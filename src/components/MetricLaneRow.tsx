import { MetricPointTooltip } from './MetricPointTooltip';
import {
  formatChange,
  formatValue,
  getDisplayMetricLabel,
  getMarkerScale,
  getMarkerTone,
} from '../lib/timeline';
import type { DisplayMode, MetricCatalogRow, TimelinePoint } from '../types';

interface MetricLaneRowProps {
  metric: MetricCatalogRow;
  monthKeys: string[];
  points: TimelinePoint[];
  pointIndex: Record<string, TimelinePoint>;
  selectedMonth: string | null;
  hoverMonth: string | null;
  displayMode: DisplayMode;
  isEventFocus: boolean;
  onSelectMonth: (monthKey: string) => void;
  onHoverMonth: (monthKey: string | null) => void;
}

export function MetricLaneRow({
  metric,
  monthKeys,
  points,
  pointIndex,
  selectedMonth,
  hoverMonth,
  displayMode,
  isEventFocus,
  onSelectMonth,
  onHoverMonth,
}: MetricLaneRowProps) {
  const latestPoint = points[points.length - 1];
  const selectedPoint = selectedMonth ? pointIndex[selectedMonth] : undefined;

  return (
    <div className={isEventFocus ? 'timeline-grid lane-row is-focus' : 'timeline-grid lane-row'}>
      <div className="lane-meta">
        <div className="lane-title">
          <div className="lane-title-main">
            <span className="lane-accent" style={{ backgroundColor: metric.accent }} />
            <strong>{metric.metric_name_ko}</strong>
          </div>
          <div className="lane-title-side">
            {isEventFocus ? <span className="lane-focus-flag">이벤트 관련</span> : null}
            <span className="lane-category">{metric.category_name_ko}</span>
          </div>
        </div>
        <p>{metric.description}</p>
        <div className="lane-stats">
          <span>{formatValue(latestPoint.value, metric.unit)}</span>
          <span>
            {displayMode === 'VALUE'
              ? `전월 ${formatChange(latestPoint.mom_pct)}`
              : getDisplayMetricLabel(latestPoint, displayMode)}
          </span>
          {selectedPoint ? <span>선택 월 {formatValue(selectedPoint.value, metric.unit)}</span> : null}
        </div>
        <p className="lane-investor-focus">{metric.investor_focus}</p>
      </div>

      {monthKeys.map((monthKey) => {
        const point = pointIndex[monthKey];

        if (!point) {
          return (
            <div key={monthKey} className="lane-cell">
              <span className="lane-dot is-empty" />
            </div>
          );
        }

        const isSelected = selectedMonth === monthKey;
        const isHovered = hoverMonth === monthKey;
        const tone = getMarkerTone(point, displayMode);
        const scale = getMarkerScale(point, displayMode);

        return (
          <button
            key={monthKey}
            className={
              isSelected ? 'lane-cell is-selected' : isHovered ? 'lane-cell is-hovered' : 'lane-cell'
            }
            type="button"
            onClick={() => onSelectMonth(monthKey)}
            onMouseEnter={() => onHoverMonth(monthKey)}
            onMouseLeave={() => onHoverMonth(null)}
            onFocus={() => onHoverMonth(monthKey)}
            onBlur={() => onHoverMonth(null)}
            aria-label={`${metric.metric_name_ko} ${monthKey} ${formatValue(point.value, point.unit)}`}
          >
            <span className={`lane-dot tone-${tone} scale-${scale}`} />
            {isHovered ? <MetricPointTooltip metricName={metric.metric_name_ko} point={point} /> : null}
          </button>
        );
      })}
    </div>
  );
}
