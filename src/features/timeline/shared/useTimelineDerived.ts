import { useMemo } from 'react';
import {
  buildMonthRange,
  buildTimelinePoints,
  toMonthKey,
} from '../../../lib/timeline';
import type {
  PolicyType,
  TimelineDataset,
  TimelinePoint,
} from '../../../types';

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

export function useTimelineDerived(dataset: TimelineDataset | null) {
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

  return {
    metrics,
    snapshots,
    series,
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
    snapshotIndex,
    summarySnapshots,
  };
}
