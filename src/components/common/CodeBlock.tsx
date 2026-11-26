/**
 * VS Code–style code block.
 *
 * Rendered for every fenced code block in the markdown we output (blog
 * articles, project descriptions). The chrome mimics an editor window:
 *   ┌ ● ● ●  PYTHON ───────────────────────  Copy ┐
 *   │ 1  import hashlib                          │
 *   │ 2  print(hashlib.sha256(b"hi").hexdigest())│
 *   └────────────────────────────────────────────┘
 *
 * Highlighting is done with highlight.js (common language bundle). The HTML it
 * returns is already escaped by the library, so it is safe to inject.
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { Components } from 'react-markdown';
import { loadHighlighter, SUPPORTED_LANGUAGES } from '../../lib/utils/highlighter';

/** Fence hints people actually type → highlight.js language ids. */
const LANGUAGE_ALIASES: Record<string, string> = {
  js: 'javascript',
  jsx: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  node: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  py: 'python',
  py3: 'python',
  sh: 'bash',
  shell: 'bash',
  zsh: 'bash',
  console: 'bash',
  terminal: 'bash',
  yml: 'yaml',
  md: 'markdown',
  html: 'xml',
  htm: 'xml',
  svg: 'xml',
  xml: 'xml',
  vue: 'xml',
  'c++': 'cpp',
  cc: 'cpp',
  hpp: 'cpp',
  h: 'c',
  cs: 'csharp',
  'c#': 'csharp',
  rs: 'rust',
  kt: 'kotlin',
  kts: 'kotlin',
  jl: 'julia',
  rb: 'ruby',
  ps1: 'powershell',
  docker: 'dockerfile',
  ipynb: 'json',
  jsonc: 'json',
  txt: 'plaintext',
  text: 'plaintext',
  '' : 'plaintext',
};

/** Nicer labels for the editor title bar. */
const LANGUAGE_LABELS: Record<string, string> = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  python: 'Python',
  bash: 'Bash',
  json: 'JSON',
  yaml: 'YAML',
  xml: 'HTML / XML',
  css: 'CSS',
  scss: 'SCSS',
  less: 'LESS',
  sql: 'SQL',
  markdown: 'Markdown',
  plaintext: 'Plain text',
  c: 'C',
  cpp: 'C++',
  csharp: 'C#',
  java: 'Java',
  kotlin: 'Kotlin',
  rust: 'Rust',
  go: 'Go',
  php: 'PHP',
  ruby: 'Ruby',
  swift: 'Swift',
  r: 'R',
  matlab: 'MATLAB',
  julia: 'Julia',
  diff: 'Diff',
  ini: 'INI',
  toml: 'TOML',
  dockerfile: 'Dockerfile',
  powershell: 'PowerShell',
  makefile: 'Makefile',
  graphql: 'GraphQL',
};

function escapeHtml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Map a fence hint to one of the languages we can highlight ('' when unknown). */
function resolveLanguage(hint?: string): string {
  const raw = (hint || '').trim().toLowerCase();
  const language = LANGUAGE_ALIASES[raw] ?? raw;
  return SUPPORTED_LANGUAGES.has(language) ? language : '';
}

function languageLabel(hint?: string): string {
  const raw = (hint || '').trim().toLowerCase();
  if (!raw) return LANGUAGE_LABELS.plaintext;

  const language = LANGUAGE_ALIASES[raw] ?? raw;
  return LANGUAGE_LABELS[language] ?? raw;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* clipboard API blocked (insecure context / permissions) — use fallback */
  }

  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export interface CodeBlockProps {
  code: string;
  /** Fence info string, e.g. "python" in ```python. */
  language?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ code, language }) => {
  const [copied, setCopied] = useState(false);

  // Drop the trailing newline react-markdown adds after the fence.
  const source = useMemo(() => code.replace(/\n+$/, ''), [code]);
  const label = useMemo(() => languageLabel(language), [language]);

  // Plain, escaped copy first (renders instantly), then the highlighted HTML.
  const [html, setHtml] = useState(() => escapeHtml(source));

  useEffect(() => {
    const target = resolveLanguage(language);

    if (!target) {
      setHtml(escapeHtml(source));
      return;
    }

    let cancelled = false;

    loadHighlighter()
      .then((hljs) => {
        if (cancelled) return;

        try {
          const { value } = hljs.highlight(source, { language: target, ignoreIllegals: true });
          setHtml(value);
        } catch {
          setHtml(escapeHtml(source));
        }
      })
      .catch(() => {
        /* highlighting is a progressive enhancement — plain text stays */
      });

    return () => {
      cancelled = true;
    };
  }, [source, language]);

  const lineNumbers = useMemo(() => {
    const total = source ? source.split('\n').length : 1;
    return Array.from({ length: total }, (_, index) => index + 1).join('\n');
  }, [source]);

  const handleCopy = useCallback(async () => {
    const ok = await copyText(source);
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }, [source]);

  return (
    <figure className="code-window" role="group" aria-label={`${label} code sample`}>
      <div className="code-window__bar">
        <span className="code-window__dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <span className="code-window__lang">{label}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="code-window__copy"
          data-copied={copied ? 'true' : 'false'}
          aria-label={copied ? 'Code copied' : 'Copy code'}
        >
          {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <div className="code-window__body">
        <pre className="code-window__gutter" aria-hidden="true">
          {lineNumbers}
        </pre>
        <pre className="code-window__code">
          <code dangerouslySetInnerHTML={{ __html: html }} />
        </pre>
      </div>
    </figure>
  );
};

/* ── react-markdown bindings ─────────────────────────────── */

type MarkdownCodeProps = React.ComponentProps<'code'> & { node?: unknown };

function MarkdownCode({ className, children, node: _node, ...props }: MarkdownCodeProps) {
  const text = String(children ?? '');
  const match = /language-([\w+#.-]+)/.exec(className ?? '');
  const isBlock = Boolean(match) || text.includes('\n');

  if (!isBlock) {
    return (
      <code className={className} {...props}>
        {children}
      </code>
    );
  }

  return <CodeBlock code={text} language={match?.[1]} />;
}

function MarkdownPre({ children }: { children?: React.ReactNode }) {
  // The fenced block is fully rendered by MarkdownCode; drop the default <pre>.
  return <>{children}</>;
}

/** Pass to `<ReactMarkdown components={...}>` to get VS Code code blocks. */
export const markdownComponents: Components = {
  pre: MarkdownPre as Components['pre'],
  code: MarkdownCode as Components['code'],
};

export default CodeBlock;
