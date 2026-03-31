import { useEffect } from 'react';
import { TimelineLayout } from './app/TimelineLayout';
import {
  DEFAULT_SHARED_ROUTE_STATE,
  navigateToHash,
  useHashLocation,
  type TimelineRoutePath,
  type TimelineSharedRouteState,
} from './app/hashRouting';
import { useTimelineDataset } from './features/timeline/data/useTimelineDataset';
import { useTimelineDerived } from './features/timeline/shared/useTimelineDerived';
import { TimelineV1Page } from './pages/TimelineV1Page';
import { TimelineV2Page } from './pages/TimelineV2Page';

function mergeSharedState(
  currentState: TimelineSharedRouteState,
  patch: Partial<TimelineSharedRouteState>,
): TimelineSharedRouteState {
  return {
    ...currentState,
    ...patch,
  };
}

function renderPage(path: TimelineRoutePath, pageProps: Parameters<typeof TimelineV1Page>[0]) {
  if (path === '/v1') {
    return <TimelineV1Page {...pageProps} />;
  }

  return <TimelineV2Page {...pageProps} />;
}

function App() {
  const { dataset, loading, refreshing, error, refreshDataset } = useTimelineDataset();
  const derived = useTimelineDerived(dataset);
  const { path, sharedState } = useHashLocation();

  useEffect(() => {
    if (window.location.hash.length > 0) {
      return;
    }

    navigateToHash('/v2', DEFAULT_SHARED_ROUTE_STATE);
  }, []);

  function handleSharedStateChange(patch: Partial<TimelineSharedRouteState>) {
    navigateToHash(path, mergeSharedState(sharedState, patch));
  }

  return (
    <TimelineLayout currentPath={path} sharedState={sharedState}>
      {renderPage(path, {
        dataset,
        derived,
        loading,
        refreshing,
        error,
        sharedState,
        onRefresh: refreshDataset,
        onSharedStateChange: handleSharedStateChange,
      })}
    </TimelineLayout>
  );
}

export default App;
