import { formatTimestamp } from '../lib/timeline';
import type { ErrorSummaryRow, WorkflowStatusRow } from '../types';

interface DataStatusPanelProps {
  statuses: WorkflowStatusRow[];
  errors: ErrorSummaryRow[];
  lastUpdatedAt: string | null;
  governmentsCount: number;
  eventsCount: number;
  metricsCount: number;
  refreshing: boolean;
  onRefresh: () => void;
}

export function DataStatusPanel({
  statuses,
  errors,
  lastUpdatedAt,
  governmentsCount,
  eventsCount,
  metricsCount,
  refreshing,
  onRefresh,
}: DataStatusPanelProps) {
  return (
    <aside className="panel card status-card">
      <div className="card-head">
        <div>
          <p className="eyebrow">Coverage</p>
          <h2>데이터 범위</h2>
        </div>
        <span className="mode-pill">Seeded Local · Batch Ready</span>
      </div>

      <div className="status-meta-grid">
        <div className="status-meta">
          <span>정부 구간</span>
          <strong>{governmentsCount}개</strong>
        </div>
        <div className="status-meta">
          <span>정책 이벤트</span>
          <strong>{eventsCount}건</strong>
        </div>
        <div className="status-meta">
          <span>핵심 지표</span>
          <strong>{metricsCount}개</strong>
        </div>
        <div className="status-meta">
          <span>마지막 갱신</span>
          <strong>{lastUpdatedAt ? formatTimestamp(lastUpdatedAt) : '대기 중'}</strong>
        </div>
      </div>

      <button className="primary-button" type="button" disabled={refreshing} onClick={onRefresh}>
        {refreshing ? '새로고침 중...' : '목업 데이터 새로고침'}
      </button>

      <div className="status-list">
        {statuses.map((status) => (
          <div key={status.workflow_name} className="status-row">
            <div>
              <strong>{status.workflow_name}</strong>
              <p>{status.detail}</p>
            </div>
            <div className="status-row-right">
              <span className={`status-badge status-${status.status.toLowerCase()}`}>
                {status.status}
              </span>
              <span>
                {status.success_rows} 반영 / {status.error_rows} 보류
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="status-warning-list">
        {errors.map((error) => (
          <div key={error.load_batch_id} className="warning-row">
            <strong>{error.label}</strong>
            <span>
              {error.error_count}건 · {formatTimestamp(error.latest_error_at)}
            </span>
          </div>
        ))}
        {errors.length === 0 ? (
          <div className="warning-row is-clean">
            <strong>보류 이슈 없음</strong>
            <span>현재 화면 범위 기준으로 추가 누락 없음</span>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
