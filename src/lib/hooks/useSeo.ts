import { useEffect } from 'react';
import type { SeoMeta } from '../seo';
import { absolutePageUrl, DEFAULT_IMAGE } from '../seo';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function upsertJsonLd(jsonLd: Record<string, unknown> | undefined) {
  const existing = document.getElementById('route-jsonld') as HTMLScriptElement | null;
  if (!jsonLd) {
    existing?.remove();
    return;
  }
  let el = existing;
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = 'route-jsonld';
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(jsonLd);
}

/**
 * Client-side SEO for the SPA's real (non-hash) routes.
 * Updates <title>, canonical URL, meta description, Open Graph / Twitter tags
 * and structured data for the current route. Idempotent — safe on navigation.
 *
 * On the server the equivalent tags are emitted by `renderHeadTags` in
 * `src/lib/seo.ts`, so both sides share the same `SeoMeta` object.
 */
export function useSeo(meta: SeoMeta | null) {
  const title = meta?.title;
  const description = meta?.description;
  const path = meta?.path;
  const image = meta?.image;
  const type = meta?.type;
  const publishedTime = meta?.publishedTime;
  const robots = meta?.robots;
  const jsonLdKey = meta?.jsonLd ? JSON.stringify(meta.jsonLd) : '';

  useEffect(() => {
    if (!meta || !title || !description || !path) return;

    const url = absolutePageUrl(path);
    const imageUrl = image || DEFAULT_IMAGE;

    document.title = title;
    upsertCanonical(url);
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:type', type ?? 'website');
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', url);
    upsertMeta('property', 'og:image', imageUrl);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', imageUrl);

    if (publishedTime) {
      upsertMeta('property', 'article:published_time', publishedTime);
    }
    if (robots) {
      upsertMeta('name', 'robots', robots);
    }

    upsertJsonLd(meta.jsonLd);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, description, path, image, type, publishedTime, robots, jsonLdKey]);
}
