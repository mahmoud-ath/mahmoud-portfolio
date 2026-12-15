import type { BlogPost } from "../data/blogs";

export function getBlogBySlug(slug: string, posts: BlogPost[]): BlogPost | undefined {
  return posts.find((post) => post.slug === slug);
}

export function getReadingTime(text: string): string {
  const wordsPerMinute = 200;
  const words = text.split(/\s+/).length;
  const minutes = Math.ceil(words / wordsPerMinute);
  return `${minutes} min read`;
}
