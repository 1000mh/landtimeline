import type { ReactNode } from 'react';
import { buildHashHref, type TimelineRoutePath, type TimelineSharedRouteState } from './hashRouting';

interface TimelineLayoutProps {
  currentPath: TimelineRoutePath;
  sharedState: TimelineSharedRouteState;
  children: ReactNode;
}

export function TimelineLayout({ currentPath, sharedState, children }: TimelineLayoutProps) {
  return (
    <div className="timeline-root-shell">
      <header className="timeline-version-bar">
        <strong className="timeline-version-title">부동산타임라인</strong>
        <nav className="timeline-version-nav" aria-label="타임라인 버전 이동">
          <a
            className={currentPath === '/v1' ? 'timeline-version-link is-active' : 'timeline-version-link'}
            href={buildHashHref('/v1', sharedState)}
          >
            v1 분석형
          </a>
          <a
            className={currentPath === '/v2' ? 'timeline-version-link is-active' : 'timeline-version-link'}
            href={buildHashHref('/v2', sharedState)}
          >
            v2 심플형
          </a>
        </nav>
      </header>
      {children}
    </div>
  );
}
