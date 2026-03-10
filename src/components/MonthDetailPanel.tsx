import {
  buildSparklinePath,
  formatCalendarDate,
  formatChange,
  formatMonthLabel,
  formatValue,
} from '../lib/timeline';
import type {
  EventImpactRow,
  GovernmentTerm,
  MetricCatalogRow,
  PolicyEvent,
  TimelinePoint,
} from '../types';

interface MonthDetailPanelProps {
  metrics: MetricCatalogRow[];
  selectedMonth: string | null;
  pointMap: Record<string, TimelinePoint[]>;
  pointIndexMap: Record<string, Record<string, TimelinePoint>>;
  selectedEvent: PolicyEvent | null;
  selectedGovernment: GovernmentTerm | null;
  eventImpacts: EventImpactRow[];
}

export function MonthDetailPanel({
  metrics,
  selectedMonth,
  pointMap,
  pointIndexMap,
  selectedEvent,
  selectedGovernment,
  eventImpacts,
}: MonthDetailPanelProps) {
  const metricById = Object.fromEntries(metrics.map((metric) => [metric.metric_id, metric]));
  const focusMetrics =
    selectedEvent?.focus_metric_ids
      .map((metricId) => metricById[metricId])
      .filter((metric): metric is MetricCatalogRow => Boolean(metric)) ?? [];
  const detailMetrics = focusMetrics.length > 0 ? focusMetrics : metrics.slice(0, 4);

  if (!selectedMonth && !selectedEvent) {
    return (
      <aside className="panel card detail-panel">
        <div className="card-head">
          <div>
            <p className="eyebrow">Detail</p>
            <h2>정책 해석 패널</h2>
          </div>
        </div>
        <div className="empty-panel">정책 이벤트를 선택하면 투자자 관점의 상세 해석이 표시됩니다.</div>
      </aside>
    );
  }

  return (
    <aside className="panel card detail-panel">
      <div className="card-head">
        <div>
          <p className="eyebrow">Policy Detail</p>
          <h2>{selectedEvent ? selectedEvent.event_name_ko : `${selectedMonth} 상세`}</h2>
        </div>
      </div>

      {selectedEvent ? (
        <article className="event-detail-card">
          <div className="event-detail-head">
            <div>
              <span className="detail-category">{selectedGovernment?.government_name_ko ?? '정책 이벤트'}</span>
              <h3>{selectedEvent.event_name_ko}</h3>
            </div>
            <span
              className="event-government-pill"
              style={{ ['--government-accent' as string]: selectedGovernment?.accent ?? '#7d7d7d' }}
            >
              {selectedGovernment?.president_name_ko ?? '정책'}
            </span>
          </div>

          <div className="event-tag-row">
            <span>{selectedEvent.policy_type_label}</span>
            <span>{selectedEvent.target_region}</span>
            <span>{selectedEvent.target_segment}</span>
            <span>발표 {formatCalendarDate(selectedEvent.announced_at)}</span>
            <span>시행 {formatCalendarDate(selectedEvent.effective_at)}</span>
          </div>

          <p className="event-summary">{selectedEvent.summary}</p>
          <p className="event-investor-note">
            <strong>투자자 해석</strong>
            {selectedEvent.investor_takeaway}
          </p>

          <a className="detail-link" href={selectedEvent.source_url} target="_blank" rel="noreferrer">
            {selectedEvent.source} 원문 보기
          </a>
        </article>
      ) : null}

      <section className="impact-section">
        <div className="section-head">
          <span className="section-label">이벤트 전후 반응</span>
          <span className="metric-count">{selectedMonth ? `${formatMonthLabel(selectedMonth)} 기준 레퍼런스` : ''}</span>
        </div>
        <div className="impact-grid">
          {eventImpacts.map((impact) => (
            <article key={`${impact.event_id}-${impact.metric_id}`} className="impact-card">
              <span>{impact.metric_name_ko}</span>
              <strong>{impact.after_3m_value !== null ? formatValue(impact.after_3m_value, impact.unit) : '-'}</strong>
              <div className="impact-comparison">
                <span>
                  기준 {impact.baseline_value !== null ? formatValue(impact.baseline_value, impact.unit) : '-'}
                </span>
                <span>+3개월 {formatChange(impact.delta_3m_pct)}</span>
                <span>+6개월 {formatChange(impact.delta_6m_pct)}</span>
              </div>
            </article>
          ))}
          {eventImpacts.length === 0 ? (
            <div className="empty-inline">선택 정책과 연결된 반응 카드가 없습니다.</div>
          ) : null}
        </div>
      </section>

      <div className="detail-card-list">
        {detailMetrics.map((metric) => {
          const points = pointMap[metric.metric_id] ?? [];
          const pointIndex = pointIndexMap[metric.metric_id] ?? {};
          const selectedPoint = selectedMonth ? pointIndex[selectedMonth] : undefined;
          const selectedIndex = selectedMonth
            ? points.findIndex((point) => point.month_key === selectedMonth)
            : points.length - 1;
          const sparklinePoints =
            selectedIndex >= 0 ? points.slice(Math.max(0, selectedIndex - 17), selectedIndex + 1) : [];
          const sparklinePath = buildSparklinePath(sparklinePoints, 216, 54);

          return (
            <article key={metric.metric_id} className="detail-card">
              <div className="detail-card-head">
                <div>
                  <span className="detail-category">{metric.category_name_ko}</span>
                  <h3>{metric.metric_name_ko}</h3>
                </div>
                <span className="detail-accent" style={{ backgroundColor: metric.accent }} />
              </div>

              {selectedPoint ? (
                <>
                  <strong className="detail-value">{formatValue(selectedPoint.value, metric.unit)}</strong>
                  <div className="detail-compare-grid">
                    <div>
                      <span>전월</span>
                      <strong>{formatChange(selectedPoint.mom_pct)}</strong>
                    </div>
                    <div>
                      <span>전년</span>
                      <strong>{formatChange(selectedPoint.yoy_pct)}</strong>
                    </div>
                  </div>
                  <div className="sparkline-wrap">
                    {sparklinePath ? (
                      <svg viewBox="0 0 216 54" className="sparkline" aria-hidden="true">
                        <path d={sparklinePath} />
                      </svg>
                    ) : (
                      <div className="sparkline-empty">추이가 부족합니다.</div>
                    )}
                  </div>
                  <p className="detail-source">{metric.investor_focus}</p>
                  <p className="detail-source">
                    기준 {selectedPoint.source}
                    {selectedPoint.is_provisional ? ' · 잠정치' : ''}
                  </p>
                </>
              ) : (
                <div className="detail-missing">선택 월 데이터가 없습니다.</div>
              )}
            </article>
          );
        })}
      </div>
    </aside>
  );
}
