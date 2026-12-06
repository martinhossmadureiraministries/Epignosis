import React, { useEffect, useState } from 'react';

export type AppPage = 'inicio' | 'dashboard' | 'curso' | 'jogos' | 'laboratorio';
export type LabRouteMode = 'interlinear' | 'blind' | 'sm2';
export type GameRouteId = 'word_search' | 'word_order' | 'memory' | 'blitz' | 'roots';

export interface ParsedRoute {
  pathname: string;
  page: AppPage;
  moduleId?: string;
  gameId?: GameRouteId;
  labMode: LabRouteMode;
}

const VALID_GAMES = new Set<string>(['word_search', 'word_order', 'memory', 'blitz', 'roots']);

export function parseAppLocation(loc: { pathname: string; search: string }): ParsedRoute {
  const cleanPath = loc.pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(loc.search);

  // Backward compatibility with ?tab=
  const tabParam = params.get('tab');
  if (cleanPath === '/' && tabParam) {
    if (tabParam === 'dashboard') return { pathname: '/dashboard', page: 'dashboard', labMode: 'interlinear' };
    if (tabParam === 'curso') return { pathname: '/curso', page: 'curso', labMode: 'interlinear' };
    if (tabParam === 'jogos') return { pathname: '/jogos', page: 'jogos', labMode: 'interlinear' };
    if (tabParam === 'laboratorio') {
      return { pathname: '/laboratorio/interlinear', page: 'laboratorio', labMode: 'interlinear' };
    }
  }

  if (cleanPath === '/dashboard') {
    return { pathname: '/dashboard', page: 'dashboard', labMode: 'interlinear' };
  }

  if (cleanPath === '/curso' || cleanPath.startsWith('/curso/')) {
    const seg = cleanPath.slice('/curso'.length).replace(/^\/+/, '');
    return {
      pathname: cleanPath,
      page: 'curso',
      ...(seg ? { moduleId: seg } : {}),
      labMode: 'interlinear',
    };
  }

  if (cleanPath === '/jogos' || cleanPath.startsWith('/jogos/')) {
    const seg = cleanPath.slice('/jogos'.length).replace(/^\/+/, '');
    return {
      pathname: cleanPath,
      page: 'jogos',
      ...(VALID_GAMES.has(seg) ? { gameId: seg as GameRouteId } : {}),
      labMode: 'interlinear',
    };
  }

  if (cleanPath === '/laboratorio' || cleanPath.startsWith('/laboratorio/')) {
    const seg = cleanPath.slice('/laboratorio'.length).replace(/^\/+/, '');
    if (seg === 'traducao-cegas') {
      return { pathname: cleanPath, page: 'laboratorio', labMode: 'blind' };
    }
    if (seg === 'vocabulario-sm2') {
      return { pathname: cleanPath, page: 'laboratorio', labMode: 'sm2' };
    }
    return { pathname: cleanPath, page: 'laboratorio', labMode: 'interlinear' };
  }

  return { pathname: '/', page: 'inicio', labMode: 'interlinear' };
}

const NAV_EVENT = 'koine:navigate';

export function navigateTo(href: string): void {
  if (typeof window === 'undefined') return;
  const targetUrl = new URL(href, window.location.origin);
  const current = window.location.pathname + window.location.search;
  const next = targetUrl.pathname + targetUrl.search;
  if (current !== next) {
    window.history.pushState({}, '', next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  window.dispatchEvent(new Event(NAV_EVENT));
}

export function useAppRoute(): ParsedRoute {
  const [route, setRoute] = useState<ParsedRoute>(() => {
    if (typeof window === 'undefined') {
      return { pathname: '/', page: 'inicio', labMode: 'interlinear' };
    }
    return parseAppLocation(window.location);
  });

  useEffect(() => {
    const sync = () => {
      setRoute(parseAppLocation(window.location));
    };
    window.addEventListener('popstate', sync);
    window.addEventListener(NAV_EVENT, sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener(NAV_EVENT, sync);
    };
  }, []);

  return route;
}

interface InternalLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: React.ReactNode;
}

export const InternalLink: React.FC<InternalLinkProps> = ({
  href,
  onClick,
  children,
  ...rest
}) => {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }
    e.preventDefault();
    navigateTo(href);
  };

  return React.createElement('a', { href, onClick: handleClick, ...rest }, children);
};
