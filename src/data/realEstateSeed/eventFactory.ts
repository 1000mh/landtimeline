import type { EventStatus, PolicyEvent, PolicyType } from '../../types';
import { LAST_UPDATED_AT } from './metrics';

function createPolicySearchUrl(query: string): string {
  return `https://www.korea.kr/search?keyword=${encodeURIComponent(query)}`;
}

function getDefaultFocusMetricIds(policyType: PolicyType): string[] {
  if (policyType === 'TAX') {
    return ['APT_SEOUL_SALE_IDX', 'APT_SEOUL_TRX', 'HH_MORTGAGE_LOANS'];
  }

  if (policyType === 'LOAN') {
    return ['APT_SEOUL_TRX', 'HH_MORTGAGE_LOANS', 'APT_SEOUL_SALE_IDX'];
  }

  if (policyType === 'REGION') {
    return ['APT_SEOUL_SALE_IDX', 'APT_SEOUL_TRX', 'HH_MORTGAGE_LOANS'];
  }

  if (policyType === 'SUPPLY') {
    return ['APT_PERMITS', 'APT_STARTS', 'APT_UNSOLD'];
  }

  if (policyType === 'LEASE') {
    return ['APT_SEOUL_JEONSE_IDX', 'APT_SEOUL_SALE_IDX', 'APT_SEOUL_TRX'];
  }

  if (policyType === 'REDEVELOPMENT') {
    return ['APT_PERMITS', 'APT_STARTS', 'APT_SEOUL_SALE_IDX'];
  }

  return ['APT_SEOUL_JEONSE_IDX', 'APT_UNSOLD', 'APT_SEOUL_TRX'];
}

function resolveEventStatus(announcedAt: string, eventStatus?: EventStatus): EventStatus {
  if (eventStatus) {
    return eventStatus;
  }

  return announcedAt > LAST_UPDATED_AT.slice(0, 10) ? 'SCHEDULED' : 'PUBLISHED';
}

export function createPolicyEvent({
  source,
  source_query,
  source_url,
  focus_metric_ids,
  event_status,
  ...event
}: Omit<PolicyEvent, 'source' | 'source_url' | 'focus_metric_ids' | 'event_status'> & {
  source?: string;
  source_query?: string;
  source_url?: string;
  focus_metric_ids?: string[];
  event_status?: EventStatus;
}): PolicyEvent {
  return {
    ...event,
    source: source ?? '정책브리핑',
    source_url: source_url ?? createPolicySearchUrl(source_query ?? event.event_name_ko),
    focus_metric_ids: focus_metric_ids ?? getDefaultFocusMetricIds(event.policy_type),
    event_status: resolveEventStatus(event.announced_at, event_status),
  };
}
