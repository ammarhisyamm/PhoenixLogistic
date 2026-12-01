import { useEffect, useLayoutEffect } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/geist';
import { phoenixPaths } from './routes.mjs';
import './style.css';
import './motion.css';
import './polish.css';
import './experience.css';
import './mobile.css';
import './feedback.css';
import { FigmaPages, figmaRoute } from './figma-pages';

export function designPageForPath(path) {
  const route = figmaRoute(path);
  if (route) return route.page;
  return Object.keys(phoenixPaths).find(key => phoenixPaths[key] === path);
}

export function App({ page, path }) {
  useLayoutEffect(() => {
    if (!location.hash || performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return;
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    let scrolled;
    function updateGlass() {
      const next = scrollY > 32;
      if (next === scrolled) return;
      scrolled = next;
      html.toggleAttribute('data-pf-scrolled', next);
    }
    updateGlass();
    addEventListener('scroll', updateGlass, { passive: true });
    return () => {
      removeEventListener('scroll', updateGlass);
      html.removeAttribute('data-pf-scrolled');
    };
  }, []);

  return <FigmaPages route={figmaRoute(path) || figmaRoute(phoenixPaths[page] || '/404')} />;
}

if (typeof document !== 'undefined') {
  const url = new URL(location.href);
  const path = url.pathname.replace(/\/$/, '') || '/';
  const legacyPage = path === '/' && url.searchParams.get('page');
  const page = Object.hasOwn(phoenixPaths, legacyPage)
    ? legacyPage
    : designPageForPath(path) || 'not-found';

  if (url.searchParams.has('page') || url.searchParams.has('compare')) {
    url.pathname = legacyPage ? phoenixPaths[page] : path;
    for (const key of ['page', 'compare', 'v']) url.searchParams.delete(key);
    history.replaceState(null, '', url);
  }
  const container = document.getElementById('root');
  const prerenderedPath = container.dataset.phoenixRoute;
  const renderPath = prerenderedPath === '/404' ? prerenderedPath : legacyPage ? phoenixPaths[page] : path;
  const app = <App page={page} path={renderPath} />;
  let root;
  if (prerenderedPath === renderPath) {
    root = hydrateRoot(container, app);
  } else {
    root = createRoot(container);
    root.render(app);
  }
  if (import.meta.hot) import.meta.hot.dispose(() => root.unmount());
}
