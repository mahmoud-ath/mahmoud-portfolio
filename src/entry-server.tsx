/**
 * Server renderer used by the build-time prerender script and the Vite dev
 * SSR middleware. Renders <App /> for a given URL with the content snapshot
 * loaded from `public/data/*.json`, and produces the route's <head> tags.
 */

import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import App from './App';
import type { AppData } from './lib/data/AppDataContext';
import { renderHeadTags, resolveSeo } from './lib/seo';

export interface RenderResult {
  html: string;
  head: string;
}

export function render(url: string, data: AppData): RenderResult {
  const html = renderToString(
    <React.StrictMode>
      <StaticRouter location={url}>
        <App initialData={data} />
      </StaticRouter>
    </React.StrictMode>
  );

  const meta = resolveSeo(url, data);
  return { html, head: renderHeadTags(meta) };
}
