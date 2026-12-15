import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App';
import type { AppData } from './lib/data/AppDataContext';
import './index.css';

function readInitialData(): AppData | undefined {
  const el = document.getElementById('__INITIAL_DATA__');
  if (!el?.textContent) return undefined;
  try {
    return JSON.parse(el.textContent) as AppData;
  } catch {
    return undefined;
  }
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Could not find root element to mount to');
}

const initialData = readInitialData();

const tree = (
  <React.StrictMode>
    <BrowserRouter>
      <App initialData={initialData} />
    </BrowserRouter>
  </React.StrictMode>
);

const normalizePath = (value: string) =>
  value.length > 1 ? value.replace(/\/+$/, '') : value;

// Prerendered routes ship real markup in #root → hydrate it, but only when the
// markup was rendered for the current URL. Client-only routes (/admin shell,
// SPA fallback for unknown paths, plain Vite dev) mount from scratch.
const ssrPath = rootElement.dataset.ssrPath;
const canHydrate =
  Boolean(rootElement.firstElementChild) &&
  typeof ssrPath === 'string' &&
  normalizePath(ssrPath) === normalizePath(window.location.pathname);

if (canHydrate) {
  ReactDOM.hydrateRoot(rootElement, tree);
} else {
  ReactDOM.createRoot(rootElement).render(tree);
}