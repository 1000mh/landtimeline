import type { TimelineSharedRouteState } from '../app/hashRouting';
import type { useTimelineDerived } from '../features/timeline/shared/useTimelineDerived';
import type { TimelineDataset } from '../types';

export type TimelineDerivedData = ReturnType<typeof useTimelineDerived>;

export interface TimelinePageProps {
  dataset: TimelineDataset | null;
  derived: TimelineDerivedData;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  sharedState: TimelineSharedRouteState;
  onRefresh: () => Promise<void>;
  onSharedStateChange: (patch: Partial<TimelineSharedRouteState>) => void;
}
