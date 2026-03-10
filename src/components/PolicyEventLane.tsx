import { buildEventLaneLayout, formatMonthLabel } from '../lib/timeline';
import type { GovernmentTerm, PolicyEvent } from '../types';

interface PolicyEventLaneProps {
  monthKeys: string[];
  events: PolicyEvent[];
  governments: GovernmentTerm[];
  selectedEventId: string | null;
  onSelectEvent: (eventId: string) => void;
}

export function PolicyEventLane({
  monthKeys,
  events,
  governments,
  selectedEventId,
  onSelectEvent,
}: PolicyEventLaneProps) {
  const { placements, rowCount } = buildEventLaneLayout(events, monthKeys);
  const governmentById = Object.fromEntries(
    governments.map((government) => [government.government_id, government]),
  );
  const placementById = Object.fromEntries(placements.map((placement) => [placement.event_id, placement]));

  return (
    <div className="policy-track" style={{ ['--policy-rows' as string]: String(rowCount) }}>
      <div className="policy-meta">
        <span>정책 이벤트</span>
        <strong>{events.length}건 노출</strong>
        <p>정책명보다 반응 속도를 보기 좋게 발표 시점 중심으로 배치했습니다.</p>
      </div>

      {events.map((event) => {
        const placement = placementById[event.event_id];

        if (!placement) {
          return null;
        }

        const government = governmentById[event.government_id];
        const isSelected = selectedEventId === event.event_id;

        return (
          <button
            key={event.event_id}
            className={isSelected ? 'policy-chip is-selected' : 'policy-chip'}
            style={{
              gridColumn: `${placement.column_start} / span ${placement.column_span}`,
              gridRow: placement.row,
              ['--policy-accent' as string]: government?.accent ?? '#7d7d7d',
            }}
            type="button"
            title={`${event.event_name_ko} · ${event.policy_type_label} · ${government?.government_name_ko ?? ''}`}
            onClick={() => onSelectEvent(event.event_id)}
          >
            <span className="policy-chip-meta">
              {formatMonthLabel(event.announced_at.slice(0, 7), true)} · {event.policy_type_label}
            </span>
            <strong>{event.event_name_ko}</strong>
          </button>
        );
      })}
    </div>
  );
}
