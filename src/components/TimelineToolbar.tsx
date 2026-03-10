import type {
  DisplayMode,
  GovernmentTerm,
  MetricCatalogRow,
  PolicyType,
  RangeOption,
} from '../types';

interface TimelineToolbarProps {
  metrics: MetricCatalogRow[];
  governments: GovernmentTerm[];
  policyTypeOptions: Array<{ value: PolicyType; label: string }>;
  availableMetrics: MetricCatalogRow[];
  selectedRange: RangeOption;
  focusedGovernmentId: string;
  selectedPolicyTypes: PolicyType[];
  selectedCategories: string[];
  selectedMetrics: string[];
  searchQuery: string;
  displayMode: DisplayMode;
  onRangeChange: (range: RangeOption) => void;
  onGovernmentFocusChange: (governmentId: string) => void;
  onTogglePolicyType: (policyType: PolicyType) => void;
  onToggleCategory: (categoryId: string) => void;
  onToggleMetric: (metricId: string) => void;
  onResetCore: () => void;
  onSearchChange: (query: string) => void;
  onDisplayModeChange: (mode: DisplayMode) => void;
}

const RANGE_OPTIONS: RangeOption[] = ['1Y', '5Y', '10Y', 'ALL'];
const DISPLAY_OPTIONS: Array<{ value: DisplayMode; label: string }> = [
  { value: 'MOM', label: 'MoM%' },
  { value: 'YOY', label: 'YoY%' },
  { value: 'INDEX', label: 'Index=100' },
  { value: 'VALUE', label: '실값' },
];

export function TimelineToolbar({
  metrics,
  governments,
  policyTypeOptions,
  availableMetrics,
  selectedRange,
  focusedGovernmentId,
  selectedPolicyTypes,
  selectedCategories,
  selectedMetrics,
  searchQuery,
  displayMode,
  onRangeChange,
  onGovernmentFocusChange,
  onTogglePolicyType,
  onToggleCategory,
  onToggleMetric,
  onResetCore,
  onSearchChange,
  onDisplayModeChange,
}: TimelineToolbarProps) {
  const categories = Array.from(
    new Map(
      metrics.map((metric) => [
        metric.category_id,
        {
          category_id: metric.category_id,
          category_name_ko: metric.category_name_ko,
        },
      ]),
    ).values(),
  );
  const focusableGovernments = governments.filter((government) => !government.is_transition);

  return (
    <section className="panel card toolbar-card">
      <div className="card-head">
        <div>
          <p className="eyebrow">Investor Controls</p>
          <h2>정책·시장 필터</h2>
        </div>
        <button className="secondary-button" type="button" onClick={onResetCore}>
          투자 기본세트 복원
        </button>
      </div>

      <div className="toolbar-section">
        <div className="metric-picker-head">
          <span className="section-label">정부 포커스</span>
          <span className="metric-count">
            {focusedGovernmentId === 'ALL' ? '전체 구간' : '선택 정부 우선'}
          </span>
        </div>
        <div className="chip-wrap">
          <button
            className={focusedGovernmentId === 'ALL' ? 'filter-chip is-active' : 'filter-chip'}
            type="button"
            onClick={() => onGovernmentFocusChange('ALL')}
          >
            전체
          </button>
          {focusableGovernments.map((government) => (
            <button
              key={government.government_id}
              className={
                focusedGovernmentId === government.government_id
                  ? 'filter-chip is-active'
                  : 'filter-chip'
              }
              type="button"
              onClick={() => onGovernmentFocusChange(government.government_id)}
            >
              {government.president_name_ko}
            </button>
          ))}
        </div>
      </div>

      <div className="toolbar-section">
        <span className="section-label">기간</span>
        <div className="segmented">
          {RANGE_OPTIONS.map((option) => (
            <button
              key={option}
              className={option === selectedRange ? 'segment is-active' : 'segment'}
              type="button"
              onClick={() => onRangeChange(option)}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="toolbar-section">
        <span className="section-label">표시 모드</span>
        <div className="segmented">
          {DISPLAY_OPTIONS.map((option) => (
            <button
              key={option.value}
              className={option.value === displayMode ? 'segment is-active' : 'segment'}
              type="button"
              onClick={() => onDisplayModeChange(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="toolbar-section">
        <div className="metric-picker-head">
          <span className="section-label">정책 유형</span>
          <span className="metric-count">{selectedPolicyTypes.length}개 활성</span>
        </div>
        <div className="chip-wrap">
          {policyTypeOptions.map((option) => {
            const isActive = selectedPolicyTypes.includes(option.value);

            return (
              <button
                key={option.value}
                className={isActive ? 'filter-chip is-active' : 'filter-chip'}
                type="button"
                onClick={() => onTogglePolicyType(option.value)}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="toolbar-section">
        <span className="section-label">지표 분야</span>
        <div className="chip-wrap">
          {categories.map((category) => {
            const isActive = selectedCategories.includes(category.category_id);
            return (
              <button
                key={category.category_id}
                className={isActive ? 'filter-chip is-active' : 'filter-chip'}
                type="button"
                onClick={() => onToggleCategory(category.category_id)}
              >
                {category.category_name_ko}
              </button>
            );
          })}
        </div>
      </div>

      <div className="toolbar-section">
        <div className="metric-picker-head">
          <span className="section-label">지표 선택</span>
          <span className="metric-count">{selectedMetrics.length}개 선택됨</span>
        </div>
        <input
          className="metric-search"
          type="search"
          placeholder="지표명 또는 metric_id 검색"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
        />
        <div className="metric-list">
          {availableMetrics.map((metric) => {
            const isSelected = selectedMetrics.includes(metric.metric_id);
            return (
              <button
                key={metric.metric_id}
                className={isSelected ? 'metric-chip is-active' : 'metric-chip'}
                style={{ ['--metric-accent' as string]: metric.accent }}
                type="button"
                onClick={() => onToggleMetric(metric.metric_id)}
              >
                <span className="metric-chip-title">{metric.metric_name_ko}</span>
                <span className="metric-chip-meta">{metric.investor_focus}</span>
              </button>
            );
          })}
          {availableMetrics.length === 0 ? (
            <div className="empty-inline">조건에 맞는 지표가 없습니다.</div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
