import type { GovernmentTerm, MetricCatalogRow, PolicyEvent } from '../../types';
import { LAST_UPDATED_AT } from './metrics';

function findDuplicates(values: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  values.forEach((value) => {
    if (seen.has(value)) {
      duplicates.add(value);
      return;
    }

    seen.add(value);
  });

  return [...duplicates];
}

function isWithinGovernmentTerm(event: PolicyEvent, government: GovernmentTerm): boolean {
  if (event.announced_at < government.start_date) {
    return false;
  }

  if (government.end_date && event.announced_at > government.end_date) {
    return false;
  }

  return true;
}

export function validateSeedDataset(
  metrics: MetricCatalogRow[],
  governments: GovernmentTerm[],
  events: PolicyEvent[],
  referenceDate = LAST_UPDATED_AT.slice(0, 10),
) {
  const errors: string[] = [];
  const metricIds = new Set(metrics.map((metric) => metric.metric_id));
  const governmentById = new Map(governments.map((government) => [government.government_id, government]));

  const duplicateMetricIds = findDuplicates(metrics.map((metric) => metric.metric_id));
  if (duplicateMetricIds.length > 0) {
    errors.push(`중복 metric_id: ${duplicateMetricIds.join(', ')}`);
  }

  const duplicateGovernmentIds = findDuplicates(governments.map((government) => government.government_id));
  if (duplicateGovernmentIds.length > 0) {
    errors.push(`중복 government_id: ${duplicateGovernmentIds.join(', ')}`);
  }

  const duplicateEventIds = findDuplicates(events.map((event) => event.event_id));
  if (duplicateEventIds.length > 0) {
    errors.push(`중복 event_id: ${duplicateEventIds.join(', ')}`);
  }

  const duplicateMetricRanks = findDuplicates(
    metrics.filter((metric) => metric.default_on).map((metric) => String(metric.default_rank)),
  );
  if (duplicateMetricRanks.length > 0) {
    errors.push(`중복 default_rank(기본 노출 지표): ${duplicateMetricRanks.join(', ')}`);
  }

  events.forEach((event) => {
    const government = governmentById.get(event.government_id);

    if (!government) {
      errors.push(`${event.event_id}: 존재하지 않는 government_id ${event.government_id}`);
      return;
    }

    if (!isWithinGovernmentTerm(event, government)) {
      errors.push(`${event.event_id}: ${government.government_name_ko} 임기 밖 날짜 ${event.announced_at}`);
    }

    const missingMetricIds = event.focus_metric_ids.filter((metricId) => !metricIds.has(metricId));
    if (missingMetricIds.length > 0) {
      errors.push(`${event.event_id}: 존재하지 않는 focus_metric_ids ${missingMetricIds.join(', ')}`);
    }

    const shouldBeScheduled = event.announced_at > referenceDate;
    if (shouldBeScheduled && event.event_status !== 'SCHEDULED') {
      errors.push(`${event.event_id}: 미래 이벤트인데 event_status=${event.event_status}`);
    }

    if (!shouldBeScheduled && event.event_status !== 'PUBLISHED') {
      errors.push(`${event.event_id}: 과거/현재 이벤트인데 event_status=${event.event_status}`);
    }
  });

  if (errors.length > 0) {
    throw new Error(`부동산 seed 데이터 검증 실패\n- ${errors.join('\n- ')}`);
  }
}
