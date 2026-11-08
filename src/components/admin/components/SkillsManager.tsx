/**
 * Skills Manager
 * Admin CRUD interface for the public "Skills" section.
 * Supports create, edit, delete, reordering, per-skill icons and JSON import.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  ImageIcon,
  Link2,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import AdminModal from './AdminModal';
import { importJsonFile } from '../../../lib/api/importAPI';
import {
  createSkill,
  deleteSkill,
  getAllSkills,
  replaceSkills,
  updateSkill,
  uploadSkillIcon,
} from '../../../lib/api/skillsAPI';
import { FALLBACK_SKILLS } from '../../../lib/data/skills';
import {
  PROFICIENCY_LEVELS,
  SKILL_CATEGORIES,
  SkillItem,
} from '../../../lib/types/Skills_Section';
import {
  ICONIFY_COLLECTIONS,
  buildIconifyUrl,
  getAutoIcon,
  resolveSkillIcon,
} from '../../../lib/utils/iconify';

interface SkillFormState {
  category: string;
  name: string;
  proficiency: string;
  customCategory: string;
  icon: string;
}

const EMPTY_FORM: SkillFormState = {
  category: SKILL_CATEGORIES[0],
  name: '',
  proficiency: 'Intermediate',
  customCategory: '',
  icon: '',
};

const proficiencyStyles = (level: string) => {
  if (level === 'Advanced') return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200';
  if (level === 'Intermediate') return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200';
  return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200';
};

export interface SkillsManagerProps {
  /** Called after the list is reloaded so the dashboard shell can refresh its snapshot. */
  onDataChanged?: () => void;
}

const SkillsManager: React.FC<SkillsManagerProps> = ({ onDataChanged }) => {
  const jsonFileInputRef = useRef<HTMLInputElement>(null);
  const iconFileInputRef = useRef<HTMLInputElement>(null);
  // The first load mirrors the shell's own initial fetch — only later reloads
  // (i.e. after a mutation) need to notify it.
  const initialLoadRef = useRef(true);

  const [skills, setSkills] = useState<SkillItem[]>(FALLBACK_SKILLS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SkillItem | null>(null);
  const [form, setForm] = useState<SkillFormState>(EMPTY_FORM);
  const [iconUploading, setIconUploading] = useState(false);
  const [iconifyCollection, setIconifyCollection] = useState(ICONIFY_COLLECTIONS[0]);
  const [iconifyName, setIconifyName] = useState('');
  const [iconError, setIconError] = useState(false);

  useEffect(() => {
    loadSkills();
  }, []);

  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(null), 5000);
    return () => clearTimeout(timer);
  }, [success]);

  const loadSkills = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllSkills();
      setSkills(data);
      if (initialLoadRef.current) initialLoadRef.current = false;
      else onDataChanged?.();
    } catch {
      setError('Failed to load skills');
    } finally {
      setLoading(false);
    }
  };

  /* ── Derived data ── */

  const categories = useMemo(() => {
    const fromData = skills.map(skill => skill.category);
    return Array.from(new Set([...SKILL_CATEGORIES, ...fromData]));
  }, [skills]);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return skills.filter(skill => {
      const matchesCategory = categoryFilter === 'all' || skill.category === categoryFilter;
      const matchesSearch =
        query === '' ||
        skill.name.toLowerCase().includes(query) ||
        skill.category.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [skills, categoryFilter, searchQuery]);

  const grouped = useMemo(() => {
    const map = new Map<string, SkillItem[]>();
    for (const skill of filtered) {
      if (!map.has(skill.category)) map.set(skill.category, []);
      map.get(skill.category)!.push(skill);
    }
    return Array.from(map.entries());
  }, [filtered]);

  /* ── Modal helpers ── */

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      category: categoryFilter !== 'all' ? categoryFilter : SKILL_CATEGORIES[0],
    });
    setIconifyName('');
    setIconError(false);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (skill: SkillItem) => {
    setEditing(skill);
    setForm({
      category: categories.includes(skill.category) ? skill.category : 'custom',
      name: skill.name,
      proficiency: PROFICIENCY_LEVELS.includes(skill.proficiency as any)
        ? skill.proficiency
        : 'Intermediate',
      customCategory: categories.includes(skill.category) ? '' : skill.category,
      icon: skill.icon ?? '',
    });
    setIconifyName('');
    setIconError(false);
    setError(null);
    setModalOpen(true);
  };

  /* ── Icon editing ── */

  /** Icon preview: explicit value wins, otherwise the auto lookup by name. */
  const autoIcon = useMemo(() => getAutoIcon(form.name.trim()), [form.name]);
  const previewIcon = form.icon.trim() || autoIcon;

  const applyIconify = () => {
    const url = buildIconifyUrl(iconifyCollection, iconifyName);
    if (!url) {
      setError('Enter the Iconify icon name (e.g. python, react, postgresql)');
      return;
    }
    setIconError(false);
    setForm(prev => ({ ...prev, icon: url }));
  };

  const handleIconUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIconUploading(true);
    setError(null);

    try {
      const filePath = await uploadSkillIcon(file);
      setIconError(false);
      setForm(prev => ({ ...prev, icon: filePath }));
      setSuccess(`Uploaded icon ${filePath}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload icon');
    } finally {
      setIconUploading(false);
      if (iconFileInputRef.current) iconFileInputRef.current.value = '';
    }
  };

  const resolveCategory = () =>
    (form.category === 'custom' ? form.customCategory : form.category).trim();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const category = resolveCategory();
    if (!category) {
      setError('Please choose or enter a category');
      return;
    }
    if (!form.name.trim()) {
      setError('Skill name is required');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const payload = {
        category,
        name: form.name.trim(),
        proficiency: form.proficiency,
        icon: form.icon.trim(),
      };

      if (editing) {
        await updateSkill(editing.id, payload);
        setSuccess(`Updated "${payload.name}"`);
      } else {
        await createSkill(payload);
        setSuccess(`Added "${payload.name}" to ${category}`);
      }

      await loadSkills();
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save skill');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (skill: SkillItem) => {
    if (!confirm(`Delete "${skill.name}" from ${skill.category}?`)) return;

    setSaving(true);
    setError(null);
    try {
      await deleteSkill(skill.id);
      setSuccess(`Deleted "${skill.name}"`);
      await loadSkills();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete skill');
    } finally {
      setSaving(false);
    }
  };

  /**
   * Move a skill up/down within its category by swapping with the nearest
   * sibling (skills of the same category) in the flat list.
   */
  const handleMove = async (skill: SkillItem, direction: 'up' | 'down') => {
    const siblings = skills.filter(item => item.category === skill.category);
    const siblingIndex = siblings.findIndex(item => item.id === skill.id);
    const targetSibling = siblings[direction === 'up' ? siblingIndex - 1 : siblingIndex + 1];

    if (!targetSibling) return;

    const next = [...skills];
    const currentIndex = next.findIndex(item => item.id === skill.id);
    const targetIndex = next.findIndex(item => item.id === targetSibling.id);

    next[currentIndex] = targetSibling;
    next[targetIndex] = skill;

    setSkills(next);
    setError(null);

    try {
      const saved = await replaceSkills(next);
      setSkills(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reorder skills');
      await loadSkills();
    }
  };

  const handleImportClick = () => jsonFileInputRef.current?.click();

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setError(null);

    try {
      const result = await importJsonFile(file, 'skills');
      setSuccess(`Imported ${result.importedCount} skills`);
      await loadSkills();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import JSON');
    } finally {
      setImporting(false);
      if (jsonFileInputRef.current) jsonFileInputRef.current.value = '';
    }
  };

  const isCustomCategory = form.category === 'custom';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Content management</p>
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">Skills library</h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Manage skill categories, proficiency levels and ordering shown in the Skills section.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300">
            {filtered.length} of {skills.length} skills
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
            <Plus size={16} /> Add skill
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

      {/* Filters */}
      <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <label className="flex items-center gap-3 rounded-xl border border-gray-200 px-3 py-2 dark:border-gray-800 md:col-span-2">
            <Search size={16} className="text-gray-400" />
            <input
              type="text"
              placeholder="Search skills..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
            />
          </label>
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="rounded-xl border border-gray-200 bg-transparent px-3 py-2 text-sm outline-none dark:border-gray-800"
          >
            <option value="all">All categories</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
      </section>

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-gray-200 bg-white py-20 dark:border-gray-800 dark:bg-gray-900">
          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-gray-900 dark:border-white" />
        </div>
      ) : grouped.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">
          No skills match your filters yet.
        </div>
      ) : (
        <div className="space-y-5">
          {grouped.map(([category, items]) => (
            <section
              key={category}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <header className="flex items-center justify-between gap-3 border-b border-gray-200 px-4 py-3 dark:border-gray-800">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{category}</h3>
                <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                  {items.length}
                </span>
              </header>

              <ul className="divide-y divide-gray-200 dark:divide-gray-800">
                {items.map((skill) => {
                  const siblings = skills.filter(item => item.category === skill.category);
                  const position = siblings.findIndex(item => item.id === skill.id);
                  const icon = resolveSkillIcon(skill.icon, skill.name);

                  return (
                    <li key={skill.id} className="flex flex-wrap items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/60">
                      {icon ? (
                        <img
                          src={icon}
                          alt=""
                          className="h-6 w-6 flex-shrink-0 object-contain"
                          onError={(event) => { (event.target as HTMLImageElement).style.visibility = 'hidden'; }}
                        />
                      ) : (
                        <span className="h-6 w-6 flex-shrink-0 rounded-full bg-gray-100 dark:bg-gray-800" />
                      )}
                      <span className="min-w-[9rem] flex-1 text-sm font-medium text-gray-900 dark:text-white">{skill.name}</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${proficiencyStyles(skill.proficiency)}`}>
                        {skill.proficiency}
                      </span>

                      <div className="ml-auto inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleMove(skill, 'up')}
                          disabled={position === 0}
                          title="Move up"
                          className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100 disabled:opacity-30 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800"
                        >
                          <ArrowUp size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMove(skill, 'down')}
                          disabled={position === siblings.length - 1}
                          title="Move down"
                          className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100 disabled:opacity-30 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800"
                        >
                          <ArrowDown size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(skill)}
                          className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(skill)}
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
          ))}
        </div>
      )}

      {/* Create / Edit modal */}
      <AdminModal
        open={modalOpen}
        title={editing ? 'Edit skill' : 'Add skill'}
        subtitle={editing ? `Updating "${editing.name}"` : 'Add a new skill to the Skills section'}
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
              form="skill-form"
              disabled={saving}
              className="rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-black disabled:opacity-50 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
            >
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Add skill'}
            </button>
          </>
        }
      >
        <form id="skill-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-200">Skill name</label>
            <input
              type="text"
              value={form.name}
              onChange={(event) => setForm(prev => ({ ...prev, name: event.target.value }))}
              placeholder="e.g. React"
              className="w-full rounded-xl border border-gray-200 bg-transparent px-3 py-2.5 text-sm outline-none focus:border-gray-400 dark:border-gray-800 dark:focus:border-gray-600"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-200">Category</label>
            <select
              value={form.category}
              onChange={(event) => setForm(prev => ({ ...prev, category: event.target.value }))}
              className="w-full rounded-xl border border-gray-200 bg-transparent px-3 py-2.5 text-sm outline-none dark:border-gray-800"
            >
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
              <option value="custom">Custom category…</option>
            </select>
          </div>

          {isCustomCategory && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-200">New category name</label>
              <input
                type="text"
                value={form.customCategory}
                onChange={(event) => setForm(prev => ({ ...prev, customCategory: event.target.value }))}
                placeholder="e.g. Cloud & Infrastructure"
                className="w-full rounded-xl border border-gray-200 bg-transparent px-3 py-2.5 text-sm outline-none focus:border-gray-400 dark:border-gray-800 dark:focus:border-gray-600"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-200">Proficiency</label>
            <div className="flex gap-2">
              {PROFICIENCY_LEVELS.map(level => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, proficiency: level }))}
                  className={`flex-1 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                    form.proficiency === level
                      ? 'border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900'
                      : 'border-gray-200 text-gray-700 hover:bg-gray-100 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          {/* ── Icon ── */}
          <div className="rounded-xl border border-gray-200 p-3 dark:border-gray-800">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Icon</span>
              <span className="text-xs text-gray-400 dark:text-gray-500">
                {form.icon.trim()
                  ? 'Custom icon'
                  : autoIcon
                    ? 'Auto — detected from name'
                    : 'No icon found for this name'}
              </span>
            </div>

            <div className="mt-3 flex items-start gap-3">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950">
                {previewIcon && !iconError ? (
                  <img
                    key={previewIcon}
                    src={previewIcon}
                    alt=""
                    className="h-6 w-6 object-contain"
                    onError={() => setIconError(true)}
                  />
                ) : (
                  <ImageIcon size={18} className="text-gray-400" />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={form.icon}
                    onChange={(event) => {
                      setIconError(false);
                      setForm(prev => ({ ...prev, icon: event.target.value }));
                    }}
                    placeholder="https://api.iconify.design/devicon/python.svg  or  /Skills/logos/python.svg"
                    className="w-full rounded-xl border border-gray-200 bg-transparent px-3 py-2.5 text-sm outline-none focus:border-gray-400 dark:border-gray-800 dark:focus:border-gray-600"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setIconError(false);
                      setForm(prev => ({ ...prev, icon: '' }));
                    }}
                    title="Reset to the icon detected from the name"
                    className="flex-shrink-0 rounded-xl border border-gray-200 p-2.5 text-gray-500 transition hover:bg-gray-100 dark:border-gray-800 dark:text-gray-400 dark:hover:bg-gray-800"
                  >
                    <RotateCcw size={14} />
                  </button>
                </div>

                {/* Iconify helper */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                    <Link2 size={12} /> Iconify
                  </span>
                  <select
                    value={iconifyCollection}
                    onChange={(event) => setIconifyCollection(event.target.value)}
                    className="rounded-lg border border-gray-200 bg-transparent px-2 py-1.5 text-xs outline-none dark:border-gray-800"
                  >
                    {ICONIFY_COLLECTIONS.map(collection => (
                      <option key={collection} value={collection}>{collection}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={iconifyName}
                    onChange={(event) => setIconifyName(event.target.value)}
                    placeholder="python"
                    className="w-28 rounded-lg border border-gray-200 bg-transparent px-2 py-1.5 text-xs outline-none focus:border-gray-400 dark:border-gray-800 dark:focus:border-gray-600"
                  />
                  <button
                    type="button"
                    onClick={applyIconify}
                    className="rounded-lg bg-gray-900 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-black dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                  >
                    Use URL
                  </button>
                </div>

                {/* Upload */}
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={iconFileInputRef}
                    type="file"
                    accept=".svg,image/svg+xml,image/*"
                    className="hidden"
                    onChange={handleIconUpload}
                  />
                  <button
                    type="button"
                    onClick={() => iconFileInputRef.current?.click()}
                    disabled={iconUploading}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    <Upload size={12} /> {iconUploading ? 'Uploading…' : 'Upload SVG / image'}
                  </button>
                  <span className="text-xs text-gray-400 dark:text-gray-500">
                    Saved as <code>/Skills/logos/&lt;name&gt;.svg</code> (images become .webp, max 1 MB)
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
              Leave empty to keep the icon detected from the skill name (see{' '}
              <code>src/lib/utils/iconify.ts</code>). Icon names for Iconify can be found on{' '}
              <span className="font-medium">iconify.design</span>.
            </p>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};

export default SkillsManager;
