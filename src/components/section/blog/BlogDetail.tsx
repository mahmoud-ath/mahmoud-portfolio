import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Clock, Tag, Heart, Share2, BookOpen, FileText, Download } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { markdownComponents } from "../../common/CodeBlock";
import { getBlogBySlug } from "../../../lib/utils/blogUtils";
import { useAppData } from "../../../lib/data/AppDataContext";
import { useNavigate } from "react-router";

interface BlogDetailProps {
  slug: string;
  onBack: () => void;
}

const TABLE_ROW = /^\|/;
const LIST_ITEM = /^([-*+]|\d+\.)\s/;
const QUOTE = /^>\s?/;
const FENCE = /^(```|~~~)/;

/**
 * Posts are stored as an array of lines where each entry is a block (one
 * paragraph). Turn that back into markdown:
 *  - lines inside a ``` fence are kept verbatim (blank lines included), so
 *    indented code and hand-drawn diagrams survive;
 *  - table rows, list items and block quotes stay on consecutive lines;
 *  - everything else becomes its own paragraph.
 */
function joinContent(content: string[]): string {
  const lines = (content ?? []).filter((line): line is string => typeof line === "string");

  let markdown = "";
  let inFence = false;

  for (const rawLine of lines) {
    const line = rawLine.replace(/\s+$/, "");
    const trimmed = line.trim();
    const isFence = FENCE.test(trimmed);

    if (inFence) {
      markdown += "\n" + line;
      if (isFence) inFence = false;
      continue;
    }

    if (isFence) {
      markdown += (markdown ? "\n\n" : "") + line;
      inFence = true;
      continue;
    }

    if (!trimmed) continue;

    const previous = markdown.slice(markdown.lastIndexOf("\n") + 1);
    const joinsPrevious =
      (TABLE_ROW.test(trimmed) && TABLE_ROW.test(previous)) ||
      (LIST_ITEM.test(trimmed) && LIST_ITEM.test(previous)) ||
      (QUOTE.test(trimmed) && QUOTE.test(previous));

    markdown += (markdown ? (joinsPrevious ? "\n" : "\n\n") : "") + line;
  }

  // An unterminated fence still has to render as a code block.
  if (inFence) markdown += "\n```";

  return markdown;
}

function formatFileSize(bytes?: number) {
  if (!bytes || bytes <= 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(value >= 10 || unit === 0 ? 0 : 1)} ${units[unit]}`;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function BlogDetail({ slug, onBack }: BlogDetailProps) {
  const navigate = useNavigate();
  const { data } = useAppData();
  const blogs = data.blogs;
  const [liked, setLiked] = useState(false);
  const post = getBlogBySlug(slug, blogs);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);

  // Loading state
  if (!post) {
    return (
      <div className="bg-white dark:bg-slate-950 min-h-screen flex items-center justify-center p-4 transition-colors duration-500">
        <div className="text-center px-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-themeRed mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">Loading Post...</h2>
          <p className="text-gray-600 dark:text-gray-400">Please wait while we fetch the article.</p>
        </div>
      </div>
    );
  }

  const relatedPosts = blogs.filter((p) => p.slug !== slug).slice(0, 3);

  return (
    <div className="bg-white dark:bg-slate-950 min-h-screen pb-8 sm:pb-12 transition-colors duration-500">
      {/* Hero image */}
      <div className="relative h-48 md:h-64 lg:h-72 overflow-hidden">
        <img
          src={post.image}
          alt={post.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 -mt-12 relative z-10">
        {/* Back button */}
        <motion.button
          onClick={onBack}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2 hover:border-themeRed hover:text-themeRed dark:hover:text-themeRed transition-all duration-300 mb-6 shadow-sm"
        >
          <ArrowLeft size={15} />
          Back to blog
        </motion.button>

        {/* Article card */}
        <motion.article
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 md:p-10"
        >
          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mb-4">
            <span className="flex items-center gap-1.5">
              <Clock size={14} />
              {formatDate(post.date)}
            </span>
            <span>·</span>
            <span>{post.readTime}</span>
          </div>

          {/* Title */}
          <h1 className="text-2xl md:text-4xl font-bold text-gray-900 dark:text-white leading-tight mb-6">
            {post.title}
          </h1>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-8">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded-xl font-medium"
              >
                <Tag size={10} />
                {tag}
              </span>
            ))}
          </div>

          {/* Content */}
          <div className="text-gray-700 dark:text-gray-300 leading-relaxed prose dark:prose-invert max-w-none">
            <ReactMarkdown
              remarkPlugins={[remarkGfm, remarkMath]}
              rehypePlugins={[rehypeKatex]}
              components={markdownComponents}
            >
              {joinContent(post.content)}
            </ReactMarkdown>
          </div>

          {/* Attached document */}
          {post.document?.url && (
            <div className="mt-8 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-slate-800/60 p-4 sm:p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-3">
                Attached document
              </p>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700 text-themeRed">
                    <FileText size={20} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {post.document.name || "Article document"}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {post.document.size ? `${formatFileSize(post.document.size)} · ` : ""}
                      {/\.(\w+)$/.exec(post.document.url)?.[1]?.toUpperCase() || "FILE"}
                    </p>
                  </div>
                </div>
                <div className="flex flex-shrink-0 gap-2">
                  <a
                    href={post.document.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:border-themeRed hover:text-themeRed transition-colors duration-300"
                  >
                    <BookOpen size={15} />
                    View
                  </a>
                  <a
                    href={post.document.url}
                    download
                    className="inline-flex items-center gap-1.5 rounded-xl bg-themeRed px-3.5 py-2 text-sm font-semibold text-white hover:opacity-90 transition-opacity duration-300"
                  >
                    <Download size={15} />
                    Download
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Share & Like */}
          <div className="flex items-center justify-between pt-6 mt-8 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setLiked(!liked)}
              className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-themeRed transition-colors duration-300"
            >
              <Heart
                size={16}
                className={liked ? "fill-themeRed text-themeRed" : ""}
              />
              <span>{liked ? "Liked" : "Like"}</span>
            </button>
            <button
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                const btn = document.getElementById("share-btn");
                if (btn) btn.textContent = "Copied!";
                setTimeout(() => {
                  const btn2 = document.getElementById("share-btn");
                  if (btn2) btn2.textContent = "Share";
                }, 2000);
              }}
              className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-themeRed transition-colors duration-300"
            >
              <Share2 size={16} />
              <span id="share-btn">Share</span>
            </button>
          </div>
        </motion.article>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <div className="mt-12 border-t border-gray-200 dark:border-gray-700 pt-8" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-themeRed" />
              Related Articles
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {relatedPosts.map((related) => (
                <a
                  key={related.id}
                  href={`/blog/${related.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/blog/${related.slug}`);
                  }}
                  className="group bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden hover:border-themeRed dark:hover:border-themeRed transition-all duration-500"
                >
                  <div className="h-32 bg-gray-100 dark:bg-gray-800 overflow-hidden">
                    <img
                      src={related.image}
                      alt={related.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-gray-500 mb-1">{formatDate(related.date)} · {related.readTime}</p>
                    <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 group-hover:text-themeRed transition-colors duration-500 line-clamp-2">
                      {related.title}
                    </h3>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Bottom back button */}
        <div className="mt-8 pb-8">
          <button
            onClick={onBack}
            className="px-6 py-3 bg-white dark:bg-gray-800 border-2 border-themeRed text-themeRed font-semibold rounded-xl hover:bg-themeRed/5 transition-colors duration-500"
          >
            ← Back to blog
          </button>
        </div>
      </div>
    </div>
  );
}
