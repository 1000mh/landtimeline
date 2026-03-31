import {
  startTransition,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { DataStatusPanel } from '../components/DataStatusPanel';
import { GovernmentBand } from '../components/GovernmentBand';
import { MetricLaneList } from '../components/MetricLaneList';
import { MonthDetailPanel } from '../components/MonthDetailPanel';
import { PolicyEventLane } from '../components/PolicyEventLane';
import { TimelineRuler } from '../components/TimelineRuler';
import { TimelineToolbar } from '../components/TimelineToolbar';
import {
  formatChange,
  formatTimestamp,
  formatValue,
  getMonthKeysForDateRange,
  getVisibleMonthKeys,
  toMonthKey,
} from '../lib/timeline';
import type { DisplayMode, PolicyType } from '../types';
import type { TimelinePageProps } from './types';

export function TimelineV1Page({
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
    policyTypeOptions,
    pointMap,
    pointIndexMap,
    allMonthKeys,
    summarySnapshots,
  } = derived;
  const [selectedPolicyTypes, setSelectedPolicyTypes] = useState<PolicyType[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const [hoverMonth, setHoverMonth] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('MOM');
  const [hasInitializedSelection, setHasInitializedSelection] = useState(false);
  const deferredSearch = useDeferredValue(searchQuery);
  const lastSyncedEventIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!dataset || hasInitializedSelection || metrics.length === 0) {
      return;
    }

    setSelectedCategories(Array.from(new Set(metrics.map((metric) => metric.category_id))));
    setSelectedMetrics(coreMetricIds);
    setSelectedPolicyTypes(Array.from(new Set(events.map((event) => event.policy_type))));
    setHasInitializedSelection(true);
  }, [coreMetricIds, dataset, events, hasInitializedSelection, metrics]);

  const focusedGovernment = useMemo(
    () => governments.find((government) => government.government_id === sharedState.governmentId) ?? null,
    [governments, sharedState.governmentId],
  );

  const visibleMonthKeys = useMemo(() => {
    if (focusedGovernment) {
      return getMonthKeysForDateRange(allMonthKeys, focusedGovernment.start_date, focusedGovernment.end_date);
    }

    return getVisibleMonthKeys(allMonthKeys, sharedState.range);
  }, [allMonthKeys, focusedGovernment, sharedState.range]);

  useEffect(() => {
    if (visibleMonthKeys.length === 0) {
      return;
    }

    if (!selectedMonth || !visibleMonthKeys.includes(selectedMonth)) {
      setSelectedMonth(visibleMonthKeys[visibleMonthKeys.length - 1]);
    }
  }, [selectedMonth, visibleMonthKeys]);

  const categoryFilteredMetrics = useMemo(
    () => metrics.filter((metric) => selectedCategories.includes(metric.category_id)),
    [metrics, selectedCategories],
  );

  const visibleMetrics = useMemo(
    () => categoryFilteredMetrics.filter((metric) => selectedMetrics.includes(metric.metric_id)),
    [categoryFilteredMetrics, selectedMetrics],
  );

  const availableMetrics = useMemo(() => {
    const normalizedQuery = deferredSearch.trim().toLowerCase();

    return categoryFilteredMetrics.filter((metric) => {
      if (normalizedQuery.length === 0) {
        return true;
      }

      return (
        metric.metric_name_ko.toLowerCase().includes(normalizedQuery) ||
        metric.metric_id.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [categoryFilteredMetrics, deferredSearch]);

  const visibleEvents = useMemo(() => {
    const visibleMonthKeySet = new Set(visibleMonthKeys);

    return events
      .filter((event) => selectedPolicyTypes.includes(event.policy_type))
      .filter((event) => visibleMonthKeySet.has(toMonthKey(event.announced_at)))
      .filter((event) => sharedState.governmentId === 'ALL' || event.government_id === sharedState.governmentId)
      .sort((left, right) => left.announced_at.localeCompare(right.announced_at));
  }, [events, selectedPolicyTypes, sharedState.governmentId, visibleMonthKeys]);

  useEffect(() => {
    if (visibleEvents.length === 0) {
      if (sharedState.eventId !== null) {
        onSharedStateChange({ eventId: null });
      }
      return;
    }

    if (!sharedState.eventId || !visibleEvents.some((event) => event.event_id === sharedState.eventId)) {
      onSharedStateChange({ eventId: visibleEvents[visibleEvents.length - 1].event_id });
    }
  }, [onSharedStateChange, sharedState.eventId, visibleEvents]);

  const selectedEvent = useMemo(
    () => visibleEvents.find((event) => event.event_id === sharedState.eventId) ?? null,
    [sharedState.eventId, visibleEvents],
  );

  useEffect(() => {
    if (!selectedEvent) {
      lastSyncedEventIdRef.current = null;
      return;
    }

    if (lastSyncedEventIdRef.current === selectedEvent.event_id) {
      return;
    }

    setSelectedMonth(toMonthKey(selectedEvent.announced_at));
    lastSyncedEventIdRef.current = selectedEvent.event_id;
  }, [selectedEvent]);

  const selectedEventGovernment = useMemo(
    () =>
      selectedEvent
        ? governments.find((government) => government.government_id === selectedEvent.government_id) ?? null
        : null,
    [governments, selectedEvent],
  );

  const selectedEventImpacts = useMemo(
    () =>
      selectedEvent ? eventImpacts.filter((impact) => impact.event_id === selectedEvent.event_id) : [],
    [eventImpacts, selectedEvent],
  );

  const activeMonth = hoverMonth ?? selectedMonth;
  const timelineStyle = {
    ['--month-columns' as string]: String(visibleMonthKeys.length),
    minWidth: `${264 + visibleMonthKeys.length * 48}px`,
  } as CSSProperties;

  function handleRangeChange(range: typeof sharedState.range) {
    startTransition(() => {
      onSharedStateChange({ range });
    });
  }

  function handleGovernmentFocusChange(governmentId: string) {
    startTransition(() => {
      onSharedStateChange({ governmentId, eventId: null });
    });
  }

  function handleTogglePolicyType(policyType: PolicyType) {
    startTransition(() => {
      setSelectedPolicyTypes((currentTypes) =>
        currentTypes.includes(policyType)
          ? currentTypes.filter((currentType) => currentType !== policyType)
          : [...currentTypes, policyType],
      );
    });
  }

  function handleToggleMetric(metricId: string) {
    startTransition(() => {
      setSelectedMetrics((currentMetricIds) =>
        currentMetricIds.includes(metricId)
          ? currentMetricIds.filter((currentMetricId) => currentMetricId !== metricId)
          : [...currentMetricIds, metricId],
      );
    });
  }

  function handleToggleCategory(categoryId: string) {
    const isActive = selectedCategories.includes(categoryId);

    startTransition(() => {
      if (isActive) {
        setSelectedCategories((currentCategoryIds) =>
          currentCategoryIds.filter((currentCategoryId) => currentCategoryId !== categoryId),
        );
        return;
      }

      setSelectedCategories((currentCategoryIds) => [...currentCategoryIds, categoryId]);

      const suggestedMetricIds = metrics
        .filter((metric) => metric.category_id === categoryId)
        .sort((left, right) => left.default_rank - right.default_rank)
        .slice(0, 2)
        .map((metric) => metric.metric_id);

      setSelectedMetrics((currentMetricIds) =>
        Array.from(new Set([...currentMetricIds, ...suggestedMetricIds])),
      );
    });
  }

  function handleResetCore() {
    startTransition(() => {
      onSharedStateChange({
        range: 'ALL',
        governmentId: 'ALL',
        eventId: null,
      });
      setSelectedPolicyTypes(Array.from(new Set(events.map((event) => event.policy_type))));
      setSelectedCategories(Array.from(new Set(metrics.map((metric) => metric.category_id))));
      setSelectedMetrics(coreMetricIds);
      setSearchQuery('');
      setSelectedMonth(null);
    });
  }

  function handleSelectEvent(eventId: string) {
    const nextEvent = events.find((event) => event.event_id === eventId);

    if (!nextEvent) {
      return;
    }

    startTransition(() => {
      onSharedStateChange({ eventId });
      setSelectedMonth(toMonthKey(nextEvent.announced_at));
    });
  }

  if (loading && !dataset) {
    return (
      <div className="app-shell">
        <section className="hero-card skeleton-card" />
        <section className="content-grid">
          <div className="panel card skeleton-card" />
          <div className="panel card skeleton-card" />
        </section>
      </div>
    );
  }

  if (!dataset) {
    return (
      <div className="app-shell">
        <section className="hero-card">
          <h1>부동산타임라인</h1>
          <p>{error ?? '초기 데이터가 비어 있습니다.'}</p>
          <button className="primary-button" type="button" onClick={() => window.location.reload()}>
            다시 시도
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <section className="hero-card hero-card-compact">
        <div className="hero-copy">
          <h1>부동산타임라인</h1>
          <p>정부별 정책 이벤트와 시장 반응을 시간 흐름으로 비교합니다.</p>
        </div>

        <div className="hero-inline-meta" aria-label="현재 타임라인 상태">
          <span>
            현재 보기 <strong>{focusedGovernment?.government_name_ko ?? '전체 정부 비교'}</strong>
          </span>
          <span>
            선택 이벤트 <strong>{selectedEvent?.event_name_ko ?? '최신 이벤트'}</strong>
          </span>
          <span>
            마지막 갱신 <strong>{formatTimestamp(dataset.last_updated_at)}</strong>
          </span>
        </div>

        <div className="summary-strip summary-strip-compact">
          {summarySnapshots.slice(0, 4).map((snapshot) => (
            <article key={snapshot.metric_id} className="summary-card">
              <span>{snapshot.metric_name_ko}</span>
              <strong>{formatValue(snapshot.latest_value, snapshot.unit)}</strong>
              <span>{formatChange(snapshot.change_1m_pct)}</span>
              <em>{snapshot.signal_label}</em>
            </article>
          ))}
        </div>
      </section>

      {error ? <div className="error-banner">{error}</div> : null}

      <section className="content-grid">
        <TimelineToolbar
          metrics={metrics}
          governments={governments}
          policyTypeOptions={policyTypeOptions}
          availableMetrics={availableMetrics}
          selectedRange={sharedState.range}
          focusedGovernmentId={sharedState.governmentId}
          selectedPolicyTypes={selectedPolicyTypes}
          selectedCategories={selectedCategories}
          selectedMetrics={selectedMetrics}
          searchQuery={searchQuery}
          displayMode={displayMode}
          onRangeChange={handleRangeChange}
          onGovernmentFocusChange={handleGovernmentFocusChange}
          onTogglePolicyType={handleTogglePolicyType}
          onToggleCategory={handleToggleCategory}
          onToggleMetric={handleToggleMetric}
          onResetCore={handleResetCore}
          onSearchChange={setSearchQuery}
          onDisplayModeChange={setDisplayMode}
        />
        <DataStatusPanel
          statuses={statuses}
          errors={errors}
          lastUpdatedAt={dataset.last_updated_at}
          governmentsCount={governments.filter((government) => !government.is_transition).length}
          eventsCount={events.length}
          metricsCount={metrics.length}
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      </section>

      <section className="workspace-grid">
        <div className="panel card timeline-stage">
          <div className="card-head">
            <div>
              <p className="eyebrow">Policy + Market</p>
              <h2>정부 구간과 정책 반응을 겹쳐 보는 레인 뷰</h2>
            </div>
            <span className="timeline-active-label">
              {selectedMonth ? `선택 월 ${selectedMonth}` : '선택 월 없음'}
              {selectedEvent ? ` · 이벤트 ${selectedEvent.event_name_ko}` : ''}
            </span>
          </div>

          {visibleMetrics.length > 0 ? (
            <div className="timeline-scroll">
              <div className="timeline-frame" style={timelineStyle}>
                <GovernmentBand
                  monthKeys={visibleMonthKeys}
                  governments={governments}
                  activeMonth={activeMonth}
                  selectedMonth={selectedMonth}
                  focusedGovernmentId={sharedState.governmentId}
                />
                <PolicyEventLane
                  monthKeys={visibleMonthKeys}
                  events={visibleEvents}
                  governments={governments}
                  selectedEventId={sharedState.eventId}
                  onSelectEvent={handleSelectEvent}
                />
                <TimelineRuler
                  monthKeys={visibleMonthKeys}
                  activeMonth={activeMonth}
                  selectedMonth={selectedMonth}
                />
                <MetricLaneList
                  metrics={visibleMetrics}
                  monthKeys={visibleMonthKeys}
                  pointMap={pointMap}
                  pointIndexMap={pointIndexMap}
                  selectedMonth={selectedMonth}
                  hoverMonth={hoverMonth}
                  displayMode={displayMode}
                  highlightMetricIds={selectedEvent?.focus_metric_ids ?? []}
                  onSelectMonth={setSelectedMonth}
                  onHoverMonth={setHoverMonth}
                />
              </div>
            </div>
          ) : (
            <div className="empty-stage">
              <strong>표시할 지표가 없습니다.</strong>
              <p>분야를 다시 켜거나 `투자 기본세트 복원`으로 핵심 지표를 다시 불러오세요.</p>
              <button className="primary-button" type="button" onClick={handleResetCore}>
                투자 기본세트 복원
              </button>
            </div>
          )}
        </div>

        <MonthDetailPanel
          metrics={metrics}
          selectedMonth={selectedMonth}
          pointMap={pointMap}
          pointIndexMap={pointIndexMap}
          selectedEvent={selectedEvent}
          selectedGovernment={selectedEventGovernment}
          eventImpacts={selectedEventImpacts}
        />
      </section>
    </div>
  );
}
