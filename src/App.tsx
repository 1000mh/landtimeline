import { startTransition, useDeferredValue, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { DataStatusPanel } from './components/DataStatusPanel';
import { GovernmentBand } from './components/GovernmentBand';
import { MetricLaneList } from './components/MetricLaneList';
import { MonthDetailPanel } from './components/MonthDetailPanel';
import { PolicyEventLane } from './components/PolicyEventLane';
import { TimelineRuler } from './components/TimelineRuler';
import { TimelineToolbar } from './components/TimelineToolbar';
import { loadTimelineDataset } from './data/timelineAdapter';
import {
  buildTimelinePoints,
  findGovernmentForMonthKey,
  formatChange,
  formatTimestamp,
  formatValue,
  getMonthKeysForDateRange,
  getVisibleMonthKeys,
  toMonthKey,
} from './lib/timeline';
import type { DisplayMode, PolicyType, RangeOption, TimelineDataset, TimelinePoint } from './types';

const POLICY_TYPE_LABELS: Record<PolicyType, string> = {
  TAX: '세제·투기억제',
  LOAN: '금융·대출',
  REGION: '규제지역·시장안정',
  SUPPLY: '공급',
  LEASE: '임대차·전월세',
  REDEVELOPMENT: '정비사업·도심공급',
  RISK: '전세사기·시장리스크',
};

const POLICY_TYPE_ORDER: PolicyType[] = ['TAX', 'LOAN', 'REGION', 'SUPPLY', 'LEASE', 'REDEVELOPMENT', 'RISK'];

function buildMonthRange(startMonth: string, endMonth: string): string[] {
  const [startYear, startMonthNumber] = startMonth.split('-').map(Number);
  const [endYear, endMonthNumber] = endMonth.split('-').map(Number);
  const monthKeys: string[] = [];
  let currentYear = startYear;
  let currentMonth = startMonthNumber;

  while (currentYear < endYear || (currentYear === endYear && currentMonth <= endMonthNumber)) {
    monthKeys.push(`${currentYear}-${String(currentMonth).padStart(2, '0')}`);
    currentMonth += 1;

    if (currentMonth > 12) {
      currentMonth = 1;
      currentYear += 1;
    }
  }

  return monthKeys;
}

function App() {
  const [dataset, setDataset] = useState<TimelineDataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRange, setSelectedRange] = useState<RangeOption>('ALL');
  const [focusedGovernmentId, setFocusedGovernmentId] = useState('ALL');
  const [selectedPolicyTypes, setSelectedPolicyTypes] = useState<PolicyType[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [hoverMonth, setHoverMonth] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('MOM');
  const [hasInitializedSelection, setHasInitializedSelection] = useState(false);
  const deferredSearch = useDeferredValue(searchQuery);

  useEffect(() => {
    let isMounted = true;

    async function hydrate() {
      try {
        const nextDataset = await loadTimelineDataset();

        if (!isMounted) {
          return;
        }

        setDataset(nextDataset);
        setError(null);
      } catch (caughtError) {
        if (!isMounted) {
          return;
        }

        setError('부동산 타임라인 목업 데이터를 불러오지 못했습니다.');
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void hydrate();

    return () => {
      isMounted = false;
    };
  }, []);

  const metrics = dataset?.metrics ?? [];
  const snapshots = dataset?.snapshots ?? [];
  const series = dataset?.series ?? [];
  const governments = dataset?.governments ?? [];
  const events = dataset?.events ?? [];
  const eventImpacts = dataset?.event_impacts ?? [];
  const statuses = dataset?.statuses ?? [];
  const errors = dataset?.errors ?? [];

  const coreMetricIds = useMemo(
    () =>
      metrics
        .filter((metric) => metric.default_on)
        .sort((left, right) => left.default_rank - right.default_rank)
        .map((metric) => metric.metric_id),
    [metrics],
  );

  const policyTypeOptions = useMemo(
    () =>
      POLICY_TYPE_ORDER.filter((policyType) => events.some((event) => event.policy_type === policyType)).map(
        (value) => ({
          value,
          label: POLICY_TYPE_LABELS[value],
        }),
      ),
    [events],
  );

  useEffect(() => {
    if (!dataset || hasInitializedSelection || metrics.length === 0) {
      return;
    }

    setSelectedCategories(Array.from(new Set(metrics.map((metric) => metric.category_id))));
    setSelectedMetrics(coreMetricIds);
    setSelectedPolicyTypes(Array.from(new Set(events.map((event) => event.policy_type))));
    setHasInitializedSelection(true);
  }, [coreMetricIds, dataset, events, hasInitializedSelection, metrics]);

  const pointMap = useMemo<Record<string, TimelinePoint[]>>(() => {
    if (!dataset) {
      return {};
    }

    return metrics.reduce<Record<string, TimelinePoint[]>>((accumulator, metric) => {
      const seriesRows = series.filter((row) => row.metric_id === metric.metric_id);
      accumulator[metric.metric_id] = buildTimelinePoints(seriesRows);
      return accumulator;
    }, {});
  }, [dataset, metrics, series]);

  const pointIndexMap = useMemo<Record<string, Record<string, TimelinePoint>>>(() => {
    return Object.fromEntries(
      Object.entries(pointMap).map(([metricId, points]) => [
        metricId,
        Object.fromEntries(points.map((point) => [point.month_key, point])),
      ]),
    );
  }, [pointMap]);

  const allMonthKeys = useMemo(() => {
    const firstMetric = metrics[0];
    const eventMonthKeys = events.map((event) => toMonthKey(event.announced_at));

    if (!firstMetric && eventMonthKeys.length === 0) {
      return [];
    }

    const seriesMonthKeys = firstMetric ? (pointMap[firstMetric.metric_id] ?? []).map((point) => point.month_key) : [];
    const startMonth = seriesMonthKeys[0] ?? eventMonthKeys[0];
    const combinedMonthKeys = [...seriesMonthKeys, ...eventMonthKeys].sort();
    const endMonth = combinedMonthKeys[combinedMonthKeys.length - 1];

    if (!startMonth || !endMonth) {
      return [];
    }

    return buildMonthRange(startMonth, endMonth);
  }, [events, metrics, pointMap]);

  const focusedGovernment = useMemo(
    () => governments.find((government) => government.government_id === focusedGovernmentId) ?? null,
    [focusedGovernmentId, governments],
  );

  const visibleMonthKeys = useMemo(() => {
    if (focusedGovernment) {
      return getMonthKeysForDateRange(allMonthKeys, focusedGovernment.start_date, focusedGovernment.end_date);
    }

    return getVisibleMonthKeys(allMonthKeys, selectedRange);
  }, [allMonthKeys, focusedGovernment, selectedRange]);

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
      .filter((event) => focusedGovernmentId === 'ALL' || event.government_id === focusedGovernmentId)
      .sort((left, right) => left.announced_at.localeCompare(right.announced_at));
  }, [events, focusedGovernmentId, selectedPolicyTypes, visibleMonthKeys]);

  useEffect(() => {
    if (visibleEvents.length === 0) {
      setSelectedEventId(null);
      return;
    }

    if (!selectedEventId || !visibleEvents.some((event) => event.event_id === selectedEventId)) {
      setSelectedEventId(visibleEvents[visibleEvents.length - 1].event_id);
    }
  }, [selectedEventId, visibleEvents]);

  const selectedEvent = useMemo(
    () => visibleEvents.find((event) => event.event_id === selectedEventId) ?? null,
    [selectedEventId, visibleEvents],
  );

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

  const snapshotIndex = useMemo(
    () => Object.fromEntries(snapshots.map((snapshot) => [snapshot.metric_id, snapshot])),
    [snapshots],
  );

  const summarySnapshots = useMemo(
    () =>
      coreMetricIds
        .map((metricId) => snapshotIndex[metricId])
        .filter((snapshot): snapshot is NonNullable<typeof snapshot> => Boolean(snapshot)),
    [coreMetricIds, snapshotIndex],
  );

  const activeMonth = hoverMonth ?? selectedMonth;
  const activeGovernment =
    activeMonth && governments.length > 0 ? findGovernmentForMonthKey(activeMonth, governments) : null;
  const timelineStyle = {
    ['--month-columns' as string]: String(visibleMonthKeys.length),
    minWidth: `${264 + visibleMonthKeys.length * 48}px`,
  } as CSSProperties;

  async function handleRefresh() {
    try {
      setRefreshing(true);
      const nextDataset = await loadTimelineDataset();
      setDataset(nextDataset);
      setError(null);
    } catch (caughtError) {
      setError('새로고침에 실패했습니다. 이전 데이터는 유지합니다.');
    } finally {
      setRefreshing(false);
    }
  }

  function handleRangeChange(range: RangeOption) {
    startTransition(() => {
      setSelectedRange(range);
    });
  }

  function handleGovernmentFocusChange(governmentId: string) {
    startTransition(() => {
      setFocusedGovernmentId(governmentId);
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
      setFocusedGovernmentId('ALL');
      setSelectedRange('ALL');
      setSelectedPolicyTypes(Array.from(new Set(events.map((event) => event.policy_type))));
      setSelectedCategories(Array.from(new Set(metrics.map((metric) => metric.category_id))));
      setSelectedMetrics(coreMetricIds);
      setSearchQuery('');
    });
  }

  function handleSelectEvent(eventId: string) {
    const nextEvent = events.find((event) => event.event_id === eventId);

    if (!nextEvent) {
      return;
    }

    startTransition(() => {
      setSelectedEventId(eventId);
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
          <p className="eyebrow">Frontend MVP</p>
          <h1>아파트 투자 타임라인을 아직 불러오지 못했습니다.</h1>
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
      <section className="hero-card">
        <div className="hero-copy">
          <p className="eyebrow">Apartment Investor Timeline</p>
          <h1>정책이 가격보다 먼저 움직이는 순간을 읽는 아파트 타임라인</h1>
          <p>{dataset.market_brief}</p>
        </div>

        <div className="hero-meta">
          <div className="hero-status">
            <span>현재 포커스</span>
            <strong>{focusedGovernment?.government_name_ko ?? '전체 정부 비교'}</strong>
          </div>
          <div className="hero-status">
            <span>활성 정책 축</span>
            <strong>{selectedPolicyTypes.length}개 유형</strong>
          </div>
          <div className="hero-status">
            <span>선택 이벤트</span>
            <strong>{selectedEvent?.event_name_ko ?? '최신 이벤트 자동 선택'}</strong>
          </div>
          <div className="hero-status">
            <span>마지막 갱신</span>
            <strong>{formatTimestamp(dataset.last_updated_at)}</strong>
          </div>
        </div>

        <div className="hero-thesis">
          <span className="hero-thesis-tag">{activeGovernment?.tone ?? '전체 비교'}</span>
          <p>{focusedGovernment?.stance ?? activeGovernment?.stance ?? '정책과 시장 반응을 한 화면에서 비교합니다.'}</p>
        </div>

        <div className="summary-strip">
          {summarySnapshots.map((snapshot) => (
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
          selectedRange={selectedRange}
          focusedGovernmentId={focusedGovernmentId}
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
          onRefresh={handleRefresh}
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
                  focusedGovernmentId={focusedGovernmentId}
                />
                <PolicyEventLane
                  monthKeys={visibleMonthKeys}
                  events={visibleEvents}
                  governments={governments}
                  selectedEventId={selectedEventId}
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

export default App;
