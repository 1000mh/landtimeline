import type {
  DisplayMode,
  GovernmentTerm,
  PolicyEvent,
  RangeOption,
  SeriesRow,
  TimelinePoint,
} from '../types';

const RANGE_SIZE: Record<Exclude<RangeOption, 'ALL'>, number> = {
  '1Y': 12,
  '5Y': 60,
  '10Y': 120,
};

export function buildMonthRange(startMonth: string, endMonth: string): string[] {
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

export interface EventLanePlacement {
  event_id: string;
  row: number;
  column_start: number;
  column_span: number;
}

export function toMonthKey(obsDate: string): string {
  return obsDate.slice(0, 7);
}

export function getVisibleMonthKeys(allMonthKeys: string[], range: RangeOption): string[] {
  if (range === 'ALL') {
    return allMonthKeys;
  }

  return allMonthKeys.slice(-RANGE_SIZE[range]);
}

export function getMonthKeysForDateRange(
  allMonthKeys: string[],
  startDate: string,
  endDate: string | null,
): string[] {
  const startMonth = toMonthKey(startDate);
  const endMonth = endDate ? toMonthKey(endDate) : allMonthKeys[allMonthKeys.length - 1];
  return allMonthKeys.filter((monthKey) => monthKey >= startMonth && monthKey <= endMonth);
}

export function buildTimelinePoints(seriesRows: SeriesRow[]): TimelinePoint[] {
  const sortedRows = [...seriesRows].sort((left, right) => left.obs_date.localeCompare(right.obs_date));
  const baseValue = sortedRows[0]?.value ?? 1;

  return sortedRows.map((row, index) => {
    const previousRow = sortedRows[index - 1];
    const previousYearRow = sortedRows[index - 12];
    const momPct = getPercentChange(row.value, previousRow?.value);
    const yoyPct = getPercentChange(row.value, previousYearRow?.value);

    return {
      ...row,
      month_key: toMonthKey(row.obs_date),
      mom_pct: momPct,
      yoy_pct: yoyPct,
      indexed_value: Number(((row.value / baseValue) * 100).toFixed(1)),
      trend_direction: getTrendDirection(momPct),
    };
  });
}

export function formatMonthLabel(monthKey: string, compact = false): string {
  const [year, month] = monthKey.split('-');

  if (compact) {
    return `${Number(month)}월`;
  }

  return `${year}.${month}`;
}

export function formatCalendarDate(dateString: string | null): string {
  if (!dateString) {
    return '-';
  }

  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(dateString));
}

export function formatValue(value: number, unit: string): string {
  const formatter =
    unit === '%'
      ? new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2, minimumFractionDigits: 1 })
      : unit === 'INDEX' || unit === '천건' || unit === '만호' || unit === '조원' || unit === '배'
        ? new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })
        : new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 0 });

  return `${formatter.format(value)} ${unit}`;
}

export function formatChange(value: number | null): string {
  if (value === null) {
    return '데이터 없음';
  }

  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}

export function formatTimestamp(isoString: string): string {
  return new Intl.DateTimeFormat('ko-KR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(isoString));
}

export function getDisplayMetricValue(point: TimelinePoint, mode: DisplayMode): number | null {
  if (mode === 'VALUE') {
    return point.value;
  }

  if (mode === 'MOM') {
    return point.mom_pct;
  }

  if (mode === 'YOY') {
    return point.yoy_pct;
  }

  return point.indexed_value;
}

export function getDisplayMetricLabel(point: TimelinePoint, mode: DisplayMode): string {
  if (mode === 'VALUE') {
    return formatValue(point.value, point.unit);
  }

  if (mode === 'INDEX') {
    return `${point.indexed_value.toFixed(1)} pt`;
  }

  return formatChange(getDisplayMetricValue(point, mode));
}

export function getMarkerTone(point: TimelinePoint, mode: DisplayMode): 'up' | 'down' | 'neutral' {
  const comparableValue = mode === 'VALUE' ? point.mom_pct : getDisplayMetricValue(point, mode);

  if (comparableValue === null || Math.abs(comparableValue) < 0.15) {
    return 'neutral';
  }

  return comparableValue > 0 ? 'up' : 'down';
}

export function getMarkerScale(point: TimelinePoint, mode: DisplayMode): 'sm' | 'md' | 'lg' | 'xl' {
  const comparableValue =
    mode === 'VALUE'
      ? Math.abs(point.mom_pct ?? 0)
      : mode === 'INDEX'
        ? Math.abs(point.indexed_value - 100)
        : Math.abs(getDisplayMetricValue(point, mode) ?? 0);

  if (comparableValue >= 10) {
    return 'xl';
  }

  if (comparableValue >= 5) {
    return 'lg';
  }

  if (comparableValue >= 2) {
    return 'md';
  }

  return 'sm';
}

export function buildSparklinePath(points: TimelinePoint[], width: number, height: number): string {
  const values = points.map((point) => point.value);

  if (values.length < 2) {
    return '';
  }

  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const span = maxValue - minValue || 1;

  return values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * width;
      const y = height - ((value - minValue) / span) * height;
      const prefix = index === 0 ? 'M' : 'L';
      return `${prefix}${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(' ');
}

export function findGovernmentForMonthKey(
  monthKey: string,
  governments: GovernmentTerm[],
): GovernmentTerm | null {
  return (
    governments.find((government) => {
      const startMonth = toMonthKey(government.start_date);
      const endMonth = government.end_date
        ? toMonthKey(government.end_date)
        : '9999-12';

      return monthKey >= startMonth && monthKey <= endMonth;
    }) ?? null
  );
}

export function buildEventLaneLayout(
  events: PolicyEvent[],
  monthKeys: string[],
): { placements: EventLanePlacement[]; rowCount: number } {
  const monthIndex = Object.fromEntries(monthKeys.map((monthKey, index) => [monthKey, index]));
  const rowEnds: number[] = [];
  const placements: EventLanePlacement[] = [];
  const maxSpan = monthKeys.length > 180 ? 2 : monthKeys.length > 96 ? 3 : 4;

  [...events]
    .sort(
      (left, right) =>
        left.announced_at.localeCompare(right.announced_at) ||
        right.importance_score - left.importance_score,
    )
    .forEach((event) => {
      const eventMonth = toMonthKey(event.announced_at);
      const eventMonthIndex = monthIndex[eventMonth];

      if (eventMonthIndex === undefined) {
        return;
      }

      const columnStart = eventMonthIndex + 2;
      const requestedSpan = Math.max(2, Math.min(maxSpan, Math.ceil(event.event_name_ko.length / 11) + 1));
      const columnSpan = Math.min(requestedSpan, Math.max(1, monthKeys.length - eventMonthIndex));
      let row = 1;

      while ((rowEnds[row - 1] ?? 0) >= columnStart) {
        row += 1;
      }

      rowEnds[row - 1] = columnStart + columnSpan;

      placements.push({
        event_id: event.event_id,
        row,
        column_start: columnStart,
        column_span: columnSpan,
      });
    });

  return {
    placements,
    rowCount: Math.max(1, rowEnds.length),
  };
}

function getPercentChange(currentValue: number, previousValue?: number): number | null {
  if (previousValue === undefined || previousValue === 0) {
    return null;
  }

  return Number((((currentValue - previousValue) / previousValue) * 100).toFixed(1));
}

function getTrendDirection(change: number | null): 'up' | 'down' | 'flat' {
  if (change === null || Math.abs(change) < 0.15) {
    return 'flat';
  }

  return change > 0 ? 'up' : 'down';
}
