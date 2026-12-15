/**
 * Shared helpers for the build-time prerender step and the Vite dev SSR
 * middleware. Kept dependency-free so both `vite.config.ts` and the plain
 * Node prerender script can import it.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Read and parse a JSON file, falling back to `fallback` on any error.
 * @param {string} filePath
 * @param {any} fallback
 */
export function readJsonFile(filePath, fallback) {
  try {
    return JSON.parse(readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

/**
 * Load the portfolio content that the app needs for SSR.
 * Mirrors the shape of `AppData` in `src/lib/data/AppDataContext.tsx`.
 * @param {string} rootDir
 */
export function loadAppData(rootDir) {
  const dataDir = path.join(rootDir, 'public', 'data');
  const projects = readJsonFile(path.join(dataDir, 'projects.json'), []);
  const blogs = readJsonFile(path.join(dataDir, 'blogs.json'), []);
  const skills = readJsonFile(path.join(dataDir, 'skills.json'), []);
  const rawJourney = readJsonFile(path.join(dataDir, 'journey.json'), {});

  return {
    projects: Array.isArray(projects) ? projects : [],
    blogs: Array.isArray(blogs) ? blogs : [],
    skills: Array.isArray(skills) ? skills : [],
    journey: {
      experience: Array.isArray(rawJourney && rawJourney.experience) ? rawJourney.experience : [],
      education: Array.isArray(rawJourney && rawJourney.education) ? rawJourney.education : [],
      certifications: Array.isArray(rawJourney && rawJourney.certifications)
        ? rawJourney.certifications
        : [],
    },
  };
}

/**
 * Serialize a value for safe embedding inside a `<script type="application/json">`.
 * @param {unknown} value
 */
export function serializeForScript(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/**
 * The inline payload that rehydrates the client data store.
 * @param {unknown} data
 */
export function renderInitialDataScript(data) {
  return `<script id="__INITIAL_DATA__" type="application/json">${serializeForScript(data)}</script>`;
}

/**
 * Replace the content between two markers (inclusive of the markers).
 * @param {string} source
 * @param {string} startMarker
 * @param {string} endMarker
 * @param {string} replacement
 */
export function replaceBetween(source, startMarker, endMarker, replacement) {
  const start = source.indexOf(startMarker);
  if (start === -1) return source;
  const end = source.indexOf(endMarker, start);
  if (end === -1) return source;
  return source.slice(0, start) + replacement + source.slice(end + endMarker.length);
}

/**
 * Inject server-rendered markup, head tags and the dehydration payload into
 * the built index.html shell.
 * @param {string} template
 * @param {{ html?: string; head?: string; dataScript?: string; route?: string }} parts
 */
export function injectAppShell(template, { html = '', head = '', dataScript = '', route = '' } = {}) {
  let output = template;
  if (head) {
    output = replaceBetween(output, '<!--seo-start-->', '<!--seo-end-->', head);
  }
  const safeRoute = route.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  output = output.replace('<!--app-route-->', safeRoute);
  output = output.replace('<!--app-html-->', html);
  output = output.replace('<!--app-data-->', dataScript);
  return output;
}
