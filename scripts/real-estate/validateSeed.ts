import { createMockTimelineDataset } from '../../src/data/realEstateSeed/datasetFactory.ts';

const dataset = createMockTimelineDataset();

console.log(
  JSON.stringify(
    {
      status: 'SUCCESS',
      metrics: dataset.metrics.length,
      governments: dataset.governments.length,
      events: dataset.events.length,
      series: dataset.series.length,
    },
    null,
    2,
  ),
);
