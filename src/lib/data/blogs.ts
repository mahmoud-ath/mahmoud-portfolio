/** Optional attachment shipped with a post (PDF, deck, dataset…). */
export interface BlogDocument {
  /** Same-origin path (e.g. /blog/documents/my-post.pdf) or absolute URL. */
  url: string;
  /** Display name shown on the article page. */
  name?: string;
  /** Byte size, when known. */
  size?: number;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  tags: string[];
  image: string;
  content: string[];
  featured?: boolean;
  /** Downloadable document attached to the article. */
  document?: BlogDocument | null;
}

export const BLOG_POSTS: BlogPost[] = await (async () => {
  // Server-side rendering has no document origin for a relative fetch; the
  // SSR data loader reads `public/data/blogs.json` directly instead.
  if (typeof window === 'undefined') return [];
  try {
    const res = await fetch('/data/blogs.json');
    return res.ok ? await res.json() : [];
  } catch {
    return [];
  }
})();
