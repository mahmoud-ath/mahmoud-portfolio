/**
 * Blog posts tab.
 * View state (search / tag / sort) stays local; data and mutations come from
 * the dashboard shell.
 */

import React, { useMemo, useState } from 'react';
import { FileText, ImageOff, Paperclip, PencilLine, Plus, Star, Trash2 } from 'lucide-react';
import type { BlogPost } from '../../../lib/data/blogs';
import {
  AdminButton,
  AdminEmptyState,
  AdminIconButton,
  AdminPanel,
  AdminSearchField,
  AdminSectionHeader,
  AdminSelect,
} from '../components/ui';
import AdminImportButton from '../components/AdminImportButton';
import { formatDate, pluralize, toTimestamp } from '../lib/format';
import type { AdminNotify } from '../lib/notifications';

type BlogSort = 'newest' | 'oldest' | 'title';

const SORT_OPTIONS: { value: BlogSort; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'title', label: 'Title A–Z' },
];

const SORTERS: Record<BlogSort, (a: BlogPost, b: BlogPost) => number> = {
  newest: (a, b) => toTimestamp(b.date) - toTimestamp(a.date),
  oldest: (a, b) => toTimestamp(a.date) - toTimestamp(b.date),
  title: (a, b) => a.title.localeCompare(b.title),
};

export interface BlogsSectionProps {
  blogs: BlogPost[];
  loading: boolean;
  notify: AdminNotify;
  /** Reload the shared snapshot after a JSON import. */
  onImported: () => void;
  onCreate: () => void;
  onEdit: (blog: BlogPost) => void;
  onDelete: (blog: BlogPost) => void;
  onToggleFeatured: (blog: BlogPost) => void;
}

const BlogsSection: React.FC<BlogsSectionProps> = ({
  blogs,
  loading,
  notify,
  onImported,
  onCreate,
  onEdit,
  onDelete,
  onToggleFeatured,
}) => {
  const [search, setSearch] = useState('');
  const [tag, setTag] = useState('all');
  const [sort, setSort] = useState<BlogSort>('newest');

  const tags = useMemo(
    () => Array.from(new Set(blogs.flatMap((blog) => blog.tags ?? []))).sort((a, b) => a.localeCompare(b)),
    [blogs]
  );

  const visibleBlogs = useMemo(() => {
    const query = search.trim().toLowerCase();

    return blogs
      .filter((blog) => {
        const matchesTag = tag === 'all' || (blog.tags ?? []).includes(tag);
        const matchesSearch =
          query === '' ||
          blog.title.toLowerCase().includes(query) ||
          blog.excerpt.toLowerCase().includes(query) ||
          (blog.tags ?? []).some((value) => value.toLowerCase().includes(query));

        return matchesTag && matchesSearch;
      })
      .sort(SORTERS[sort]);
  }, [blogs, search, tag, sort]);

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        title="Blog library"
        description="Manage posts, cover images, tags and editorial content."
        actions={
          <>
            <span className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300">
              {visibleBlogs.length} of {pluralize(blogs.length, 'post')}
            </span>
            <AdminImportButton target="blogs" notify={notify} onImported={onImported} />
            <AdminButton variant="primary" icon={Plus} onClick={onCreate}>
              Create post
            </AdminButton>
          </>
        }
      />

      <AdminPanel className="p-4">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-4">
          <AdminSearchField
            value={search}
            onChange={setSearch}
            placeholder="Search title, excerpt or tag…"
            className="lg:col-span-2"
          />
          <AdminSelect
            value={tag}
            onChange={setTag}
            ariaLabel="Filter by tag"
            options={[
              { value: 'all', label: 'All tags' },
              ...tags.map((value) => ({ value, label: value })),
            ]}
          />
          <AdminSelect
            value={sort}
            onChange={(value) => setSort(value as BlogSort)}
            ariaLabel="Sort posts"
            options={SORT_OPTIONS}
          />
        </div>
      </AdminPanel>

      {loading ? (
        <AdminPanel className="flex items-center justify-center py-20">
          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-gray-900 dark:border-white" />
        </AdminPanel>
      ) : visibleBlogs.length === 0 ? (
        <AdminEmptyState
          icon={FileText}
          title={blogs.length === 0 ? 'No blog posts yet' : 'No posts match your filters'}
          description={
            blogs.length === 0
              ? 'Publish your first article to populate the public blog.'
              : 'Try a different search term, tag or sort order.'
          }
          action={
            blogs.length === 0 ? (
              <AdminButton variant="primary" icon={Plus} onClick={onCreate}>
                Create post
              </AdminButton>
            ) : undefined
          }
        />
      ) : (
        <AdminPanel className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
              <thead className="bg-gray-50 dark:bg-gray-950/70">
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  <th className="px-4 py-3">Post</th>
                  <th className="px-4 py-3">Tags</th>
                  <th className="px-4 py-3">Read time</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {visibleBlogs.map((blog) => (
                  <tr key={blog.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/60">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        {blog.image ? (
                          <img
                            src={blog.image}
                            alt=""
                            loading="lazy"
                            className="h-11 w-11 flex-shrink-0 rounded-lg object-cover ring-1 ring-gray-200 dark:ring-gray-800"
                          />
                        ) : (
                          <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-400 ring-1 ring-gray-200 dark:bg-gray-800 dark:ring-gray-700">
                            <ImageOff size={16} />
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="flex items-center gap-2 font-medium text-gray-900 dark:text-white">
                            {blog.title}
                            {blog.featured && (
                              <Star size={12} className="fill-current text-amber-500" aria-label="Featured" />
                            )}
                            {blog.document?.url && (
                              <Paperclip size={12} className="text-gray-400" aria-label="Has attached document" />
                            )}
                          </p>
                          <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                            /blog/{blog.slug || '—'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-1">
                        {(blog.tags ?? []).slice(0, 3).map((value) => (
                          <span
                            key={value}
                            className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                          >
                            {value}
                          </span>
                        ))}
                        {(blog.tags?.length ?? 0) > 3 && (
                          <span className="text-xs text-gray-400">+{(blog.tags?.length ?? 0) - 3}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                      {blog.readTime || '—'}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                      {formatDate(blog.date)}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <AdminIconButton icon={PencilLine} label="Edit post" onClick={() => onEdit(blog)} />
                        <AdminIconButton
                          icon={Star}
                          label={blog.featured ? 'Remove from featured' : 'Mark as featured'}
                          tone="accent"
                          active={Boolean(blog.featured)}
                          onClick={() => onToggleFeatured(blog)}
                        />
                        <AdminIconButton
                          icon={Trash2}
                          label="Delete post"
                          tone="danger"
                          onClick={() => onDelete(blog)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminPanel>
      )}
    </div>
  );
};

export default BlogsSection;
