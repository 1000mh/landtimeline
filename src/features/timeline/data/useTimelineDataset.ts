import { useEffect, useState } from 'react';
import { loadTimelineDataset } from '../../../data/timelineAdapter';
import type { TimelineDataset } from '../../../types';

export function useTimelineDataset() {
  const [dataset, setDataset] = useState<TimelineDataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function hydrate() {
      try {
        const nextDataset = await loadTimelineDataset();

        if (!isMounted) {
          return;
        }

        setDataset(nextDataset);
        setError(null);
      } catch (caughtError) {
        if (!isMounted) {
          return;
        }

        setError('부동산 타임라인 목업 데이터를 불러오지 못했습니다.');
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void hydrate();

    return () => {
      isMounted = false;
    };
  }, []);

  async function refreshDataset() {
    try {
      setRefreshing(true);
      const nextDataset = await loadTimelineDataset();
      setDataset(nextDataset);
      setError(null);
    } catch (caughtError) {
      setError('새로고침에 실패했습니다. 이전 데이터는 유지합니다.');
    } finally {
      setRefreshing(false);
    }
  }

  return {
    dataset,
    loading,
    refreshing,
    error,
    refreshDataset,
  };
}
