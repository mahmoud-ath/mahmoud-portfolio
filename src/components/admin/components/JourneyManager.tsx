/**
 * Journey Manager
 * Admin CRUD interface for the "My Journey" section
 * (work experience, education, certifications).
 * Supports reordering, certificate image uploads and JSON import.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Award,
  Briefcase,
  Check,
  GraduationCap,
  ImageIcon,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import AdminModal from './AdminModal';
import {
  createJourneyItem,
  deleteJourneyItem,
  getJourney,
  JOURNEY_FALLBACK,
  JourneyData,
  JourneyType,
  replaceJourneyType,
  updateJourneyItem,
  uploadCertificationImage,
} from '../../../lib/api/journeyAPI';
import { Certification, Education, Experience } from '../../../lib/types/Experience_Section';

const API_BASE_URL = import.meta.env.DEV ? 'http://localhost:3001/api' : '/api';

type FormState = Record<string, string>;

const JOURNEY_META: Record<JourneyType, { label: string; singular: string; icon: React.ReactNode }> = {
  experience: { label: 'Work Experience', singular: 'experience', icon: <Briefcase size={16} /> },
  education: { label: 'Education', singular: 'education entry', icon: <GraduationCap size={16} /> },
  certifications: { label: 'Certifications', singular: 'certification', icon: <Award size={16} /> },
};

/** Convert a comma / newline separated string into a clean array. */
const toList = (value: string) =>
  value
    .split(/[,\n]/)
    .map(part => part.trim())
    .filter(Boolean);

const toListText = (value?: string[]) => (Array.isArray(value) ? value.join(', ') : '');

/** Split a textarea value into one entry per line (used for image paths). */
const toLineList = (value: string) =>
  value
    .split('\n')
    .map(part => part.trim())
    .filter(Boolean);

/** Flatten an item into editable string fields. */
function itemToForm(type: JourneyType, item: any): FormState {
  if (type === 'experience') {
    return {
      company: item.company ?? '',
      role: item.role ?? '',
      date: item.date ?? '',
      location: item.location ?? '',
      description: item.description ?? '',
      skills: toListText(item.skills),
    };
  }

  if (type === 'education') {
    return {
      degree: item.degree ?? '',
      field: item.field ?? '',
      institution: item.institution ?? '',
      location: item.location ?? '',
      date: item.date ?? '',
      status: item.status ?? 'completed',
      description: item.description ?? '',
      focusAreas: toListText(item.focusAreas),
    };
  }

  return {
    name: item.name ?? '',
    issuer: item.issuer ?? '',
    date: item.date ?? '',
    status: item.status ?? 'active',
    description: item.description ?? '',
    credentialUrl: Array.isArray(item.credentialUrl)
      ? item.credentialUrl.join('\n')
      : item.credentialUrl ?? '',
    credentialId: item.credentialId ?? '',
    skills: toListText(item.skills),
    image: item.image ?? '',
  };
}

/** Build the API payload from the editable string fields. */
function formToPayload(type: JourneyType, form: FormState) {
  if (type === 'experience') {
    return {
      company: form.company,
      role: form.role,
      date: form.date,
      location: form.location,
      description: form.description,
      skills: toList(form.skills),
    } as Partial<Experience>;
  }

  if (type === 'education') {
    return {
      degree: form.degree,
      field: form.field,
      institution: form.institution,
      location: form.location,
      date: form.date,
      status: form.status as Education['status'],
      description: form.description,
      focusAreas: toList(form.focusAreas),
    } as Partial<Education>;
  }

  return {
    name: form.name,
    issuer: form.issuer,
    date: form.date,
    status: form.status as Certification['status'],
    description: form.description,
    credentialUrl: form.credentialUrl
      .split('\n')
      .map(part => part.trim())
      .filter(Boolean),
    credentialId: form.credentialId,
    skills: toList(form.skills),
    image: form.image,
  } as Partial<Certification>;
}

/** Human-readable primary/secondary labels for the list rows. */
function describeItem(type: JourneyType, item: any) {
  if (type === 'experience') {
    return { primary: item.company || 'Untitled company', secondary: item.role || '—', meta: item.date };
  }
  if (type === 'education') {
    return {
      primary: `${item.degree || 'Degree'}${item.field ? ` — ${item.field}` : ''}`,
      secondary: item.institution || '—',
      meta: item.date,
    };
  }
  return { primary: item.name || 'Untitled certification', secondary: item.issuer || '—', meta: item.date };
}

const inputClass =
  'w-full rounded-xl border border-gray-200 bg-transparent px-3 py-2.5 text-sm outline-none focus:border-gray-400 dark:border-gray-800 dark:focus:border-gray-600';
const labelClass = 'mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-200';

const JourneyManager: React.FC = () => {
  const jsonFileInputRef = useRef<HTMLInputElement>(null);
  const badgeInputRef = useRef<HTMLInputElement>(null);
  const credentialInputRef = useRef<HTMLInputElement>(null);

  const [journey, setJourney] = useState<JourneyData>(JOURNEY_FALLBACK);
  const [activeType, setActiveType] = useState<JourneyType>('experience');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<FormState>({});
  const [badgeUploading, setBadgeUploading] = useState(false);
  const [credentialUploading, setCredentialUploading] = useState(false);
  const [credentialUrlInput, setCredentialUrlInput] = useState('');
  const [badgeError, setBadgeError] = useState(false);

  useEffect(() => {
    loadJourney();
  }, []);

  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(null), 5000);
    return () => clearTimeout(timer);
  }, [success]);

  const loadJourney = async () => {
    setLoading(true);
    setError(null);
    try {
      setJourney(await getJourney());
    } catch {
      setError('Failed to load journey data');
    } finally {
      setLoading(false);
    }
  };

  const items: any[] = journey[activeType] ?? [];

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return items;

    return items.filter((item) => {
      const { primary, secondary } = describeItem(activeType, item);
      return `${primary} ${secondary}`.toLowerCase().includes(query);
    });
  }, [items, activeType, searchQuery]);

  const counts = {
    experience: journey.experience.length,
    education: journey.education.length,
    certifications: journey.certifications.length,
  };

  /* ── Modal ── */

  const resetIconState = () => {
    setCredentialUrlInput('');
    setBadgeError(false);
  };

  const openCreate = () => {
    setEditing(null);
    setForm(itemToForm(activeType, {}));
    resetIconState();
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (item: any) => {
    setEditing(item);
    setForm(itemToForm(activeType, item));
    resetIconState();
    setError(null);
    setModalOpen(true);
  };

  /* ── Reordering ── */

  /**
   * Move an entry up/down in its own list (the order the public section uses).
   */
  const handleMove = async (item: any, direction: 'up' | 'down') => {
    const current = journey[activeType] ?? [];
    const index = current.findIndex(entry => entry.id === item.id);
    const targetIndex = direction === 'up' ? index - 1 : index + 1;

    if (index === -1 || targetIndex < 0 || targetIndex >= current.length) return;

    const next = [...current];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];

    const previous = journey;
    setJourney(prev => ({ ...prev, [activeType]: next }));
    setReordering(true);
    setError(null);

    try {
      const saved = await replaceJourneyType(activeType, next);
      setJourney(prev => ({ ...prev, [activeType]: saved }));
    } catch (err) {
      setJourney(previous);
      setError(err instanceof Error ? err.message : 'Failed to reorder');
    } finally {
      setReordering(false);
    }
  };

  /* ── Certificate images (certifications only) ── */

  const credentialImages = useMemo(
    () => toLineList(form.credentialUrl ?? ''),
    [form.credentialUrl]
  );

  const setCredentialImages = (images: string[]) =>
    setField('credentialUrl', images.join('\n'));

  const uploadCertificateImage = async (
    file: File,
    target: 'badge' | 'credential'
  ) => {
    const setUploading = target === 'badge' ? setBadgeUploading : setCredentialUploading;
    setUploading(true);
    setError(null);

    try {
      const filePath = await uploadCertificationImage(file);

      if (target === 'badge') {
        setBadgeError(false);
        setField('image', filePath);
      } else {
        setCredentialImages([...credentialImages, filePath]);
      }

      setSuccess(`Uploaded ${filePath}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleBadgeUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) await uploadCertificateImage(file, 'badge');
    if (badgeInputRef.current) badgeInputRef.current.value = '';
  };

  const handleCredentialUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) await uploadCertificateImage(file, 'credential');
    if (credentialInputRef.current) credentialInputRef.current.value = '';
  };

  const addCredentialUrl = () => {
    const value = credentialUrlInput.trim();
    if (!value) return;
    setCredentialImages([...credentialImages, value]);
    setCredentialUrlInput('');
  };

  const removeCredentialImage = (index: number) =>
    setCredentialImages(credentialImages.filter((_, i) => i !== index));

  const moveCredentialImage = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= credentialImages.length) return;

    const next = [...credentialImages];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    setCredentialImages(next);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const payload = formToPayload(activeType, form);

      if (editing) {
        await updateJourneyItem(activeType, editing.id, payload);
        setSuccess(`Updated ${JOURNEY_META[activeType].singular}`);
      } else {
        await createJourneyItem(activeType, payload);
        setSuccess(`Added new ${JOURNEY_META[activeType].singular}`);
      }

      await loadJourney();
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save entry');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: any) => {
    const { primary } = describeItem(activeType, item);
    if (!confirm(`Delete "${primary}"? This action cannot be undone.`)) return;

    setSaving(true);
    setError(null);
    try {
      await deleteJourneyItem(activeType, item.id);
      setSuccess(`Deleted "${primary}"`);
      await loadJourney();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete entry');
    } finally {
      setSaving(false);
    }
  };

  const handleImportClick = () => jsonFileInputRef.current?.click();

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('target', 'journey');

      const response = await fetch(`${API_BASE_URL}/import/json`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error || 'Failed to import JSON');
      }

      const result = await response.json();
      setSuccess(`Imported ${result.importedCount} journey entries`);
      await loadJourney();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import JSON');
    } finally {
      setImporting(false);
      if (jsonFileInputRef.current) jsonFileInputRef.current.value = '';
    }
  };

  const setField = (key: string, value: string) =>
    setForm(prev => ({ ...prev, [key]: value }));

  /* ── Form fields per type ── */

  const renderFields = () => {
    if (activeType === 'experience') {
      return (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>Company *</label>
              <input className={inputClass} value={form.company ?? ''} onChange={(event) => setField('company', event.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Role *</label>
              <input className={inputClass} value={form.role ?? ''} onChange={(event) => setField('role', event.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Date</label>
              <input className={inputClass} placeholder="April 2025 - June 2025" value={form.date ?? ''} onChange={(event) => setField('date', event.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Location</label>
              <input className={inputClass} value={form.location ?? ''} onChange={(event) => setField('location', event.target.value)} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Description</label>
            <textarea rows={5} className={inputClass} value={form.description ?? ''} onChange={(event) => setField('description', event.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Skills (comma separated)</label>
            <input className={inputClass} placeholder="Python, Django, PostgreSQL" value={form.skills ?? ''} onChange={(event) => setField('skills', event.target.value)} />
          </div>
        </>
      );
    }

    if (activeType === 'education') {
      return (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>Degree *</label>
              <input className={inputClass} placeholder="Master" value={form.degree ?? ''} onChange={(event) => setField('degree', event.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Field of study *</label>
              <input className={inputClass} value={form.field ?? ''} onChange={(event) => setField('field', event.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Institution *</label>
              <input className={inputClass} value={form.institution ?? ''} onChange={(event) => setField('institution', event.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Location</label>
              <input className={inputClass} value={form.location ?? ''} onChange={(event) => setField('location', event.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Date</label>
              <input className={inputClass} placeholder="2025 – 2027" value={form.date ?? ''} onChange={(event) => setField('date', event.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Status</label>
              <select className={inputClass} value={form.status ?? 'completed'} onChange={(event) => setField('status', event.target.value)}>
                <option value="completed">Completed</option>
                <option value="in-progress">In progress</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Description</label>
            <textarea rows={4} className={inputClass} value={form.description ?? ''} onChange={(event) => setField('description', event.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Focus areas (comma separated)</label>
            <input className={inputClass} placeholder="Machine Learning, NLP, Big Data" value={form.focusAreas ?? ''} onChange={(event) => setField('focusAreas', event.target.value)} />
          </div>
        </>
      );
    }

    return (
      <>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className={labelClass}>Certification name *</label>
            <input className={inputClass} value={form.name ?? ''} onChange={(event) => setField('name', event.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Issuer</label>
            <input className={inputClass} placeholder="ALX Africa" value={form.issuer ?? ''} onChange={(event) => setField('issuer', event.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Date</label>
            <input className={inputClass} value={form.date ?? ''} onChange={(event) => setField('date', event.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Status</label>
            <select className={inputClass} value={form.status ?? 'active'} onChange={(event) => setField('status', event.target.value)}>
              <option value="active">Active</option>
              <option value="in-progress">In progress</option>
              <option value="expired">Expired</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Credential ID</label>
            <input className={inputClass} value={form.credentialId ?? ''} onChange={(event) => setField('credentialId', event.target.value)} />
          </div>
        </div>
        <div>
          <label className={labelClass}>Description</label>
          <textarea rows={4} className={inputClass} value={form.description ?? ''} onChange={(event) => setField('description', event.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Skill list (comma separated)</label>
          <input className={inputClass} value={form.skills ?? ''} onChange={(event) => setField('skills', event.target.value)} />
        </div>

        {/* ── Badge image ── */}
        <div className="rounded-xl border border-gray-200 p-3 dark:border-gray-800">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Badge image</span>
          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            Shown as the small badge on the certification card.
          </p>

          <div className="mt-3 flex items-start gap-3">
            <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950">
              {form.image && !badgeError ? (
                <img
                  key={form.image}
                  src={form.image}
                  alt=""
                  className="h-full w-full object-contain"
                  onError={() => setBadgeError(true)}
                />
              ) : (
                <ImageIcon size={20} className="text-gray-400" />
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <input
                type="text"
                className={inputClass}
                placeholder="/Experience/certifications/alx.webp or https://..."
                value={form.image ?? ''}
                onChange={(event) => {
                  setBadgeError(false);
                  setField('image', event.target.value);
                }}
              />

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={badgeInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleBadgeUpload}
                />
                <button
                  type="button"
                  onClick={() => badgeInputRef.current?.click()}
                  disabled={badgeUploading}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  <Upload size={12} />
                  {badgeUploading ? 'Uploading…' : form.image ? 'Change image' : 'Upload image'}
                </button>
                {form.image && (
                  <button
                    type="button"
                    onClick={() => {
                      setBadgeError(false);
                      setField('image', '');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-900/20"
                  >
                    <Trash2 size={12} /> Remove
                  </button>
                )}
                {form.image && (
                  <button
                    type="button"
                    onClick={() => window.open(form.image, '_blank', 'noopener,noreferrer')}
                    className="rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    Open
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── Certificate images ── */}
        <div className="rounded-xl border border-gray-200 p-3 dark:border-gray-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
              Certificate images
              <span className="ml-2 text-xs font-normal text-gray-400 dark:text-gray-500">
                {credentialImages.length} image{credentialImages.length === 1 ? '' : 's'}
              </span>
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={credentialInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleCredentialUpload}
              />
              <button
                type="button"
                onClick={() => credentialInputRef.current?.click()}
                disabled={credentialUploading}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gray-900 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-black disabled:opacity-50 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
              >
                <Plus size={12} />
                {credentialUploading ? 'Uploading…' : 'Upload certificate'}
              </button>
            </div>
          </div>

          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Shown in the gallery on the certification card. Drag-free reorder with the arrows.
          </p>

          {credentialImages.length > 0 ? (
            <ul className="mt-3 space-y-2">
              {credentialImages.map((image, index) => (
                <li
                  key={`${image}-${index}`}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 p-2 dark:border-gray-800"
                >
                  <img
                    src={image}
                    alt=""
                    className="h-12 w-12 flex-shrink-0 rounded-lg border border-gray-200 object-cover dark:border-gray-800"
                    onError={(event) => { (event.target as HTMLImageElement).style.opacity = '0.25'; }}
                  />
                  <span className="min-w-0 flex-1 truncate text-xs text-gray-600 dark:text-gray-300">{image}</span>

                  <div className="ml-auto inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveCredentialImage(index, 'up')}
                      disabled={index === 0}
                      title="Move up"
                      className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100 disabled:opacity-30 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800"
                    >
                      <ArrowUp size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveCredentialImage(index, 'down')}
                      disabled={index === credentialImages.length - 1}
                      title="Move down"
                      className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100 disabled:opacity-30 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800"
                    >
                      <ArrowDown size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeCredentialImage(index)}
                      title="Remove image"
                      className="rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-900/20"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 rounded-xl border border-dashed border-gray-300 py-6 text-center text-xs text-gray-500 dark:border-gray-700 dark:text-gray-400">
              No certificate images yet.
            </p>
          )}

          <div className="mt-3 flex gap-2">
            <input
              type="text"
              className={inputClass}
              placeholder="…or paste an image path / URL and press Add"
              value={credentialUrlInput}
              onChange={(event) => setCredentialUrlInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  addCredentialUrl();
                }
              }}
            />
            <button
              type="button"
              onClick={addCredentialUrl}
              className="flex-shrink-0 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              Add
            </button>
          </div>
        </div>
      </>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Content management</p>
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">My Journey</h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Manage work experience, education and certifications displayed in the Journey section.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300">
            {filtered.length} of {items.length} entries
          </div>
          <button
            type="button"
            onClick={handleImportClick}
            disabled={importing}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <Upload size={16} /> {importing ? 'Importing…' : 'Import JSON'}
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-black dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
          >
            <Plus size={16} /> Add {JOURNEY_META[activeType].singular}
          </button>
          <input
            ref={jsonFileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleImport}
          />
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-900/20">
          <AlertCircle size={18} className="mt-0.5 flex-shrink-0 text-red-500" />
          <p className="text-sm text-red-700 dark:text-red-200">{error}</p>
          <button onClick={() => setError(null)} className="ml-auto text-sm text-red-500 hover:text-red-700">Dismiss</button>
        </div>
      )}
      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-900/20">
          <Check size={18} className="flex-shrink-0 text-green-600 dark:text-green-400" />
          <p className="text-sm text-green-700 dark:text-green-200">{success}</p>
        </div>
      )}

      {/* Type switcher + search */}
      <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(JOURNEY_META) as JourneyType[]).map(type => (
              <button
                key={type}
                type="button"
                onClick={() => { setActiveType(type); setSearchQuery(''); }}
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                  activeType === type
                    ? 'border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900'
                    : 'border-gray-200 text-gray-700 hover:bg-gray-100 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800'
                }`}
              >
                {JOURNEY_META[type].icon}
                {JOURNEY_META[type].label}
                <span className="text-xs opacity-70">{counts[type]}</span>
              </button>
            ))}
          </div>

          <label className="flex items-center gap-3 rounded-xl border border-gray-200 px-3 py-2 dark:border-gray-800 md:ml-auto md:w-72">
            <Search size={16} className="text-gray-400" />
            <input
              type="text"
              placeholder={`Search ${JOURNEY_META[activeType].label.toLowerCase()}...`}
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
            />
          </label>
        </div>
      </section>

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-gray-200 bg-white py-20 dark:border-gray-800 dark:bg-gray-900">
          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-gray-900 dark:border-white" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">
          No {JOURNEY_META[activeType].label.toLowerCase()} yet. Use “Add {JOURNEY_META[activeType].singular}” to create one.
        </div>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <ul className="divide-y divide-gray-200 dark:divide-gray-800">
            {filtered.map((item) => {
              const { primary, secondary, meta } = describeItem(activeType, item);
              const position = items.findIndex(entry => entry.id === item.id);
              const isFiltered = searchQuery.trim() !== '';

              return (
                <li key={item.id} className="flex flex-wrap items-center gap-4 px-4 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/60">
                  <div className="min-w-[12rem] flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{primary}</p>
                    <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{secondary}</p>
                  </div>

                  {activeType !== 'experience' && 'status' in item && (
                    <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                      {item.status}
                    </span>
                  )}

                  <span className="w-40 text-xs text-gray-500 dark:text-gray-400">{meta || '—'}</span>
                  <span className="text-xs text-gray-400 dark:text-gray-500">{item.id}</span>

                  <div className="ml-auto inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleMove(item, 'up')}
                      disabled={isFiltered || reordering || position <= 0}
                      title={isFiltered ? 'Clear the search to reorder' : 'Move up'}
                      className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100 disabled:opacity-30 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(item, 'down')}
                      disabled={isFiltered || reordering || position === items.length - 1}
                      title={isFiltered ? 'Clear the search to reorder' : 'Move down'}
                      className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100 disabled:opacity-30 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800"
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-900/20"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Create / Edit modal */}
      <AdminModal
        open={modalOpen}
        wide
        title={editing ? `Edit ${JOURNEY_META[activeType].singular}` : `Add ${JOURNEY_META[activeType].singular}`}
        subtitle={JOURNEY_META[activeType].label}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="journey-form"
              disabled={saving}
              className="rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-black disabled:opacity-50 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
            >
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Create entry'}
            </button>
          </>
        }
      >
        <form id="journey-form" onSubmit={handleSubmit} className="space-y-4">
          {renderFields()}
        </form>
      </AdminModal>
    </div>
  );
};

export default JourneyManager;
