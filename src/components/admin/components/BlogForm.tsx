/**
 * Blog Form Component
 * Reusable form for creating and editing blog posts
 */

import React, { useState, useEffect, useRef } from 'react';
import { BlogPost } from '../../../lib/data/blogs';
import { AlertCircle, ExternalLink, FileText, Paperclip, Trash2, Upload } from 'lucide-react';

const API_BASE_URL = import.meta.env.DEV ? 'http://localhost:3001/api' : '/api';

interface BlogFormProps {
  initialData?: BlogPost;
  onSubmit: (data: Omit<BlogPost, 'id'> | Partial<BlogPost>) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
  mode: 'create' | 'edit';
}

const today = () => new Date().toISOString().split('T')[0];

const generateSlug = (title: string) =>
  title.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-');

/**
 * Split the markdown body into the stored array of lines.
 * Lines inside a ``` fence are kept verbatim (indentation, blank lines and
tabs included) so code samples survive a save/load round‑trip; outside a
 * fence only non-empty lines are kept — each one becomes its own paragraph.
 */
export function toContentLines(markdown: string): string[] {
  const lines: string[] = [];
  let inFence = false;

  for (const line of markdown.replace(/\r\n/g, '\n').split('\n')) {
    const isFence = line.trim().startsWith('```') || line.trim().startsWith('~~~');

    if (inFence) {
      lines.push(line);
      if (isFence) inFence = false;
      continue;
    }

    if (isFence) {
      inFence = true;
      lines.push(line);
      continue;
    }

    if (line.trim()) lines.push(line);
  }

  return lines;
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
    date: initialData?.date || today(),
    content: initialData?.content?.join('\n') || '',
    document: initialData?.document ?? null,
    featured: initialData?.featured || false,
  });

  const [formData, setFormData] = useState({
    slug: initialData?.slug || '',
    title: initialData?.title || '',
    excerpt: initialData?.excerpt || '',
    image: initialData?.image || '',
    readTime: initialData?.readTime || '5 min',
    tags: initialData?.tags || [],
    date: initialData?.date || today(),
    content: initialData?.content?.join('\n') || '',
    document: initialData?.document ?? null,
    featured: initialData?.featured || false,
  });

  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [documentUploading, setDocumentUploading] = useState(false);
  const [documentError, setDocumentError] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);
  const [slugTouched, setSlugTouched] = useState(Boolean(initialData?.slug));
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setFormData(buildFormData());
    setSlugTouched(Boolean(initialData?.slug));
    setDirty(false);
    setErrors({});
    setUploadError(null);
    setDocumentError(null);
    setImageError(false);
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
    setUploadError(null);

    try {
      const uploadData = new FormData();
      uploadData.append('file', file);
      uploadData.append(
        'slug',
        formData.slug || generateSlug(formData.title) || 'new-post'
      );

      const res = await fetch(`${API_BASE_URL}/upload/blog`, {
        method: 'POST',
        body: uploadData,
      });

      if (!res.ok) {
        const payload = await res.json().catch(() => null);
        throw new Error(payload?.error || `Upload failed (${res.status})`);
      }

      const result = await res.json();
      setFormData(prev => ({ ...prev, image: result.filePath }));
      setImageError(false);
      setErrors(prev => ({ ...prev, image: '' }));
      setDirty(true);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDocumentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setDocumentUploading(true);
    setDocumentError(null);

    try {
      const uploadData = new FormData();
      uploadData.append('file', file);
      uploadData.append(
        'slug',
        formData.slug || generateSlug(formData.title) || 'new-post'
      );

      const res = await fetch(`${API_BASE_URL}/upload/blog-document`, {
        method: 'POST',
        body: uploadData,
      });

      if (!res.ok) {
        const payload = await res.json().catch(() => null);
        throw new Error(payload?.error || `Upload failed (${res.status})`);
      }

      const result = await res.json();
      setFormData(prev => ({
        ...prev,
        document: {
          url: result.filePath,
          name: result.fileName || file.name,
          size: result.bytes ?? file.size,
        },
      }));
      setDirty(true);
    } catch (err) {
      setDocumentError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setDocumentUploading(false);
      if (documentInputRef.current) documentInputRef.current.value = '';
    }
  };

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
    if (!formData.slug.trim()) newErrors.slug = 'Slug is required';
    else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(formData.slug.trim())) {
      newErrors.slug = 'Use lowercase letters, numbers and single hyphens only';
    }
    if (!formData.excerpt.trim()) newErrors.excerpt = 'Excerpt is required';
    if (!formData.image.trim()) newErrors.image = 'Cover image is required — upload one or paste a path';
    if (!formData.content.trim()) newErrors.content = 'Content is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading || documentUploading) {
      setUploadError(
        uploading
          ? 'Wait for the image upload to finish before saving.'
          : 'Wait for the document upload to finish before saving.'
      );
      return;
    }
    if (!validate()) return;

    const contentLines = toContentLines(formData.content);

    const data = {
      slug: formData.slug.trim(),
      title: formData.title.trim(),
      excerpt: formData.excerpt.trim(),
      image: formData.image.trim(),
      readTime: formData.readTime,
      tags: formData.tags,
      date: formData.date || today(),
      content: contentLines,
      document: formData.document?.url ? formData.document : null,
      featured: formData.featured,
    };

    // The dashboard renders submit errors above the form.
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
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Cover image *</label>

            {uploadError && (
              <div className="mb-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-200">
                <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                <span className="flex-1">{uploadError}</span>
                <button type="button" onClick={() => setUploadError(null)} className="text-xs underline">dismiss</button>
              </div>
            )}

            <div className="mb-3 flex flex-wrap gap-2">
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" id="blog-image-upload" />
              <label htmlFor="blog-image-upload" className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-gray-700 transition hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800">
                <Upload size={16} className={uploading ? 'animate-pulse' : ''} />
                {uploading ? 'Uploading...' : formData.image ? 'Change image' : 'Upload image'}
              </label>
              {formData.image && (
                <>
                  <button
                    type="button"
                    onClick={() => window.open(formData.image, '_blank', 'noopener,noreferrer')}
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-700 transition hover:bg-gray-100 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    <ExternalLink size={16} /> Open image
                  </button>
                  <button
                    type="button"
                    onClick={() => { setFormData(prev => ({ ...prev, image: '' })); setImageError(false); setDirty(true); }}
                    className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-900/20"
                  >
                    <Trash2 size={16} /> Remove image
                  </button>
                </>
              )}
            </div>

            <input type="text" name="image" value={formData.image} onChange={(e) => { setImageError(false); handleChange(e); }} className={inputClass('image')} placeholder="/blog/my-post.webp or https://..." data-field="image" />
            {errors.image && <p className="mt-1 text-xs text-red-500">{errors.image}</p>}
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Uploads are converted to WebP and saved as <code>/blog/&lt;slug&gt;.webp</code>.</p>

            {formData.image && (
              <div className="mt-3 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
                {imageError ? (
                  <p className="bg-red-50 px-3 py-6 text-center text-xs text-red-600 dark:bg-red-900/20 dark:text-red-300">
                    This image could not be loaded. Check the path or upload a new file.
                  </p>
                ) : (
                  <img
                    key={formData.image}
                    src={formData.image}
                    alt="Cover preview"
                    className="h-40 w-full object-cover"
                    onError={() => setImageError(true)}
                  />
                )}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Document</h3>
              <span className="text-xs text-gray-400 dark:text-gray-500">Optional</span>
            </div>
            <p className="mb-3 text-xs text-gray-500 dark:text-gray-400">
              Attach the full paper, deck or dataset. It is shown as a download card under the article.
            </p>

            {documentError && (
              <div className="mb-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-200">
                <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                <span className="flex-1">{documentError}</span>
                <button type="button" onClick={() => setDocumentError(null)} className="text-xs underline">dismiss</button>
              </div>
            )}

            {formData.document?.url ? (
              <div className="flex flex-col gap-3 rounded-xl border border-gray-200 px-3 py-3 dark:border-gray-800 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
                  <FileText size={16} className="flex-shrink-0 text-gray-400" />
                  <span className="truncate">{formData.document.name || formData.document.url}</span>
                </div>
                <div className="flex flex-shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => window.open(formData.document!.url, '_blank', 'noopener,noreferrer')}
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-700 transition hover:bg-gray-100 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    <ExternalLink size={14} /> Open
                  </button>
                  <button
                    type="button"
                    onClick={() => { setFormData(prev => ({ ...prev, document: null })); setDirty(true); }}
                    className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-900/20"
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-gray-300 px-3 py-4 text-center text-xs text-gray-500 dark:border-gray-700 dark:text-gray-400">
                No document attached.
              </p>
            )}

            <div className="mt-3 flex flex-wrap gap-2">
              <input
                ref={documentInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.md,.txt,.ipynb"
                onChange={handleDocumentUpload}
                className="hidden"
                id="blog-document-upload"
              />
              <label htmlFor="blog-document-upload" className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-gray-700 transition hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800">
                <Paperclip size={16} className={documentUploading ? 'animate-pulse' : ''} />
                {documentUploading ? 'Uploading...' : formData.document?.url ? 'Replace document' : 'Upload document'}
              </label>
            </div>
            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX, CSV, MD, TXT — max 32 MB, saved as{' '}
              <code>/blog/documents/&lt;slug&gt;.&lt;ext&gt;</code>.
            </p>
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
            <textarea name="content" value={formData.content} onChange={handleChange} rows={14} className={`${inputClass('content')} font-mono text-sm`} placeholder="Each line becomes a paragraph. Use ## for headings, - for lists, ```python for code blocks…" data-field="content" />
            {errors.content && <p className="mt-1 text-xs text-red-500">{errors.content}</p>}
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Each non-empty line becomes a paragraph. Lines inside a{' '}
              <code>```</code> fence keep their exact layout and render as a VS Code–style code block.{' '}
              <span className="font-medium">
                {toContentLines(formData.content).length} paragraph(s),{' '}
                {formData.content.trim() ? formData.content.trim().split(/\s+/).length : 0} word(s)
              </span>
            </p>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <section className="rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Advanced</h3>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Publish Date</label>
                <input type="date" name="date" value={formData.date} onChange={handleChange} className={inputClass('date')} data-field="date" />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Used for sorting the blog list.</p>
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
              {uploading
                ? 'Uploading media...'
                : documentUploading
                  ? 'Uploading document...'
                  : 'No active upload'}
            </p>
          </section>

          {(uploading || documentUploading) && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-900/20 dark:text-amber-200">
              {uploading ? 'Uploading media' : 'Uploading document'} — saving is disabled until it finishes.
            </p>
          )}

          <div className="flex gap-3">
            <button type="button" onClick={onCancel} className="flex-1 rounded-xl border border-gray-200 px-4 py-3 font-medium hover:bg-gray-100 dark:border-gray-800 dark:hover:bg-gray-800">Cancel</button>
            <button type="submit" disabled={loading || uploading || documentUploading} className="flex-1 rounded-xl bg-gray-900 px-4 py-3 font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-gray-900">
              {loading ? 'Saving...' : uploading || documentUploading ? 'Uploading...' : mode === 'create' ? 'Create Post' : 'Save Changes'}
            </button>
          </div>
        </aside>
      </div>
    </form>
  );
};

export default BlogForm;
