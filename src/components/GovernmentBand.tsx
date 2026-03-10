import { findGovernmentForMonthKey } from '../lib/timeline';
import type { GovernmentTerm } from '../types';

interface GovernmentBandProps {
  monthKeys: string[];
  governments: GovernmentTerm[];
  activeMonth: string | null;
  selectedMonth: string | null;
  focusedGovernmentId: string;
}

export function GovernmentBand({
  monthKeys,
  governments,
  activeMonth,
  selectedMonth,
  focusedGovernmentId,
}: GovernmentBandProps) {
  return (
    <div className="timeline-grid government-band">
      <div className="band-label">
        <span>정부 구간</span>
        <strong>{monthKeys.length}개월 범위</strong>
      </div>

      {monthKeys.map((monthKey, index) => {
        const government = findGovernmentForMonthKey(monthKey, governments);
        const previousGovernment =
          index > 0 ? findGovernmentForMonthKey(monthKeys[index - 1], governments) : null;
        const showLabel =
          index === 0 || previousGovernment?.government_id !== government?.government_id;
        const isFocused =
          focusedGovernmentId === 'ALL' ||
          government?.government_id === focusedGovernmentId ||
          government?.is_transition;
        const isActive = activeMonth === monthKey;
        const isSelected = selectedMonth === monthKey;

        return (
          <div
            key={monthKey}
            className={[
              'government-cell',
              isFocused ? 'is-focus' : 'is-dimmed',
              isActive ? 'is-active' : '',
              isSelected ? 'is-selected' : '',
              government?.is_transition ? 'is-transition' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={{ ['--government-accent' as string]: government?.accent ?? '#a3a3a3' }}
            title={government ? `${government.government_name_ko} · ${government.stance}` : monthKey}
          >
            {showLabel && government ? <span>{government.government_name_ko}</span> : null}
          </div>
        );
      })}
    </div>
  );
}
