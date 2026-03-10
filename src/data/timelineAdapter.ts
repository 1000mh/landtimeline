import { createMockTimelineDataset } from './mockTimeline';
import type { TimelineDataset } from '../types';

export async function loadTimelineDataset(): Promise<TimelineDataset> {
  await new Promise((resolve) => window.setTimeout(resolve, 240));
  return createMockTimelineDataset();
}
