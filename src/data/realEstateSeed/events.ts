import type { PolicyEvent } from '../../types';
import { FOUNDATION_EVENTS } from './events-foundation';
import { FUTURE_EVENTS } from './events-future';
import { MODERN_EVENTS } from './events-modern';

export const EVENTS: PolicyEvent[] = [...FOUNDATION_EVENTS, ...MODERN_EVENTS, ...FUTURE_EVENTS];
