import { useSyncExternalStore } from 'react';
import type { RangeOption } from '../types';

export type TimelineRoutePath = '/v1' | '/v2';

export interface TimelineSharedRouteState {
  range: RangeOption;
  governmentId: string;
  eventId: string | null;
}

export interface TimelineHashLocation {
  path: TimelineRoutePath;
  sharedState: TimelineSharedRouteState;
}

const VALID_RANGES = new Set<RangeOption>(['1Y', '5Y', '10Y', 'ALL']);

export const DEFAULT_SHARED_ROUTE_STATE: TimelineSharedRouteState = {
  range: 'ALL',
  governmentId: 'ALL',
  eventId: null,
};

function parsePath(rawPath: string): TimelineRoutePath {
  if (rawPath === '/v1') {
    return '/v1';
  }

  return '/v2';
}

export function parseHashLocation(hashValue: string): TimelineHashLocation {
  const rawHash = hashValue.replace(/^#/, '') || '/v2';
  const [rawPath, rawSearch = ''] = rawHash.split('?');
  const searchParams = new URLSearchParams(rawSearch);
  const rangeParam = searchParams.get('range');
  const range = VALID_RANGES.has(rangeParam as RangeOption)
    ? (rangeParam as RangeOption)
    : DEFAULT_SHARED_ROUTE_STATE.range;
  const governmentId = searchParams.get('gov')?.trim() || DEFAULT_SHARED_ROUTE_STATE.governmentId;
  const eventId = searchParams.get('event')?.trim() || null;

  return {
    path: parsePath(rawPath || '/v2'),
    sharedState: {
      range,
      governmentId,
      eventId,
    },
  };
}

let cachedHashValue = '__initial__';
let cachedLocation: TimelineHashLocation = {
  path: '/v2',
  sharedState: DEFAULT_SHARED_ROUTE_STATE,
};

function getSnapshot(): TimelineHashLocation {
  if (typeof window === 'undefined') {
    return {
      path: '/v2',
      sharedState: DEFAULT_SHARED_ROUTE_STATE,
    };
  }

  const currentHashValue = window.location.hash;

  if (currentHashValue !== cachedHashValue) {
    cachedHashValue = currentHashValue;
    cachedLocation = parseHashLocation(currentHashValue);
  }

  return cachedLocation;
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener('hashchange', onStoreChange);
  return () => window.removeEventListener('hashchange', onStoreChange);
}

export function buildHashHref(path: TimelineRoutePath, sharedState: TimelineSharedRouteState): string {
  const searchParams = new URLSearchParams();

  searchParams.set('range', sharedState.range);
  searchParams.set('gov', sharedState.governmentId);

  if (sharedState.eventId) {
    searchParams.set('event', sharedState.eventId);
  }

  return `#${path}?${searchParams.toString()}`;
}

export function navigateToHash(path: TimelineRoutePath, sharedState: TimelineSharedRouteState) {
  const nextHash = buildHashHref(path, sharedState);

  if (window.location.hash !== nextHash) {
    window.location.hash = nextHash;
  }
}

export function useHashLocation() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
