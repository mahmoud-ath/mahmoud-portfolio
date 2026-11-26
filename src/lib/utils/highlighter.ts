/**
 * Lazily-loaded syntax highlighter.
 *
 * highlight.js' `lib/common` bundle ships ~40 grammars (~600 kB). We only need
 * the languages this site actually writes about, and only once a code block is
 * on screen, so the core stays out of the initial page load.
 */

import type { HLJSApi, LanguageFn } from 'highlight.js';

type Grammar = LanguageFn;
type GrammarModule = { default: Grammar };

const GRAMMARS: Record<string, () => Promise<GrammarModule>> = {
  bash: () => import('highlight.js/lib/languages/bash'),
  c: () => import('highlight.js/lib/languages/c'),
  cpp: () => import('highlight.js/lib/languages/cpp'),
  csharp: () => import('highlight.js/lib/languages/csharp'),
  css: () => import('highlight.js/lib/languages/css'),
  diff: () => import('highlight.js/lib/languages/diff'),
  dockerfile: () => import('highlight.js/lib/languages/dockerfile'),
  go: () => import('highlight.js/lib/languages/go'),
  graphql: () => import('highlight.js/lib/languages/graphql'),
  ini: () => import('highlight.js/lib/languages/ini'),
  java: () => import('highlight.js/lib/languages/java'),
  javascript: () => import('highlight.js/lib/languages/javascript'),
  json: () => import('highlight.js/lib/languages/json'),
  julia: () => import('highlight.js/lib/languages/julia'),
  kotlin: () => import('highlight.js/lib/languages/kotlin'),
  less: () => import('highlight.js/lib/languages/less'),
  makefile: () => import('highlight.js/lib/languages/makefile'),
  markdown: () => import('highlight.js/lib/languages/markdown'),
  matlab: () => import('highlight.js/lib/languages/matlab'),
  php: () => import('highlight.js/lib/languages/php'),
  plaintext: () => import('highlight.js/lib/languages/plaintext'),
  powershell: () => import('highlight.js/lib/languages/powershell'),
  python: () => import('highlight.js/lib/languages/python'),
  r: () => import('highlight.js/lib/languages/r'),
  ruby: () => import('highlight.js/lib/languages/ruby'),
  rust: () => import('highlight.js/lib/languages/rust'),
  scss: () => import('highlight.js/lib/languages/scss'),
  sql: () => import('highlight.js/lib/languages/sql'),
  swift: () => import('highlight.js/lib/languages/swift'),
  toml: () => import('highlight.js/lib/languages/ini'),
  typescript: () => import('highlight.js/lib/languages/typescript'),
  xml: () => import('highlight.js/lib/languages/xml'),
  yaml: () => import('highlight.js/lib/languages/yaml'),
};

/** Language ids this build can highlight. */
export const SUPPORTED_LANGUAGES = new Set(Object.keys(GRAMMARS));

let highlighterPromise: Promise<HLJSApi> | null = null;

/** Load highlight.js core plus the registered grammars (once per session). */
export function loadHighlighter(): Promise<HLJSApi> {
  if (!highlighterPromise) {
    highlighterPromise = (async () => {
      const [core, grammars] = await Promise.all([
        import('highlight.js/lib/core'),
        Promise.all(
          Object.entries(GRAMMARS).map(async ([name, load]) => {
            const module = await load();
            return [name, module.default] as const;
          })
        ),
      ]);

      const hljs = core.default as unknown as HLJSApi;

      for (const [name, grammar] of grammars) {
        hljs.registerLanguage(name, grammar);
      }

      return hljs;
    })();
  }

  return highlighterPromise;
}
