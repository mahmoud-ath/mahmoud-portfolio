/**
 * Blog Form Component
 * Reusable form for creating and editing blog posts
 */

import React, { useState, useEffect, useRef } from 'react';
import { BlogPost } from '../../../lib/data/blogs';
import { Upload } from 'lucide-react';

interface BlogFormProps {
  initialData?: BlogPost;
  onSubmit: (data: Omit<BlogPost, 'id'> | Partial<BlogPost>) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
  mode: 'create' | 'edit';
}

const BlogForm: React.FC<BlogFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  loading = false,
  mode = 'create',
}) => {
  const buildFormData = () => ({
    slug: initialData?.slug || '',
    title: initialData?.title || '',
    excerpt: initialData?.excerpt || '',
    image: initialData?.image || '',
    readTime: initialData?.readTime || '5 min',
    tags: initialData?.tags || [],
    content: initialData?.content?.join('\n') || '',
    featured: initialData?.featured || false,
  });

  const [formData, setFormData] = useState({
    slug: initialData?.slug || '',
    title: initialData?.title || '',
    excerpt: initialData?.excerpt || '',
    image: initialData?.image || '',
    readTime: initialData?.readTime || '5 min',
    tags: initialData?.tags || [],
    content: initialData?.content?.join('\n') || '',
    featured: initialData?.featured || false,
  });

  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [slugTouched, setSlugTouched] = useState(Boolean(initialData?.slug));
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setFormData(buildFormData());
    setSlugTouched(Boolean(initialData?.slug));
    setDirty(false);
  }, [initialData, mode]);

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const uploadData = new FormData();
      uploadData.append('file', file);
      uploadData.append('slug', formData.slug || 'new-post');

      const res = await fetch('/api/upload/blog', {
        method: 'POST',
        body: uploadData,
      });

      if (!res.ok) throw new Error('Upload failed');

      const result = await res.json();
      setFormData(prev => ({ ...prev, image: result.filePath }));
      setDirty(true);
    } catch (err) {
      console.error('Upload error:', err);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const generateSlug = (title: string) =>
    title.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-');

  useEffect(() => {
    if (mode === 'create' && formData.title && !slugTouched) {
      setFormData(prev => ({ ...prev, slug: generateSlug(prev.title) }));
    }
  }, [formData.title, mode, slugTouched]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'slug') setSlugTouched(true);
    setFormData(prev => ({ ...prev, [name]: value }));
    setDirty(true);
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleCheckChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, featured: e.target.checked }));
    setDirty(true);
  };

  const addTag = () => {
    if (tagInput.trim()) {
      setFormData(prev => ({ ...prev, tags: [...new Set([...prev.tags, tagInput.trim()])] }));
      setTagInput('');
      setDirty(true);
    }
  };

  const removeTag = (tag: string) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
    setDirty(true);
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.excerpt.trim()) newErrors.excerpt = 'Excerpt is required';
    if (!formData.image.trim()) newErrors.image = 'Image URL is required';
    if (!formData.content.trim()) newErrors.content = 'Content is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const contentLines = formData.content.split('\n').filter(line => line.trim());

    const data = {
      slug: formData.slug,
      title: formData.title,
      excerpt: formData.excerpt,
      image: formData.image,
      readTime: formData.readTime,
      tags: formData.tags,
      content: contentLines,
      featured: formData.featured,
      date: initialData?.date || new Date().toISOString().split('T')[0],
    };

    await onSubmit(data);
    setDirty(false);
  };

  const inputClass = (field: string) =>
    `w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dark:bg-gray-700 dark:text-white dark:border-gray-600 ${
      errors[field] ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
    }`;

  return (
    <form onSubmit={handleSubmit} className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="border-b border-gray-200 px-6 py-4 dark:border-gray-800">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          {mode === 'create' ? 'Create New Blog Post' : 'Edit Blog Post'}
        </h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Keep the editor focused on the content that changes most often.</p>
      </div>

      <div className="grid gap-6 p-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Details</h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Title *</label>
                <input type="text" name="title" value={formData.title} onChange={handleChange} className={inputClass('title')} placeholder="Blog post title" data-field="title" />
                {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Slug</label>
                <input type="text" name="slug" value={formData.slug} onChange={handleChange} className={inputClass('slug')} placeholder="url-friendly-slug" data-field="slug" />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Auto-generated until manually edited.</p>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Read Time</label>
                <input type="text" name="readTime" value={formData.readTime} onChange={handleChange} className={inputClass('readTime')} placeholder="5 min" data-field="readTime" />
              </div>
              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Excerpt *</label>
                <textarea name="excerpt" value={formData.excerpt} onChange={handleChange} rows={4} className={inputClass('excerpt')} placeholder="Brief description of the post..." data-field="excerpt" />
                {errors.excerpt && <p className="mt-1 text-xs text-red-500">{errors.excerpt}</p>}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Media</h3>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Image *</label>
            <div className="mb-2 flex flex-wrap gap-2">
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" id="blog-image-upload" />
              <label htmlFor="blog-image-upload" className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-gray-700 transition hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800">
                <Upload size={16} className={uploading ? 'animate-pulse' : ''} /> {uploading ? 'Uploading...' : 'Upload Image'}
              </label>
              <span className="self-center text-xs text-gray-500 dark:text-gray-400">or paste URL below</span>
            </div>
            <input type="text" name="image" value={formData.image} onChange={handleChange} className={inputClass('image')} placeholder="/blog/my-post.webp or https://..." data-field="image" />
            {errors.image && <p className="mt-1 text-xs text-red-500">{errors.image}</p>}
            {formData.image && (
              <div className="mt-3 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
                <img src={formData.image} alt="Preview" className="h-40 w-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              </div>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {formData.image && /^https?:\/\//i.test(formData.image) && (
                <button type="button" onClick={() => window.open(formData.image, '_blank', 'noopener,noreferrer')} className="rounded-lg border border-gray-200 px-3 py-2 text-sm hover:bg-gray-100 dark:border-gray-800 dark:hover:bg-gray-800">Open image</button>
              )}
              {formData.image && (
                <button type="button" onClick={() => { setFormData(prev => ({ ...prev, image: '' })); setDirty(true); }} className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-900/20">Remove image</button>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Tags</h3>
            <div className="flex gap-2">
              <input type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }} className={inputClass('tags')} placeholder="Add a tag..." />
              <button type="button" onClick={addTag} className="rounded-lg bg-gray-900 px-4 py-2 text-white transition hover:bg-black dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200">Add</button>
            </div>
            {formData.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {formData.tags.map(tag => (
                  <span key={tag} className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-sm text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)} className="text-gray-500 hover:text-red-500">×</button>
                  </span>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Content</h3>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Body *</label>
            <textarea name="content" value={formData.content} onChange={handleChange} rows={14} className={`${inputClass('content')} font-mono text-sm`} placeholder="Each line becomes a paragraph. Use ## for headings, - for lists, etc." data-field="content" />
            {errors.content && <p className="mt-1 text-xs text-red-500">{errors.content}</p>}
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Each line is a separate paragraph. Supports markdown-like syntax.</p>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <section className="rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Advanced</h3>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Created Date</label>
                <input type="date" name="createdAt" value={initialData?.date || new Date().toISOString().split('T')[0]} disabled className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-gray-500 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400" />
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-3 py-3 dark:border-gray-800">
                <input type="checkbox" id="featured" checked={formData.featured} onChange={handleCheckChange} className="h-4 w-4 rounded border-gray-300 text-gray-900 focus:ring-gray-500 dark:border-gray-700" />
                <label htmlFor="featured" className="text-sm font-medium text-gray-700 dark:text-gray-300">Featured post</label>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Saving preserves all current fields and upload behavior.</p>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Upload size={16} /> Upload status
            </div>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              {uploading ? 'Uploading media...' : 'No active upload'}
            </p>
          </section>

          <div className="flex gap-3">
            <button type="button" onClick={onCancel} className="flex-1 rounded-xl border border-gray-200 px-4 py-3 font-medium hover:bg-gray-100 dark:border-gray-800 dark:hover:bg-gray-800">Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 rounded-xl bg-gray-900 px-4 py-3 font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-gray-900">
              {loading ? 'Saving...' : mode === 'create' ? 'Create Post' : 'Save Changes'}
            </button>
          </div>
        </aside>
      </div>
    </form>
  );
};

export default BlogForm;
