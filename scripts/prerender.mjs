#!/usr/bin/env node
/**
 * Build-time prerenderer.
 *
 * Renders every public route (home, projects, blog, project & blog detail
 * pages) to static HTML using the SSR bundle in `dist-ssr/`, injecting:
 *   - the server-rendered app markup into `#root`
 *   - route-specific <title>/description/canonical/OG/Twitter tags
 *   - the content snapshot (`__INITIAL_DATA__`) used for client hydration
 *
 * Also writes a client-only shell for `/admin` and a fresh `sitemap.xml`.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { injectAppShell, loadAppData, renderInitialDataScript } from './app-data.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const ssrDir = path.join(rootDir, 'dist-ssr');
const templatePath = path.join(distDir, 'index.html');
const ssrEntryPath = path.join(ssrDir, 'entry-server.js');
const SITE_URL = 'https://mahmoud-elgharib.me';

function fail(message) {
  console.error(`\n[prerender] ${message}\n`);
  process.exit(1);
}

if (!existsSync(templatePath)) {
  fail(`Client build not found at ${templatePath}. Run "vite build" first.`);
}
if (!existsSync(ssrEntryPath)) {
  fail(`SSR build not found at ${ssrEntryPath}. Run "vite build --ssr src/entry-server.tsx" first.`);
}

const template = readFileSync(templatePath, 'utf8');
const data = loadAppData(rootDir);

let render;
try {
  const ssrModule = await import(pathToFileURL(ssrEntryPath).href);
  render = ssrModule.render;
  if (typeof render !== 'function') {
    throw new Error('SSR entry does not export a render() function');
  }
} catch (error) {
  fail(`Could not load SSR bundle: ${error instanceof Error ? error.stack : error}`);
}

const staticRoutes = ['/', '/projects', '/blog'];
const projectRoutes = data.projects
  .filter((project) => project && typeof project.slug === 'string' && project.slug)
  .map((project) => `/projects/${project.slug}`);
const blogRoutes = data.blogs
  .filter((post) => post && typeof post.slug === 'string' && post.slug)
  .map((post) => `/blog/${post.slug}`);

const routes = [...staticRoutes, ...projectRoutes, ...blogRoutes];
const dataScript = renderInitialDataScript(data);

console.log(`[prerender] Rendering ${routes.length} routes...`);

let rendered = 0;
for (const route of routes) {
  let result;
  try {
    result = render(route, data);
  } catch (error) {
    fail(`SSR render failed for ${route}: ${error instanceof Error ? error.stack : error}`);
  }

  if (!result || typeof result.html !== 'string') {
    fail(`SSR render returned no HTML for ${route}`);
  }

  const page = injectAppShell(template, {
    html: result.html,
    head: result.head,
    dataScript,
    route,
  });
  const outFile =
    route === '/'
      ? templatePath
      : path.join(distDir, ...route.split('/').filter(Boolean), 'index.html');

  mkdirSync(path.dirname(outFile), { recursive: true });
  writeFileSync(outFile, page, 'utf8');
  rendered += 1;
  console.log(`  ✓ ${route}`);
}

// /admin stays client-rendered: ship an empty shell + the client bundle,
// and keep it out of search indexes.
const adminHead = [
  '<title>Admin — Mahmoud El Gharib</title>',
  '<meta name="description" content="Private administration panel for the portfolio." />',
  '<meta name="robots" content="noindex, nofollow" />',
  `<link rel="canonical" href="${SITE_URL}/admin" />`,
].join('\n    ');
const adminShell = injectAppShell(template, { html: '', head: adminHead, dataScript: '' });
const adminFile = path.join(distDir, 'admin', 'index.html');
mkdirSync(path.dirname(adminFile), { recursive: true });
writeFileSync(adminFile, adminShell, 'utf8');

// Regenerate sitemap.xml so it always includes every project and blog post.
const today = new Date().toISOString().slice(0, 10);
const sitemapEntries = [
  { path: '/', changefreq: 'monthly', priority: '1.0' },
  { path: '/projects', changefreq: 'monthly', priority: '0.8' },
  { path: '/blog', changefreq: 'weekly', priority: '0.8' },
  ...projectRoutes.map((route) => ({ path: route, changefreq: 'monthly', priority: '0.7' })),
  ...blogRoutes.map((route) => ({ path: route, changefreq: 'monthly', priority: '0.6' })),
];

const xmlEscape = (value) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map(
    (entry) => `  <url>
    <loc>${xmlEscape(`${SITE_URL}${entry.path}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap, 'utf8');

console.log(
  `[prerender] Done — ${rendered} routes + /admin shell, sitemap with ${sitemapEntries.length} URLs.`
);
