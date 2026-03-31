export type RangeOption = '1Y' | '5Y' | '10Y' | 'ALL';
export type DisplayMode = 'VALUE' | 'MOM' | 'YOY' | 'INDEX';
export type WorkflowStatus = 'SUCCESS' | 'FAILED' | 'PARTIAL';
export type PolicyType = 'TAX' | 'LOAN' | 'REGION' | 'SUPPLY' | 'LEASE' | 'REDEVELOPMENT' | 'RISK';
export type MetricFrequency = 'MONTHLY';
export type RegionScope = 'SEOUL' | 'NATIONAL';
export type EventStatus = 'PUBLISHED' | 'SCHEDULED';

export interface MetricCatalogRow {
  metric_id: string;
  metric_name_ko: string;
  category_id: string;
  category_name_ko: string;
  default_on: boolean;
  default_rank: number;
  unit: string;
  accent: string;
  description: string;
  investor_focus: string;
  frequency: MetricFrequency;
  source_code: string;
  region_scope: RegionScope;
}

export interface SnapshotRow {
  metric_id: string;
  metric_name_ko: string;
  category_id: string;
  category_name_ko: string;
  default_on: boolean;
  default_rank: number;
  latest_date: string;
  latest_value: number;
  change_1m_pct: number | null;
  change_1y_pct: number | null;
  unit: string;
  updated_at: string;
  signal_label: string;
}

export interface SeriesRow {
  metric_id: string;
  category_id: string;
  obs_date: string;
  value: number;
  unit: string;
  source: string;
  source_code: string;
  frequency: MetricFrequency;
  load_batch_id: string;
  updated_at: string;
  is_provisional: boolean | null;
}

export interface WorkflowStatusRow {
  workflow_name: string;
  status: WorkflowStatus;
  start_at: string;
  end_at: string;
  success_rows: number;
  error_rows: number;
  detail: string;
}

export interface ErrorSummaryRow {
  load_batch_id: string;
  error_count: number;
  latest_error_at: string;
  label: string;
}

export interface GovernmentTerm {
  government_id: string;
  government_name_ko: string;
  president_name_ko: string;
  start_date: string;
  end_date: string | null;
  accent: string;
  tone: string;
  stance: string;
  is_transition?: boolean;
}

export interface PolicyEvent {
  event_id: string;
  government_id: string;
  event_name_ko: string;
  announced_at: string;
  effective_at: string | null;
  revised_at: string | null;
  policy_type: PolicyType;
  policy_type_label: string;
  target_region: string;
  target_segment: string;
  summary: string;
  investor_takeaway: string;
  importance_score: number;
  source: string;
  source_url: string;
  focus_metric_ids: string[];
  event_status: EventStatus;
}

export interface EventImpactRow {
  event_id: string;
  metric_id: string;
  metric_name_ko: string;
  unit: string;
  baseline_month: string;
  after_3m_month: string;
  after_6m_month: string;
  baseline_value: number | null;
  after_3m_value: number | null;
  after_6m_value: number | null;
  delta_3m_pct: number | null;
  delta_6m_pct: number | null;
}

export interface TimelineDataset {
  mode: 'MOCK_LOCAL';
  metrics: MetricCatalogRow[];
  snapshots: SnapshotRow[];
  series: SeriesRow[];
  governments: GovernmentTerm[];
  events: PolicyEvent[];
  event_impacts: EventImpactRow[];
  statuses: WorkflowStatusRow[];
  errors: ErrorSummaryRow[];
  last_updated_at: string;
  market_brief: string;
}

export interface TimelinePoint extends SeriesRow {
  month_key: string;
  mom_pct: number | null;
  yoy_pct: number | null;
  indexed_value: number;
  trend_direction: 'up' | 'down' | 'flat';
}
