/**
 * Single source of truth for route metadata, shared by:
 *  - the server renderer (build-time prerender + dev SSR) to emit <head> tags
 *  - the client `useSeo` hook to update tags on client-side navigations
 */

import type { AppData } from './data/AppDataContext';
import { stripMarkdown } from './utils/projectUtils';

export const BASE_URL = 'https://mahmoud-elgharib.me';
export const SITE_NAME = 'Mahmoud El Gharib';
export const DEFAULT_IMAGE = `${BASE_URL}/General/mahmoud-profile.webp`;

export const DEFAULT_DESCRIPTION =
  'AI & Data Science portfolio of Mahmoud El Gharib — machine learning, data analytics, NLP/RAG, and full-stack software development with real project case studies.';

export interface SeoMeta {
  title: string;
  description: string;
  /** Route path, e.g. '/' or '/projects/my-project'. */
  path: string;
  image?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  robots?: string;
  jsonLd?: Record<string, unknown>;
}

function truncate(text: string, max = 160): string {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

function absoluteUrl(value: string): string {
  if (/^https?:\/\//i.test(value)) return value;
  return `${BASE_URL}${value.startsWith('/') ? '' : '/'}${value}`;
}

export function absolutePageUrl(pathname: string): string {
  return pathname === '/' || pathname === '' ? `${BASE_URL}/` : `${BASE_URL}${pathname}`;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const HOME_SEO: SeoMeta = {
  title: `${SITE_NAME} — AI & Data Science`,
  description: DEFAULT_DESCRIPTION,
  path: '/',
};

const PROJECTS_SEO: SeoMeta = {
  title: `Projects — ${SITE_NAME}`,
  description:
    'Explore the projects of Mahmoud El Gharib — machine learning, data science, data analytics, NLP/RAG, and full-stack web development case studies.',
  path: '/projects',
};

const BLOG_SEO: SeoMeta = {
  title: `Blog — ${SITE_NAME}`,
  description:
    'Articles and insights from Mahmoud El Gharib on AI, machine learning, data science, and software engineering.',
  path: '/blog',
};

/**
 * Resolve the <title>/description/OG metadata for a route given the loaded data.
 */
export function resolveSeo(pathname: string, data: AppData): SeoMeta {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';

  if (path === '/projects') return PROJECTS_SEO;
  if (path === '/blog') return BLOG_SEO;

  if (path.startsWith('/projects/')) {
    const rawSlug = path.slice('/projects/'.length);
    let slug = rawSlug;
    try {
      slug = decodeURIComponent(rawSlug);
    } catch {
      /* keep raw slug */
    }
    const project = data.projects.find((p) => p.slug === slug);
    if (project) {
      const description = truncate(stripMarkdown(project.description || ''));
      const image = absoluteUrl(project.image);
      const url = `${BASE_URL}/projects/${project.slug}`;
      return {
        title: `${project.title} — ${SITE_NAME}`,
        description: description || DEFAULT_DESCRIPTION,
        path: `/projects/${project.slug}`,
        image,
        type: 'article',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: project.title,
          description,
          image,
          url,
          creator: { '@type': 'Person', name: SITE_NAME, url: `${BASE_URL}/` },
          keywords: Array.isArray(project.tags) ? project.tags.join(', ') : undefined,
        },
      };
    }
    return {
      title: `Projects — ${SITE_NAME}`,
      description: PROJECTS_SEO.description,
      path: `/projects/${slug}`,
    };
  }

  if (path.startsWith('/blog/')) {
    const rawSlug = path.slice('/blog/'.length);
    let slug = rawSlug;
    try {
      slug = decodeURIComponent(rawSlug);
    } catch {
      /* keep raw slug */
    }
    const post = data.blogs.find((b) => b.slug === slug);
    if (post) {
      const description = truncate(post.excerpt || stripMarkdown((post.content || []).join(' ')));
      const image = absoluteUrl(post.image);
      const url = `${BASE_URL}/blog/${post.slug}`;
      return {
        title: `${post.title} — ${SITE_NAME}`,
        description: description || DEFAULT_DESCRIPTION,
        path: `/blog/${post.slug}`,
        image,
        type: 'article',
        publishedTime: post.date,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description,
          image,
          datePublished: post.date,
          author: { '@type': 'Person', name: SITE_NAME, url: `${BASE_URL}/` },
          mainEntityOfPage: url,
        },
      };
    }
    return {
      title: `Blog — ${SITE_NAME}`,
      description: BLOG_SEO.description,
      path: `/blog/${slug}`,
    };
  }

  return HOME_SEO;
}

/**
 * Render the full <head> SEO block for the server-rendered HTML.
 */
export function renderHeadTags(meta: SeoMeta): string {
  const url = absolutePageUrl(meta.path);
  const image = meta.image ? absoluteUrl(meta.image) : DEFAULT_IMAGE;

  const tags = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    `<meta property="og:type" content="${meta.type ?? 'website'}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(url)}" />`,
    `<meta property="og:image" content="${escapeHtml(image)}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
  ];

  if (meta.publishedTime) {
    tags.push(
      `<meta property="article:published_time" content="${escapeHtml(meta.publishedTime)}" />`
    );
  }
  if (meta.robots) {
    tags.push(`<meta name="robots" content="${escapeHtml(meta.robots)}" />`);
  }
  if (meta.jsonLd) {
    tags.push(
      `<script type="application/ld+json" id="route-jsonld">${JSON.stringify(meta.jsonLd).replace(
        /</g,
        '\\u003c'
      )}</script>`
    );
  }

  return tags.join('\n    ');
}
