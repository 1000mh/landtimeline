import { createMockTimelineDataset } from './realEstateSeed/datasetFactory';
import type { TimelineDataset } from '../types';

const PUBLISHED_DATASET_PATH = '/data/timeline-dataset.json';

export async function loadTimelineDataset(): Promise<TimelineDataset> {
  await new Promise((resolve) => window.setTimeout(resolve, 240));

  try {
    const response = await fetch(`${PUBLISHED_DATASET_PATH}?ts=${Date.now()}`, {
      cache: 'no-store',
    });

    if (response.ok) {
      return (await response.json()) as TimelineDataset;
    }
  } catch {
    // Fall back to the in-repo seed dataset during local development or before publish.
  }

  return createMockTimelineDataset();
}
