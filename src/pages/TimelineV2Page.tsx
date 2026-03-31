import { startTransition, useEffect, useMemo, useState } from 'react';
import { DataStatusPanel } from '../components/DataStatusPanel';
import {
  buildSparklinePath,
  formatCalendarDate,
  formatChange,
  formatTimestamp,
  formatValue,
  getMonthKeysForDateRange,
  getVisibleMonthKeys,
  toMonthKey,
} from '../lib/timeline';
import type { MetricCatalogRow, TimelinePoint } from '../types';
import type { TimelinePageProps } from './types';

const MAJOR_IMPORTANCE_THRESHOLD = 9;

function findPointForMonth(points: TimelinePoint[], monthKey: string) {
  const directMatch = points.find((point) => point.month_key === monthKey);

  if (directMatch) {
    return directMatch;
  }

  const historicalPoints = points.filter((point) => point.month_key <= monthKey);
  return historicalPoints[historicalPoints.length - 1] ?? points[points.length - 1] ?? null;
}

function buildReactionCards(
  metrics: MetricCatalogRow[],
  pointMap: Record<string, TimelinePoint[]>,
  selectedMonthKey: string | null,
  focusMetricIds: string[],
) {
  const metricById = Object.fromEntries(metrics.map((metric) => [metric.metric_id, metric]));

  return focusMetricIds
    .map((metricId) => metricById[metricId])
    .filter((metric): metric is MetricCatalogRow => Boolean(metric))
    .map((metric) => {
      const points = pointMap[metric.metric_id] ?? [];
      const selectedPoint = selectedMonthKey ? findPointForMonth(points, selectedMonthKey) : points[points.length - 1] ?? null;
      const selectedIndex = selectedPoint
        ? points.findIndex((point) => point.month_key === selectedPoint.month_key)
        : points.length - 1;
      const sparklinePoints =
        selectedIndex >= 0 ? points.slice(Math.max(0, selectedIndex - 11), selectedIndex + 1) : [];

      return {
        metric,
        selectedPoint,
        sparklinePath: buildSparklinePath(sparklinePoints, 196, 56),
      };
    });
}

export function TimelineV2Page({
  dataset,
  derived,
  loading,
  refreshing,
  error,
  sharedState,
  onRefresh,
  onSharedStateChange,
}: TimelinePageProps) {
  const {
    metrics,
    governments,
    events,
    eventImpacts,
    statuses,
    errors,
    coreMetricIds,
    pointMap,
    allMonthKeys,
    summarySnapshots,
  } = derived;
  const [showMajorOnly, setShowMajorOnly] = useState(true);
  const focusableGovernments = useMemo(
    () => governments.filter((government) => !government.is_transition),
    [governments],
  );
  const focusedGovernment = useMemo(
    () => focusableGovernments.find((government) => government.government_id === sharedState.governmentId) ?? null,
    [focusableGovernments, sharedState.governmentId],
  );
  const visibleMonthKeys = useMemo(() => {
    if (focusedGovernment) {
      return getMonthKeysForDateRange(allMonthKeys, focusedGovernment.start_date, focusedGovernment.end_date);
    }

    return getVisibleMonthKeys(allMonthKeys, sharedState.range);
  }, [allMonthKeys, focusedGovernment, sharedState.range]);

  const filteredEvents = useMemo(() => {
    const visibleMonthKeySet = new Set(visibleMonthKeys);

    return events
      .filter((event) => visibleMonthKeySet.has(toMonthKey(event.announced_at)))
      .filter((event) => sharedState.governmentId === 'ALL' || event.government_id === sharedState.governmentId)
      .filter((event) => (showMajorOnly ? event.importance_score >= MAJOR_IMPORTANCE_THRESHOLD : true))
      .sort(
        (left, right) =>
          right.announced_at.localeCompare(left.announced_at) || right.importance_score - left.importance_score,
      );
  }, [events, sharedState.governmentId, showMajorOnly, visibleMonthKeys]);

  useEffect(() => {
    if (filteredEvents.length === 0) {
      if (sharedState.eventId !== null) {
        onSharedStateChange({ eventId: null });
      }
      return;
    }

    if (!sharedState.eventId || !filteredEvents.some((event) => event.event_id === sharedState.eventId)) {
      onSharedStateChange({ eventId: filteredEvents[0].event_id });
    }
  }, [filteredEvents, onSharedStateChange, sharedState.eventId]);

  const selectedEvent = useMemo(
    () => filteredEvents.find((event) => event.event_id === sharedState.eventId) ?? null,
    [filteredEvents, sharedState.eventId],
  );
  const selectedGovernment = useMemo(
    () =>
      selectedEvent
        ? governments.find((government) => government.government_id === selectedEvent.government_id) ?? null
        : focusedGovernment,
    [focusedGovernment, governments, selectedEvent],
  );
  const selectedEventImpacts = useMemo(
    () =>
      selectedEvent ? eventImpacts.filter((impact) => impact.event_id === selectedEvent.event_id) : [],
    [eventImpacts, selectedEvent],
  );
  const selectedMonthKey = selectedEvent ? toMonthKey(selectedEvent.announced_at) : visibleMonthKeys[visibleMonthKeys.length - 1] ?? null;
  const reactionMetricIds =
    selectedEvent?.focus_metric_ids?.length ? selectedEvent.focus_metric_ids : coreMetricIds.slice(0, 4);
  const reactionCards = useMemo(
    () => buildReactionCards(metrics, pointMap, selectedMonthKey, reactionMetricIds),
    [metrics, pointMap, reactionMetricIds, selectedMonthKey],
  );
  const groupedEvents = useMemo(() => {
    if (sharedState.governmentId !== 'ALL' && focusedGovernment) {
      return [
        {
          government: focusedGovernment,
          events: filteredEvents,
        },
      ];
    }

    return focusableGovernments
      .map((government) => ({
        government,
        events: filteredEvents.filter((event) => event.government_id === government.government_id),
      }))
      .filter((group) => group.events.length > 0);
  }, [filteredEvents, focusableGovernments, focusedGovernment, sharedState.governmentId]);

  function handleRangeChange(range: typeof sharedState.range) {
    startTransition(() => {
      onSharedStateChange({ range, eventId: null });
    });
  }

  function handleGovernmentChange(governmentId: string) {
    startTransition(() => {
      onSharedStateChange({ governmentId, eventId: null });
    });
  }

  if (loading && !dataset) {
    return (
      <div className="v2-shell">
        <section className="v2-panel v2-hero is-skeleton" />
        <section className="v2-panel is-skeleton" style={{ minHeight: 320 }} />
      </div>
    );
  }

  if (!dataset) {
    return (
      <div className="v2-shell">
        <section className="v2-panel v2-empty-state">
          <h1>부동산타임라인</h1>
          <p>{error ?? '초기 데이터가 비어 있습니다.'}</p>
          <button className="v2-primary-button" type="button" onClick={() => window.location.reload()}>
            다시 시도
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="v2-shell">
      <section className="v2-panel v2-hero v2-hero-compact">
        <div className="v2-hero-copy">
          <div className="v2-hero-meta" aria-label="현재 타임라인 상태">
            <div className="v2-hero-meta-row">
              <span className="v2-hero-meta-label">현재 보기</span>
              <strong className="v2-hero-meta-value">
                {focusedGovernment?.government_name_ko ?? '전체 정부 비교'}
              </strong>
            </div>
            <div className="v2-hero-meta-row">
              <span className="v2-hero-meta-label">선택 이벤트</span>
              <strong className="v2-hero-meta-value">
                {selectedEvent?.event_name_ko ?? '주요 이벤트 자동 선택'}
              </strong>
            </div>
            <div className="v2-hero-meta-row">
              <span className="v2-hero-meta-label">마지막 갱신</span>
              <strong className="v2-hero-meta-value">{formatTimestamp(dataset.last_updated_at)}</strong>
            </div>
          </div>
        </div>
        <div className="v2-summary-grid">
          {summarySnapshots.slice(0, 4).map((snapshot) => (
            <article key={snapshot.metric_id} className="v2-summary-card">
              <span>{snapshot.metric_name_ko}</span>
              <strong>{formatValue(snapshot.latest_value, snapshot.unit)}</strong>
              <em>{formatChange(snapshot.change_1m_pct)}</em>
            </article>
          ))}
        </div>
      </section>

      <section className="v2-panel v2-controls">
        <div className="v2-control-group">
          <span className="v2-control-label">기간</span>
          <div className="v2-chip-row">
            {(['1Y', '5Y', '10Y', 'ALL'] as const).map((range) => (
              <button
                key={range}
                className={sharedState.range === range ? 'v2-chip is-active' : 'v2-chip'}
                type="button"
                onClick={() => handleRangeChange(range)}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        <div className="v2-control-group">
          <span className="v2-control-label">정부</span>
          <div className="v2-chip-row">
            <button
              className={sharedState.governmentId === 'ALL' ? 'v2-chip is-active' : 'v2-chip'}
              type="button"
              onClick={() => handleGovernmentChange('ALL')}
            >
              전체
            </button>
            {focusableGovernments.map((government) => (
              <button
                key={government.government_id}
                className={
                  sharedState.governmentId === government.government_id ? 'v2-chip is-active' : 'v2-chip'
                }
                type="button"
                onClick={() => handleGovernmentChange(government.government_id)}
              >
                {government.president_name_ko}
              </button>
            ))}
          </div>
        </div>

        <label className="v2-toggle">
          <input
            type="checkbox"
            checked={showMajorOnly}
            onChange={(event) => setShowMajorOnly(event.target.checked)}
          />
          중요 대책만 보기
        </label>
      </section>

      {error ? <div className="error-banner">{error}</div> : null}

      <section className="v2-main-grid">
        <div className="v2-panel v2-event-column">
          <div className="v2-panel-head">
            <div>
              <p className="v2-eyebrow">Policy Flow</p>
              <h2>정부별 주요 정책 흐름</h2>
            </div>
            <span className="v2-head-meta">
              {filteredEvents.length}건 · {selectedGovernment?.government_name_ko ?? '전체 범위'}
            </span>
          </div>

          <div className="v2-event-groups">
            {groupedEvents.map((group) => (
              <section key={group.government.government_id} className="v2-government-group">
                <header className="v2-government-head">
                  <div>
                    <strong>{group.government.government_name_ko}</strong>
                    <p>{group.government.stance}</p>
                  </div>
                  <span
                    className="v2-government-pill"
                    style={{ ['--government-accent' as string]: group.government.accent }}
                  >
                    {group.events.length}개 이벤트
                  </span>
                </header>

                <div className="v2-event-list">
                  {group.events.map((event) => (
                    <button
                      key={event.event_id}
                      className={selectedEvent?.event_id === event.event_id ? 'v2-event-card is-active' : 'v2-event-card'}
                      type="button"
                      onClick={() => onSharedStateChange({ eventId: event.event_id })}
                    >
                      <div className="v2-event-meta">
                        <span>{formatCalendarDate(event.announced_at)}</span>
                        <span>{event.policy_type_label}</span>
                        <span>중요도 {event.importance_score}</span>
                      </div>
                      <strong>{event.event_name_ko}</strong>
                    </button>
                  ))}
                </div>
              </section>
            ))}

            {groupedEvents.length === 0 ? (
              <div className="v2-empty-inline">조건에 맞는 정책 이벤트가 없습니다.</div>
            ) : null}
          </div>
        </div>

        <aside className="v2-side-column">
          <section className="v2-panel v2-detail-panel">
            <div className="v2-panel-head">
              <div>
                <p className="v2-eyebrow">Selected Event</p>
                <h2>{selectedEvent?.event_name_ko ?? '정책 이벤트를 선택하세요'}</h2>
              </div>
              <span className="v2-head-meta">
                {selectedGovernment?.president_name_ko ?? '정부 선택 없음'}
              </span>
            </div>

            {selectedEvent ? (
              <>
                <div className="v2-detail-tags">
                  <span>{selectedEvent.policy_type_label}</span>
                  <span>{selectedEvent.target_region}</span>
                  <span>{selectedEvent.target_segment}</span>
                  <span>발표 {formatCalendarDate(selectedEvent.announced_at)}</span>
                </div>

                <p className="v2-detail-summary">{selectedEvent.summary}</p>

                <div className="v2-impact-grid">
                  {selectedEventImpacts.map((impact) => (
                    <article key={`${impact.event_id}-${impact.metric_id}`} className="v2-impact-card">
                      <span>{impact.metric_name_ko}</span>
                      <strong>
                        {impact.after_3m_value !== null ? formatValue(impact.after_3m_value, impact.unit) : '-'}
                      </strong>
                      <div>
                        <span>기준 {impact.baseline_value !== null ? formatValue(impact.baseline_value, impact.unit) : '-'}</span>
                        <span>+3개월 {formatChange(impact.delta_3m_pct)}</span>
                        <span>+6개월 {formatChange(impact.delta_6m_pct)}</span>
                      </div>
                    </article>
                  ))}
                  {selectedEventImpacts.length === 0 ? (
                    <div className="v2-empty-inline">연결된 이벤트 반응 카드가 없습니다.</div>
                  ) : null}
                </div>

                <a className="v2-source-link" href={selectedEvent.source_url} target="_blank" rel="noreferrer">
                  {selectedEvent.source} 원문 보기
                </a>
              </>
            ) : (
              <div className="v2-empty-inline">왼쪽에서 이벤트를 선택하면 상세 내용과 반응 카드가 표시됩니다.</div>
            )}
          </section>

          <section className="v2-panel v2-metric-panel">
            <div className="v2-panel-head">
              <div>
                <p className="v2-eyebrow">Market Reaction</p>
                <h2>핵심 지표 반응</h2>
              </div>
              <span className="v2-head-meta">
                {selectedMonthKey ? `${selectedMonthKey} 기준` : formatTimestamp(dataset.last_updated_at)}
              </span>
            </div>

            <div className="v2-reaction-grid">
              {reactionCards.map(({ metric, selectedPoint, sparklinePath }) => (
                <article key={metric.metric_id} className="v2-reaction-card">
                  <div className="v2-reaction-head">
                    <span>{metric.category_name_ko}</span>
                    <strong>{metric.metric_name_ko}</strong>
                  </div>
                  {selectedPoint ? (
                    <>
                      <strong className="v2-reaction-value">{formatValue(selectedPoint.value, metric.unit)}</strong>
                      <div className="v2-reaction-meta">
                        <span>전월 {formatChange(selectedPoint.mom_pct)}</span>
                        <span>전년 {formatChange(selectedPoint.yoy_pct)}</span>
                      </div>
                      <div className="v2-sparkline-wrap">
                        {sparklinePath ? (
                          <svg viewBox="0 0 196 56" className="v2-sparkline" aria-hidden="true">
                            <path d={sparklinePath} />
                          </svg>
                        ) : (
                          <div className="v2-empty-inline">추이 부족</div>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="v2-empty-inline">선택 시점 데이터가 없습니다.</div>
                  )}
                </article>
              ))}
            </div>
          </section>

          <DataStatusPanel
            statuses={statuses}
            errors={errors}
            lastUpdatedAt={dataset.last_updated_at}
            governmentsCount={focusableGovernments.length}
            eventsCount={events.length}
            metricsCount={metrics.length}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        </aside>
      </section>
    </div>
  );
}
