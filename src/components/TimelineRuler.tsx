import { formatMonthLabel } from '../lib/timeline';

interface TimelineRulerProps {
  monthKeys: string[];
  activeMonth: string | null;
  selectedMonth: string | null;
}

export function TimelineRuler({ monthKeys, activeMonth, selectedMonth }: TimelineRulerProps) {
  return (
    <div className="timeline-ruler timeline-grid">
      <div className="ruler-label">
        <span>시장 레인</span>
        <strong>{monthKeys.length}개월</strong>
      </div>
      {monthKeys.map((monthKey, index) => {
        const isActive = activeMonth === monthKey;
        const isSelected = selectedMonth === monthKey;
        const isYearStart = monthKey.endsWith('-01');
        const shouldShowLabel = monthKeys.length <= 18 || isYearStart || index === monthKeys.length - 1;

        return (
          <div
            key={monthKey}
            className={
              isSelected
                ? 'ruler-cell is-selected'
                : isActive
                  ? 'ruler-cell is-active'
                  : 'ruler-cell'
            }
          >
            <span className={isYearStart ? 'ruler-year' : 'ruler-month'}>
              {shouldShowLabel ? formatMonthLabel(monthKey, !isYearStart) : ''}
            </span>
          </div>
        );
      })}
    </div>
  );
}
