import type {
  ErrorSummaryRow,
  EventImpactRow,
  GovernmentTerm,
  MetricCatalogRow,
  PolicyEvent,
  SeriesRow,
  SnapshotRow,
  TimelineDataset,
  WorkflowStatusRow,
} from '../../types';
import { EVENTS } from './events';
import { GOVERNMENTS } from './governments';
import { LAST_UPDATED_AT, LOAD_BATCH_ID, METRICS } from './metrics';
import { validateSeedDataset } from './validation';

export const DEFAULT_MARKET_BRIEF =
  '2026년 3월 11일 기준 노무현 정부부터 중앙정부 핵심 부동산 패키지와 서울시 토허제 조정까지 반영했다. 2025년 2월 12일 서울시 일부 해제와 2025년 3월 19일 확대 재지정은 윤석열 정부 구간에, 2026년 5월 9일·10일 다주택자 중과 유예 일몰·재시행은 예정 이벤트로 포함했다.';

export interface TimelineDatasetBuildInput {
  metrics: MetricCatalogRow[];
  governments: GovernmentTerm[];
  events: PolicyEvent[];
  series: SeriesRow[];
  lastUpdatedAt: string;
  statuses: WorkflowStatusRow[];
  errors: ErrorSummaryRow[];
  marketBrief?: string;
}

export function createMockTimelineDataset(): TimelineDataset {
  validateSeedDataset(METRICS, GOVERNMENTS, EVENTS);

  const series = createSeedSeries(METRICS, '2003-01', '2026-03');
  const eventImpacts = buildEventImpacts(EVENTS, METRICS, series);
  const statuses = buildStatuses(series, eventImpacts);
  const errors = buildErrors();

  return buildTimelineDataset({
    metrics: METRICS,
    governments: GOVERNMENTS,
    events: EVENTS,
    series,
    lastUpdatedAt: LAST_UPDATED_AT,
    statuses,
    errors,
    marketBrief: DEFAULT_MARKET_BRIEF,
  });
}

export function buildTimelineDataset({
  metrics,
  governments,
  events,
  series,
  lastUpdatedAt,
  statuses,
  errors,
  marketBrief,
}: TimelineDatasetBuildInput): TimelineDataset {
  const snapshots = buildSnapshots(metrics, series, lastUpdatedAt);
  const eventImpacts = buildEventImpacts(events, metrics, series);

  return {
    mode: 'MOCK_LOCAL',
    metrics,
    snapshots,
    series,
    governments,
    events,
    event_impacts: eventImpacts,
    statuses,
    errors,
    last_updated_at: lastUpdatedAt,
    market_brief: marketBrief ?? DEFAULT_MARKET_BRIEF,
  };
}

export function createSeedSeries(metrics: MetricCatalogRow[], startMonth: string, endMonth: string): SeriesRow[] {
  const monthKeys = buildMonthKeys(startMonth, endMonth);
  return metrics.flatMap((metric) => buildSeries(metric, monthKeys));
}

function buildSeries(metric: MetricCatalogRow, monthKeys: string[]): SeriesRow[] {
  return monthKeys.map((monthKey, index) => ({
    metric_id: metric.metric_id,
    category_id: metric.category_id,
    obs_date: `${monthKey}-01`,
    value: getMetricValue(metric.metric_id, monthKey, index),
    unit: metric.unit,
    source: getMetricSource(metric.metric_id),
    source_code: metric.source_code,
    frequency: metric.frequency,
    load_batch_id: LOAD_BATCH_ID,
    updated_at: LAST_UPDATED_AT,
    is_provisional: metric.metric_id === 'APT_STARTS' && monthKey >= '2025-12',
  }));
}

export function buildSnapshots(
  metrics: MetricCatalogRow[],
  series: SeriesRow[],
  updatedAt: string,
): SnapshotRow[] {
  return metrics.map((metric) => {
    const metricSeries = series
      .filter((row) => row.metric_id === metric.metric_id)
      .sort((left, right) => left.obs_date.localeCompare(right.obs_date));

    const latestRow = metricSeries[metricSeries.length - 1];
    const previousMonthRow = metricSeries[metricSeries.length - 2];
    const previousYearRow = metricSeries[metricSeries.length - 13];
    const change1m = getPercentChange(latestRow.value, previousMonthRow?.value);
    const change1y = getPercentChange(latestRow.value, previousYearRow?.value);

    return {
      metric_id: metric.metric_id,
      metric_name_ko: metric.metric_name_ko,
      category_id: metric.category_id,
      category_name_ko: metric.category_name_ko,
      default_on: metric.default_on,
      default_rank: metric.default_rank,
      latest_date: latestRow.obs_date,
      latest_value: latestRow.value,
      change_1m_pct: change1m,
      change_1y_pct: change1y,
      unit: metric.unit,
      updated_at: updatedAt,
      signal_label: getSignalLabel(metric.metric_id, change1m, change1y),
    };
  });
}

export function buildEventImpacts(
  events: PolicyEvent[],
  metrics: MetricCatalogRow[],
  series: SeriesRow[],
): EventImpactRow[] {
  const metricById = Object.fromEntries(metrics.map((metric) => [metric.metric_id, metric]));
  const seriesIndex = Object.fromEntries(
    metrics.map((metric) => {
      const rows = series.filter((row) => row.metric_id === metric.metric_id);
      return [metric.metric_id, Object.fromEntries(rows.map((row) => [toMonthKey(row.obs_date), row]))];
    }),
  ) as Record<string, Record<string, SeriesRow>>;

  return events.flatMap((event) =>
    event.focus_metric_ids.map((metricId) => {
      const metric = metricById[metricId];
      const eventMonth = toMonthKey(event.announced_at);
      const baselineMonth = shiftMonthKey(eventMonth, -3);
      const after3Month = shiftMonthKey(eventMonth, 3);
      const after6Month = shiftMonthKey(eventMonth, 6);
      const baselineRow = seriesIndex[metricId]?.[baselineMonth];
      const after3Row = seriesIndex[metricId]?.[after3Month];
      const after6Row = seriesIndex[metricId]?.[after6Month];

      return {
        event_id: event.event_id,
        metric_id: metricId,
        metric_name_ko: metric.metric_name_ko,
        unit: metric.unit,
        baseline_month: baselineMonth,
        after_3m_month: after3Month,
        after_6m_month: after6Month,
        baseline_value: baselineRow?.value ?? null,
        after_3m_value: after3Row?.value ?? null,
        after_6m_value: after6Row?.value ?? null,
        delta_3m_pct:
          baselineRow && after3Row ? getPercentChange(after3Row.value, baselineRow.value) : null,
        delta_6m_pct:
          baselineRow && after6Row ? getPercentChange(after6Row.value, baselineRow.value) : null,
      };
    }),
  );
}

function buildStatuses(series: SeriesRow[], eventImpacts: EventImpactRow[]): WorkflowStatusRow[] {
  const actualGovernments = GOVERNMENTS.filter((government) => !government.is_transition).length;
  const transitionGovernments = GOVERNMENTS.filter((government) => government.is_transition).length;

  return [
    {
      workflow_name: '정책 이벤트 커버리지',
      status: 'SUCCESS',
      start_at: '2026-03-11T14:20:00+09:00',
      end_at: '2026-03-11T14:24:00+09:00',
      success_rows: EVENTS.length,
      error_rows: 0,
      detail: `실정부 ${actualGovernments}개 + 전환기 ${transitionGovernments}개, 중앙정부 핵심 정책 이벤트 ${EVENTS.length}건 반영`,
    },
    {
      workflow_name: '아파트 월간 지표 스냅샷',
      status: 'SUCCESS',
      start_at: '2026-03-11T14:24:00+09:00',
      end_at: '2026-03-11T14:25:00+09:00',
      success_rows: series.length,
      error_rows: 0,
      detail: '가격·거래·공급·금융 9개 지표를 2003년 1월부터 월 단위 적재',
    },
    {
      workflow_name: '이벤트 전후 반응 카드',
      status: 'PARTIAL',
      start_at: '2026-03-11T14:25:00+09:00',
      end_at: '2026-03-11T14:25:36+09:00',
      success_rows: eventImpacts.length,
      error_rows: 1,
      detail:
        '다음 단계는 정책 발표 뒤 매매·전세가격, 거래량, 금리, 미분양, 인허가를 붙여 정책→시장 반응 분석표로 확장하는 작업',
    },
  ];
}

function buildErrors(): ErrorSummaryRow[] {
  return [
    {
      load_batch_id: LOAD_BATCH_ID,
      error_count: 1,
      latest_error_at: '2026-03-11T14:25:36+09:00',
      label: '정책→시장 반응 분석표(매매·전세·거래·금리·미분양·인허가) 후속 연동 대기',
    },
  ];
}

export function buildMonthKeys(startMonth: string, endMonth: string): string[] {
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

function getMetricValue(metricId: string, monthKey: string, index: number): number {
  if (metricId === 'APT_SEOUL_SALE_IDX') {
    const value =
      61 +
      index * 0.19 +
      Math.sin(index / 6) * 1.4 +
      ramp(monthKey, '2005-01', '2007-01', 10.5) -
      ramp(monthKey, '2008-09', '2009-08', 8.2) +
      ramp(monthKey, '2014-01', '2016-11', 8.4) +
      ramp(monthKey, '2018-09', '2021-10', 24.5) -
      ramp(monthKey, '2022-06', '2023-09', 12.2) +
      ramp(monthKey, '2024-04', '2026-03', 11.6);
    return Number(value.toFixed(1));
  }

  if (metricId === 'APT_SEOUL_JEONSE_IDX') {
    const value =
      64 +
      index * 0.16 +
      Math.cos(index / 7.4) * 1.1 +
      ramp(monthKey, '2006-01', '2007-01', 4.4) -
      ramp(monthKey, '2008-09', '2009-08', 2.2) +
      ramp(monthKey, '2010-01', '2011-12', 9.2) +
      ramp(monthKey, '2016-01', '2018-01', 5.8) +
      ramp(monthKey, '2020-07', '2021-12', 13.8) -
      ramp(monthKey, '2022-10', '2024-01', 7.1) +
      ramp(monthKey, '2025-01', '2026-03', 5.3);
    return Number(value.toFixed(1));
  }

  if (metricId === 'APT_NATIONAL_SALE_IDX') {
    const value =
      72 +
      index * 0.11 +
      Math.sin(index / 8.5) * 0.9 +
      ramp(monthKey, '2005-01', '2007-01', 4.8) -
      ramp(monthKey, '2008-09', '2009-08', 5.5) +
      ramp(monthKey, '2014-01', '2016-11', 4.2) +
      ramp(monthKey, '2018-09', '2021-10', 11.4) -
      ramp(monthKey, '2022-06', '2023-09', 6.8) +
      ramp(monthKey, '2024-04', '2026-03', 4.6);
    return Number(value.toFixed(1));
  }

  if (metricId === 'APT_SEOUL_TRX') {
    const value =
      6.8 +
      Math.sin(index / 3.8) * 0.5 +
      ramp(monthKey, '2005-01', '2006-12', 4.2) -
      ramp(monthKey, '2008-10', '2009-09', 5.0) +
      ramp(monthKey, '2014-01', '2015-10', 3.6) -
      ramp(monthKey, '2018-09', '2019-03', 1.4) -
      ramp(monthKey, '2020-08', '2020-12', 1.1) -
      ramp(monthKey, '2022-07', '2023-04', 4.7) +
      ramp(monthKey, '2024-03', '2025-12', 4.6);
    return Number(Math.max(1.7, value).toFixed(1));
  }

  if (metricId === 'APT_UNSOLD') {
    const value =
      3.4 +
      Math.cos(index / 4.5) * 0.3 +
      ramp(monthKey, '2008-09', '2010-03', 5.1) -
      ramp(monthKey, '2014-01', '2015-08', 2.6) +
      ramp(monthKey, '2022-06', '2023-12', 4.0) -
      ramp(monthKey, '2024-06', '2026-03', 1.9);
    return Number(Math.max(0.8, value).toFixed(1));
  }

  if (metricId === 'APT_PERMITS') {
    const value =
      2.9 +
      Math.sin(index / 5.7) * 0.24 +
      ramp(monthKey, '2006-01', '2007-12', 0.8) -
      ramp(monthKey, '2008-09', '2010-06', 1.0) +
      ramp(monthKey, '2014-09', '2016-12', 1.4) -
      ramp(monthKey, '2021-01', '2023-06', 1.7) +
      ramp(monthKey, '2024-08', '2026-03', 1.1);
    return Number(Math.max(0.8, value).toFixed(1));
  }

  if (metricId === 'APT_STARTS') {
    const value =
      2.4 +
      Math.cos(index / 4.8) * 0.22 +
      ramp(monthKey, '2005-01', '2007-01', 0.7) -
      ramp(monthKey, '2008-09', '2010-09', 1.1) +
      ramp(monthKey, '2015-01', '2017-01', 1.5) -
      ramp(monthKey, '2022-01', '2024-03', 1.7) +
      ramp(monthKey, '2025-09', '2026-03', 0.9);
    return Number(Math.max(0.6, value).toFixed(1));
  }

  if (metricId === 'HH_MORTGAGE_LOANS') {
    const value =
      320 +
      index * 2.9 +
      Math.sin(index / 5.2) * 8 +
      ramp(monthKey, '2005-01', '2007-12', 48) -
      ramp(monthKey, '2008-09', '2009-09', 36) +
      ramp(monthKey, '2014-01', '2017-12', 110) +
      ramp(monthKey, '2020-06', '2021-12', 98) -
      ramp(monthKey, '2022-07', '2023-12', 34) +
      ramp(monthKey, '2024-04', '2025-12', 42);
    return Number(value.toFixed(1));
  }

  return getBaseRate(monthKey);
}

function getBaseRate(monthKey: string): number {
  const rateSteps: Array<[string, number]> = [
    ['2003-01', 4.25],
    ['2004-11', 3.5],
    ['2005-10', 3.75],
    ['2006-08', 4.5],
    ['2007-08', 5.0],
    ['2008-10', 4.25],
    ['2008-12', 3.0],
    ['2009-02', 2.0],
    ['2010-07', 2.25],
    ['2010-11', 2.5],
    ['2011-01', 2.75],
    ['2011-06', 3.25],
    ['2012-07', 3.0],
    ['2014-08', 2.5],
    ['2015-03', 1.75],
    ['2015-06', 1.5],
    ['2016-06', 1.25],
    ['2017-11', 1.5],
    ['2018-11', 1.75],
    ['2019-07', 1.5],
    ['2019-10', 1.25],
    ['2020-03', 0.75],
    ['2020-05', 0.5],
    ['2021-08', 0.75],
    ['2021-11', 1.0],
    ['2022-01', 1.25],
    ['2022-04', 1.5],
    ['2022-07', 2.25],
    ['2022-10', 3.0],
    ['2023-01', 3.5],
    ['2024-10', 3.25],
    ['2025-08', 2.75],
    ['2025-11', 2.5],
  ];

  let currentRate = rateSteps[0][1];

  rateSteps.forEach(([stepMonthKey, rate]) => {
    if (monthKey >= stepMonthKey) {
      currentRate = rate;
    }
  });

  return currentRate;
}

function getSignalLabel(metricId: string, change1m: number | null, change1y: number | null): string {
  if (metricId === 'APT_UNSOLD') {
    if ((change1y ?? 0) > 15) {
      return '재고 부담';
    }
    if ((change1y ?? 0) < -10) {
      return '재고 해소';
    }
  }

  if (metricId === 'KR_BASE_RATE') {
    if ((change1m ?? 0) < 0) {
      return '완화 전환';
    }
    if ((change1y ?? 0) > 20) {
      return '긴축 구간';
    }
  }

  if ((change1y ?? 0) > 8) {
    return '강한 반등';
  }

  if ((change1y ?? 0) > 3) {
    return '완만한 회복';
  }

  if ((change1y ?? 0) < -5) {
    return '냉각 심화';
  }

  return '보합권';
}

function getMetricSource(metricId: string): string {
  if (metricId === 'KR_BASE_RATE') {
    return '한국은행';
  }

  if (metricId === 'HH_MORTGAGE_LOANS') {
    return '금융위원회 / 한국은행';
  }

  if (metricId === 'APT_SEOUL_TRX') {
    return '국토교통부 실거래가 공개시스템';
  }

  if (metricId === 'APT_UNSOLD' || metricId === 'APT_PERMITS' || metricId === 'APT_STARTS') {
    return '국토교통부 통계누리';
  }

  return '한국부동산원 R-ONE';
}

function ramp(monthKey: string, startMonth: string, endMonth: string, amount: number): number {
  if (monthKey < startMonth) {
    return 0;
  }

  if (monthKey >= endMonth) {
    return amount;
  }

  const totalMonths = monthDistance(startMonth, endMonth);
  const currentMonths = monthDistance(startMonth, monthKey);
  return (amount * currentMonths) / totalMonths;
}

function monthDistance(startMonth: string, endMonth: string): number {
  const [startYear, startMonthNumber] = startMonth.split('-').map(Number);
  const [endYear, endMonthNumber] = endMonth.split('-').map(Number);
  return (endYear - startYear) * 12 + (endMonthNumber - startMonthNumber);
}

function shiftMonthKey(monthKey: string, offset: number): string {
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 1 + offset, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function toMonthKey(obsDate: string): string {
  return obsDate.slice(0, 7);
}

function getPercentChange(currentValue: number, previousValue?: number): number | null {
  if (previousValue === undefined || previousValue === 0) {
    return null;
  }

  return Number((((currentValue - previousValue) / previousValue) * 100).toFixed(1));
}
