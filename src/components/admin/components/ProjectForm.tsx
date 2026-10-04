/**
 * Project Form Component
 * Tabbed editor for creating and editing projects
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, FileText, FolderOpen, GripVertical, Image as ImageIcon, Loader2, PlayCircle, RefreshCw, Save, Star, Trash2, Upload, X } from 'lucide-react';
import { Project, ProjectCategory, ProjectType, DifficultyLevel } from '../../../lib/types/Project_Section';
import {
  getProjectFolderImages,
  getProjectImageFolders,
  ProjectImageFolder,
} from '../../../lib/api/projectsAPI';
import { getCategoryMeta } from '../../../lib/data/projects/projectConfig';

interface ProjectFormProps {
  initialData?: Project;
  onSubmit: (data: Omit<Project, 'id'> | Partial<Project>) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
  mode: 'create' | 'edit';
  /** Categories already used by other projects, offered alongside the presets. */
  knownCategories?: string[];
}

type EditorTab = 'details' | 'media' | 'links' | 'advanced';
type GalleryItemStatus = 'ready' | 'uploading' | 'error';

interface GalleryItem {
  id: string;
  src: string;
  source: 'url' | 'upload';
  status: GalleryItemStatus;
  fileName?: string;
  error?: string;
}

const CATEGORY_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'web-dev', label: 'Web Development' },
  { value: 'machine-learning', label: 'Machine Learning' },
  { value: 'data-analyst', label: 'Data Analysis' },
];

/** Sentinel option value that reveals the "new category" input. */
const CATEGORY_CUSTOM = '__custom__';

/** "Data Engineering" → "data-engineering" */
const toCategorySlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

const PROJECT_TYPE_OPTIONS: Array<{ value: ProjectType; label: string }> = [
  { value: 'case-study', label: 'Case Study' },
  { value: 'client', label: 'Client Work' },
  { value: 'personal', label: 'Personal' },
  { value: 'Academic', label: 'Academic' },
  { value: 'Hackathon', label: 'Hackathon' },
];

const DIFFICULTY_OPTIONS: Array<{ value: DifficultyLevel; label: string }> = [
  { value: 1, label: '1 - Beginner' },
  { value: 2, label: '2 - Easy' },
  { value: 3, label: '3 - Medium' },
  { value: 4, label: '4 - Hard' },
  { value: 5, label: '5 - Expert' },
];

const TAB_ITEMS: Array<{ value: EditorTab; label: string; description: string }> = [
  { value: 'details', label: 'Details', description: 'Core project content' },
  { value: 'media', label: 'Images & Videos', description: 'Cover, gallery, and videos' },
  { value: 'links', label: 'Links & Documents', description: 'External and uploaded links' },
  { value: 'advanced', label: 'Advanced', description: 'Slug, metrics, and dates' },
];

const ERROR_PRIORITY = [
  'title',
  'description',
  'category',
  'image',
  'gallery',
  'videoInput',
  'github',
  'demo',
  'docs',
  'slug',
  'projectId',
  'impactScore',
  'difficulty',
  'createdAt',
  'completedAt',
] as const;

const TAB_BY_FIELD: Record<string, EditorTab> = {
  title: 'details',
  description: 'details',
  category: 'details',
  projectType: 'details',
  tags: 'details',
  image: 'media',
  gallery: 'media',
  videoInput: 'media',
  github: 'links',
  demo: 'links',
  docs: 'links',
  slug: 'advanced',
  projectId: 'advanced',
  impactScore: 'advanced',
  difficulty: 'advanced',
  createdAt: 'advanced',
  completedAt: 'advanced',
};

const isHttpUrl = (value: string) => /^https?:\/\//i.test(value.trim());

const isSafeFileValue = (value: string) => {
  const trimmed = value.trim();
  return (
    trimmed === '' ||
    isHttpUrl(trimmed) ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('../')
  );
};

const getFileNameFromPath = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return '';
  try {
    if (isHttpUrl(trimmed)) {
      const parsed = new URL(trimmed);
      return parsed.pathname.split('/').filter(Boolean).pop() || trimmed;
    }
  } catch {
    return trimmed.split('/').filter(Boolean).pop() || trimmed;
  }
  return trimmed.split('/').filter(Boolean).pop() || trimmed;
};

const resolveOpenableValue = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed || /^javascript:/i.test(trimmed) || /^data:/i.test(trimmed)) return null;
  if (isHttpUrl(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return `${window.location.origin}${trimmed}`;
  if (trimmed.startsWith('./') || trimmed.startsWith('../')) {
    return new URL(trimmed, `${window.location.origin}/`).toString();
  }
  return null;
};

const buildFormData = (source?: Project): Omit<Project, 'id'> => ({
  slug: source?.slug || '',
  title: source?.title || '',
  description: source?.description || '',
  category: source?.category || 'web-dev',
  tags: source?.tags || [],
  image: source?.image || '',
  images: source?.images || [],
  featured: source?.featured || false,
  links: source?.links || { github: '', demo: '', docs: '' },
  videos: source?.videos || [],
  impactScore: source?.impactScore || 10,
  projectType: source?.projectType || 'personal',
  difficulty: source?.difficulty || 3,
  createdAt: source?.createdAt || new Date().toISOString().split('T')[0],
  completedAt: source?.completedAt || null,
});

const buildGalleryItems = (images: string[] = []): GalleryItem[] =>
  images.map((src) => ({
    id: `gallery-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    src,
    source: 'url',
    status: 'ready',
  }));

const buildGalleryDrafts = (items: GalleryItem[]) =>
  items.reduce<Record<string, string>>((drafts, item, index) => {
    drafts[item.id] = String(index + 1);
    return drafts;
  }, {});

const nextGalleryId = () => `gallery-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export const ProjectForm: React.FC<ProjectFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  loading = false,
  mode = 'create',
  knownCategories = [],
}) => {
  const initialGalleryItems = buildGalleryItems(initialData?.images || []);

  const formRef = useRef<HTMLFormElement>(null);
  const coverUploadRef = useRef<HTMLInputElement>(null);
  const galleryAddRef = useRef<HTMLInputElement>(null);
  const galleryReplaceRef = useRef<HTMLInputElement>(null);
  const documentUploadRef = useRef<HTMLInputElement>(null);
  const galleryReplaceTargetRef = useRef<string | null>(null);
  const pendingFocusFieldRef = useRef<string | null>(null);
  const hydrationKeyRef = useRef<string | null>(null);

  const [activeTab, setActiveTab] = useState<EditorTab>('details');
  const [formData, setFormData] = useState<Omit<Project, 'id'>>(buildFormData(initialData));
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(initialGalleryItems);
  const [galleryDrafts, setGalleryDrafts] = useState<Record<string, string>>(buildGalleryDrafts(initialGalleryItems));
  const [galleryErrors, setGalleryErrors] = useState<Record<string, string>>({});
  const [galleryUploadErrors, setGalleryUploadErrors] = useState<Record<string, string>>({});
  const [coverPreviewError, setCoverPreviewError] = useState(false);
  const [coverUploadError, setCoverUploadError] = useState('');
  const [docMode, setDocMode] = useState<'url' | 'upload'>(
    initialData?.links?.docs && !isHttpUrl(initialData.links.docs) ? 'upload' : 'url',
  );
  const [docUploadError, setDocUploadError] = useState('');
  const [docFileLabel, setDocFileLabel] = useState(getFileNameFromPath(initialData?.links?.docs || ''));
  const [manualProjectId, setManualProjectId] = useState(initialData?.id || '');
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [slugTouched, setSlugTouched] = useState(Boolean(initialData?.slug));
  const [tagInput, setTagInput] = useState('');
  const [imageInput, setImageInput] = useState('');
  const [videoInput, setVideoInput] = useState('');
  const [videoEditingIndex, setVideoEditingIndex] = useState<number | null>(null);
  const [videoEditingValue, setVideoEditingValue] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pendingUploads, setPendingUploads] = useState(0);
  const [submitError, setSubmitError] = useState('');
  const [draggedGalleryId, setDraggedGalleryId] = useState<string | null>(null);
  const [previewBrokenIds, setPreviewBrokenIds] = useState<Record<string, boolean>>({});

  // Image browser — reuse files already stored under public/Projects/<folder>/images/
  const [pickerFolders, setPickerFolders] = useState<ProjectImageFolder[]>([]);
  const [pickerFolder, setPickerFolder] = useState('');
  const [pickerImages, setPickerImages] = useState<string[]>([]);
  const [pickerSelected, setPickerSelected] = useState<string[]>([]);
  const [pickerLoading, setPickerLoading] = useState(false);
  const [pickerError, setPickerError] = useState('');
  const [pickerLoaded, setPickerLoaded] = useState(false);

  /** Folder the current project writes to (id.slug). */
  const projectFolderName = `${manualProjectId || 'temp'}.${formData.slug || 'new-project'}`;

  const categoryIsCustom =
    !CATEGORY_OPTIONS.some(option => option.value === formData.category) &&
    (customCategoryInput !== '' || formData.category === '');

  /** Presets first, then any category already used by another project. */
  const categoryOptions = useMemo(() => {
    const extra = knownCategories.filter(
      key => key && !CATEGORY_OPTIONS.some(option => option.value === key),
    );

    return [
      ...CATEGORY_OPTIONS,
      ...extra.map(key => ({ value: key, label: getCategoryMeta(key).label })),
    ];
  }, [knownCategories]);

  const statusLabel = useMemo(() => {
    if (saving) return 'Saving...';
    if (pendingUploads > 0) return `Uploading ${pendingUploads} file${pendingUploads === 1 ? '' : 's'}...`;
    if (dirty) return 'Unsaved changes';
    return 'Saved';
  }, [dirty, pendingUploads, saving]);

  const syncGalleryState = (nextItems: GalleryItem[], markDirty = true) => {
    setGalleryItems(nextItems);
    setGalleryDrafts(buildGalleryDrafts(nextItems));
    setFormData(prev => ({
      ...prev,
      images: nextItems.filter(item => item.status === 'ready').map(item => item.src),
    }));
    if (markDirty) setDirty(true);
  };

  const updateGalleryState = (
    updater: (current: GalleryItem[]) => GalleryItem[],
    options?: { markDirty?: boolean },
  ) => {
    setGalleryItems(current => {
      const next = updater(current);
      setGalleryDrafts(buildGalleryDrafts(next));
      setFormData(prev => ({
        ...prev,
        images: next.filter(item => item.status === 'ready').map(item => item.src),
      }));
      if (options?.markDirty !== false) setDirty(true);
      return next;
    });
  };

  useEffect(() => {
    const sourceKey = `${mode}:${initialData?.id || 'new'}`;
    if (hydrationKeyRef.current === sourceKey) return;
    hydrationKeyRef.current = sourceKey;

    setFormData(buildFormData(initialData));
    const nextGallery = buildGalleryItems(initialData?.images || []);
    setGalleryItems(nextGallery);
    setGalleryDrafts(buildGalleryDrafts(nextGallery));
    setGalleryErrors({});
    setGalleryUploadErrors({});
    setGalleryUploadErrors({});
    setPreviewBrokenIds({});
    setCoverPreviewError(false);
    setCoverUploadError('');
    setDocUploadError('');
    setDocMode(initialData?.links?.docs && !isHttpUrl(initialData.links.docs) ? 'upload' : 'url');
    setDocFileLabel(getFileNameFromPath(initialData?.links?.docs || ''));
    setManualProjectId(initialData?.id || '');
    setCustomCategoryInput('');
    setSlugTouched(Boolean(initialData?.slug));
    setTagInput('');
    setImageInput('');
    setVideoInput('');
    setVideoEditingIndex(null);
    setVideoEditingValue('');
    setErrors({});
    setDirty(false);
    setSaving(false);
    setPendingUploads(0);
    setSubmitError('');
    setActiveTab('details');
    pendingFocusFieldRef.current = null;
  }, [initialData?.id, initialData?.slug, mode]);

  useEffect(() => {
    if (mode === 'create' && formData.title && !slugTouched) {
      const slug = formData.title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
      setFormData(prev => ({ ...prev, slug }));
    }
  }, [formData.title, mode, slugTouched]);

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirty && !saving && pendingUploads === 0) return;
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty, pendingUploads, saving]);

  useEffect(() => {
    const field = pendingFocusFieldRef.current;
    if (!field) return;
    const fieldTab = TAB_BY_FIELD[field] || activeTab;
    if (fieldTab !== activeTab) return;
    const element = formRef.current?.querySelector<HTMLElement>(`[data-field="${field}"]`);
    if (element) {
      element.focus();
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      pendingFocusFieldRef.current = null;
    }
  }, [activeTab, errors]);

  const uploadFile = async (file: File, fileType: 'image' | 'gallery' | 'documentation') => {
    setPendingUploads(current => current + 1);
    try {
      const uploadFormData = new FormData();
      uploadFormData.append('file', file);
      uploadFormData.append('projectId', manualProjectId || 'temp');
      uploadFormData.append('slug', formData.slug || 'new-project');
      uploadFormData.append('fileType', fileType);

      let response: Response;
      try {
        response = await fetch('/api/upload', {
          method: 'POST',
          body: uploadFormData,
        });
      } catch {
        // Network-level failure: server down, connection closed, or the request
        // was aborted (e.g. a large file hitting the server's request timeout).
        const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
        throw new Error(
          fileType === 'documentation'
            ? `Upload failed for "${file.name}" (${sizeMb} MB). The server closed the connection — make sure it is running and try a smaller file if this repeats.`
            : `Upload failed for "${file.name}". Make sure the API server is running, then try again.`,
        );
      }

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error || `Upload failed (${response.status})`);
      }

      const result = await response.json();
      return result.filePath as string;
    } finally {
      setPendingUploads(current => Math.max(0, current - 1));
    }
  };

  const markDirty = () => setDirty(true);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;

    if (name === 'slug') setSlugTouched(true);
    if (name === 'createdAt' || name === 'completedAt') {
      setFormData(prev => ({ ...prev, [name]: value || null }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'number' ? (value === '' ? Number.NaN : Number(value)) : value,
      }));
    }

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }

    markDirty();
  };

  const handleCheckChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: checked }));
    markDirty();
  };

  const handleLinkChange = (field: 'github' | 'demo' | 'docs', value: string) => {
    setFormData(prev => ({
      ...prev,
      links: {
        ...prev.links,
        [field]: value,
      },
    }));
    if (field === 'docs') {
      setDocMode('url');
      setDocUploadError('');
    }
    markDirty();
  };

  const addTag = () => {
    const value = tagInput.trim();
    if (!value) return;
    setFormData(prev => ({
      ...prev,
      tags: [...new Set([...prev.tags, value])],
    }));
    setTagInput('');
    markDirty();
  };

  const removeTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(item => item !== tag),
    }));
    markDirty();
  };

  const addGalleryUrl = () => {
    const value = imageInput.trim();
    if (!value) return;
    if (!isSafeFileValue(value)) {
      setGalleryErrors(prev => ({ ...prev, gallery: 'Use an http(s) URL or a same-origin path for gallery images.' }));
      return;
    }

    setGalleryErrors(prev => ({ ...prev, gallery: '' }));
    updateGalleryState(current => [
      ...current,
      {
        id: nextGalleryId(),
        src: value,
        source: 'url',
        status: 'ready',
        fileName: getFileNameFromPath(value),
      },
    ]);
    setImageInput('');
  };

  const removeGalleryItem = (itemId: string) => {
    updateGalleryState(current => current.filter(item => item.id !== itemId));
    setGalleryErrors(prev => ({ ...prev, gallery: '' }));
    setGalleryUploadErrors(prev => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
    setPreviewBrokenIds(prev => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  };

  const replaceGalleryItem = async (itemId: string, file: File) => {
    setGalleryUploadErrors(prev => ({ ...prev, [itemId]: '' }));
    try {
      const filePath = await uploadFile(file, 'gallery');
      updateGalleryState(current =>
        current.map(item =>
          item.id === itemId
            ? {
                ...item,
                src: filePath,
                source: 'upload',
                status: 'ready',
                fileName: file.name,
                error: undefined,
              }
            : item,
        ),
      );
      markDirty();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to replace image';
      setGalleryUploadErrors(prev => ({ ...prev, [itemId]: message }));
      updateGalleryState(current =>
        current.map(item =>
          item.id === itemId
            ? {
                ...item,
                status: 'error',
                error: message,
              }
            : item,
        ),
        { markDirty: false },
      );
    }
  };

  const moveGalleryItem = (itemId: string, direction: -1 | 1) => {
    updateGalleryState(current => {
      const index = current.findIndex(item => item.id === itemId);
      if (index < 0) return current;
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= current.length) return current;
      const next = [...current];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
  };

  const moveImageToRank = (itemId: string, rank: number) => {
    updateGalleryState(current => {
      const index = current.findIndex(item => item.id === itemId);
      if (index < 0) return current;

      const safeRank = Math.trunc(rank);
      if (Number.isNaN(safeRank) || safeRank < 1 || safeRank > current.length) {
        return current;
      }

      const targetIndex = safeRank - 1;
      if (targetIndex === index) return current;

      const next = [...current];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
  };

  const commitGalleryRank = (itemId: string) => {
    const rawValue = galleryDrafts[itemId];
    const parsed = Number(rawValue);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > galleryItems.length) {
      setGalleryErrors(prev => ({ ...prev, [itemId]: `Enter a position between 1 and ${galleryItems.length}` }));
      return;
    }

    setGalleryErrors(prev => ({ ...prev, [itemId]: '' }));
    moveImageToRank(itemId, parsed);
  };

  const addGalleryFiles = async (files: File[]) => {
    for (const file of files) {
      const placeholderId = nextGalleryId();
      updateGalleryState(current => [
        ...current,
        {
          id: placeholderId,
          src: '',
          source: 'upload',
          status: 'uploading',
          fileName: file.name,
        },
      ]);

      try {
        const filePath = await uploadFile(file, 'gallery');
        updateGalleryState(current =>
          current.map(item =>
            item.id === placeholderId
              ? {
                  ...item,
                  src: filePath,
                  status: 'ready',
                  fileName: file.name,
                  error: undefined,
                }
              : item,
          ),
        );
      } catch (error) {
        const message = error instanceof Error ? error.message : `Failed to upload ${file.name}`;
        setGalleryUploadErrors(prev => ({ ...prev, [placeholderId]: message }));
        updateGalleryState(current =>
          current.map(item =>
            item.id === placeholderId
              ? {
                  ...item,
                  status: 'error',
                  error: message,
                }
              : item,
          ),
          { markDirty: false },
        );
      }
    }
  };

  const handleCoverUpload = async (file: File) => {
    setCoverUploadError('');
    try {
      const filePath = await uploadFile(file, 'image');
      setFormData(prev => ({ ...prev, image: filePath }));
      setCoverPreviewError(false);
      markDirty();
    } catch (error) {
      setCoverUploadError(error instanceof Error ? error.message : 'Failed to upload cover image');
    }
  };

  /* ── Image browser ── */

  const loadPickerImages = async (folder: string) => {
    if (!folder) return;
    setPickerLoading(true);
    setPickerError('');
    setPickerSelected([]);
    try {
      setPickerImages(await getProjectFolderImages(folder));
    } catch (error) {
      setPickerImages([]);
      setPickerError(error instanceof Error ? error.message : 'Failed to load images');
    } finally {
      setPickerLoading(false);
    }
  };

  const loadPickerFolders = async () => {
    setPickerLoading(true);
    setPickerError('');
    try {
      const folders = await getProjectImageFolders();
      setPickerFolders(folders);
      setPickerLoaded(true);

      const expected = projectFolderName;
      const preferred =
        (pickerFolder && folders.some(f => f.folder === pickerFolder) ? pickerFolder : '') ||
        (folders.some(f => f.folder === expected) ? expected : '') ||
        folders[0]?.folder ||
        '';

      setPickerFolder(preferred);
      if (preferred) {
        setPickerImages(await getProjectFolderImages(preferred));
      } else {
        setPickerImages([]);
      }
    } catch (error) {
      setPickerError(error instanceof Error ? error.message : 'Failed to load project images');
    } finally {
      setPickerLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab !== 'media' || pickerLoaded || pickerLoading) return;
    loadPickerFolders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, pickerLoaded]);

  const togglePickerImage = (path: string) =>
    setPickerSelected(prev =>
      prev.includes(path) ? prev.filter(item => item !== path) : [...prev, path],
    );

  const usePickerImageAsCover = (path: string) => {
    setCoverPreviewError(false);
    setFormData(prev => ({ ...prev, image: path }));
    markDirty();
  };

  const addPickerSelectionToGallery = () => {
    if (pickerSelected.length === 0) return;

    const existing = new Set(galleryItems.map(item => item.src));
    const additions = pickerSelected
      .filter(path => !existing.has(path))
      .map(path => ({
        id: nextGalleryId(),
        src: path,
        source: 'url' as const,
        status: 'ready' as const,
        fileName: getFileNameFromPath(path),
      }));

    if (additions.length === 0) {
      setGalleryErrors(prev => ({ ...prev, gallery: 'Those images are already in the gallery.' }));
      return;
    }

    setGalleryErrors(prev => ({ ...prev, gallery: '' }));
    updateGalleryState(current => [...current, ...additions]);
    setPickerSelected([]);
  };

  const handleDocumentUpload = async (file: File) => {
    setDocUploadError('');
    try {
      const filePath = await uploadFile(file, 'documentation');
      setFormData(prev => ({
        ...prev,
        links: {
          ...prev.links,
          docs: filePath,
        },
      }));
      setDocFileLabel(file.name);
      setDocMode('upload');
      markDirty();
    } catch (error) {
      setDocUploadError(error instanceof Error ? error.message : 'Failed to upload document');
    }
  };

  const validateForm = () => {
    const nextErrors: Record<string, string> = {};

    if (!formData.title.trim()) nextErrors.title = 'Title is required.';
    if (!formData.description.trim()) nextErrors.description = 'Description is required.';
    if (!formData.category.trim()) nextErrors.category = 'Choose a category or type a new one.';
    if (!formData.image.trim()) {
      nextErrors.image = 'Cover image is required.';
    } else if (!isSafeFileValue(formData.image)) {
      nextErrors.image = 'Use an http(s) URL or a same-origin path for the cover image.';
    }

    if (mode === 'create' && !manualProjectId.trim()) {
      nextErrors.projectId = 'Project ID is required for new projects.';
    }

    if (!Number.isFinite(formData.impactScore) || formData.impactScore < 1 || formData.impactScore > 20) {
      nextErrors.impactScore = 'Impact score must be a number between 1 and 20.';
    }

    if (!Number.isFinite(formData.difficulty) || formData.difficulty < 1 || formData.difficulty > 5) {
      nextErrors.difficulty = 'Difficulty must be a number between 1 and 5.';
    }

    if (formData.links?.github && !isHttpUrl(formData.links.github)) {
      nextErrors.github = 'GitHub links must use http(s).';
    }

    if (formData.links?.demo && !isHttpUrl(formData.links.demo)) {
      nextErrors.demo = 'Demo links must use http(s).';
    }

    if (formData.links?.docs && !isSafeFileValue(formData.links.docs)) {
      nextErrors.docs = 'Documentation must be an http(s) URL or a same-origin file path.';
    }

    if (!isSafeFileValue(formData.image)) {
      nextErrors.image = 'Use an http(s) URL or a same-origin path for the cover image.';
    }

    setErrors(nextErrors);
    return nextErrors;
  };

  const firstErrorField = useMemo(() => {
    for (const key of ERROR_PRIORITY) {
      if (errors[key]) return key;
    }
    for (const [key, value] of Object.entries(errors)) {
      if (value) return key;
    }
    return '';
  }, [errors]);

  useEffect(() => {
    if (!firstErrorField) return;
    const fieldTab = TAB_BY_FIELD[firstErrorField] || 'details';
    if (fieldTab !== activeTab) {
      setActiveTab(fieldTab);
      pendingFocusFieldRef.current = firstErrorField;
      return;
    }

    const element = formRef.current?.querySelector<HTMLElement>(`[data-field="${firstErrorField}"]`);
    if (element) {
      element.focus();
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      pendingFocusFieldRef.current = null;
    }
  }, [activeTab, firstErrorField]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitError('');

    if (pendingUploads > 0) {
      setSubmitError('Please wait for uploads to finish before saving.');
      return;
    }

    const nextErrors = validateForm();
    const firstField = ERROR_PRIORITY.find(key => nextErrors[key]) || Object.keys(nextErrors).find(key => nextErrors[key]) || '';

    if (firstField) {
      const fieldTab = TAB_BY_FIELD[firstField] || 'details';
      setActiveTab(fieldTab);
      pendingFocusFieldRef.current = firstField;
      return;
    }

    setSaving(true);
    try {
      const payload = mode === 'create' && manualProjectId.trim()
        ? ({ ...formData, id: manualProjectId.trim() } as Partial<Project>)
        : formData;

      await onSubmit(payload);
      setDirty(false);
      setSubmitError('');
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if ((dirty || pendingUploads > 0 || saving) && !window.confirm('Discard unsaved changes?')) {
      return;
    }
    onCancel();
  };

  const handleOpenValue = (value?: string) => {
    if (!value) return;
    const resolved = resolveOpenableValue(value);
    if (resolved) window.open(resolved, '_blank', 'noopener,noreferrer');
  };

  const handleGalleryItemPreview = (value: string) => {
    const resolved = resolveOpenableValue(value);
    if (resolved) window.open(resolved, '_blank', 'noopener,noreferrer');
  };

  const handleDocModeSwitch = (nextMode: 'url' | 'upload') => {
    setDocMode(nextMode);
    setDocUploadError('');
    markDirty();
  };

  const handleVideoAdd = () => {
    const value = videoInput.trim();
    if (!value) return;
    if (!isHttpUrl(value)) {
      setErrors(prev => ({ ...prev, videoInput: 'Video links must use http(s).' }));
      return;
    }

    setErrors(prev => ({ ...prev, videoInput: '' }));
    setFormData(prev => ({
      ...prev,
      videos: [...(prev.videos || []), value],
    }));
    setVideoInput('');
    markDirty();
  };

  const handleVideoSave = (index: number) => {
    const value = videoEditingValue.trim();
    if (!value || !isHttpUrl(value)) {
      setErrors(prev => ({ ...prev, videoInput: 'Video links must use http(s).' }));
      return;
    }

    setErrors(prev => ({ ...prev, videoInput: '' }));
    setFormData(prev => ({
      ...prev,
      videos: prev.videos?.map((video, currentIndex) => (currentIndex === index ? value : video)) || [],
    }));
    setVideoEditingIndex(null);
    setVideoEditingValue('');
    markDirty();
  };

  const handleDocClear = () => {
    setFormData(prev => ({
      ...prev,
      links: {
        ...prev.links,
        docs: '',
      },
    }));
    setDocMode('url');
    setDocFileLabel('');
    setDocUploadError('');
    markDirty();
  };

  const sharedStatus = (
    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
      {saving ? <Loader2 size={16} className="animate-spin" /> : dirty ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
      <span>{statusLabel}</span>
    </div>
  );

  const renderActionRow = () => (
    <div className="sticky bottom-0 z-20 mt-6 border-t border-gray-200 bg-white/95 px-4 py-4 backdrop-blur dark:border-gray-800 dark:bg-gray-900/95">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 text-sm text-gray-600 dark:text-gray-300">
          {sharedStatus}
          {submitError && <p className="text-sm text-red-600 dark:text-red-400">{submitError}</p>}
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleCancel}
            className="rounded-xl border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || pendingUploads > 0}
            className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {saving ? 'Saving...' : pendingUploads > 0 ? 'Wait for uploads' : 'Save Project'}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:p-5">
        <div className="flex flex-col gap-4 border-b border-gray-200 pb-4 dark:border-gray-800 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Project editor</p>
            <h2 className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">
              {mode === 'create' ? 'Create New Project' : 'Edit Project'}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-gray-600 dark:text-gray-400">
              Update the project details, media, links, and advanced metadata from one compact workspace.
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-600 dark:border-gray-800 dark:text-gray-300">
            {sharedStatus}
          </div>
        </div>

        {submitError && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-200">
            {submitError}
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          {TAB_ITEMS.map(tab => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              className={`rounded-full border px-4 py-2 text-left transition ${activeTab === tab.value ? 'border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900' : 'border-gray-200 bg-transparent text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800'}`}
            >
              <div className="text-sm font-medium">{tab.label}</div>
              <div className="text-xs opacity-70">{tab.description}</div>
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-6">
          {activeTab === 'details' && (
            <section className="grid gap-6 rounded-2xl border border-gray-200 bg-gray-50/80 p-4 dark:border-gray-800 dark:bg-gray-800/50 xl:grid-cols-[minmax(0,1fr)_18rem] md:p-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Title *</label>
                  <input
                    id="title"
                    data-field="title"
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Project title"
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:focus:ring-white/20 ${errors.title ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} bg-white dark:bg-gray-900 dark:text-white`}
                  />
                  {errors.title && <p className="text-sm text-red-600 dark:text-red-400">{errors.title}</p>}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description *</label>
                  <textarea
                    id="description"
                    data-field="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={6}
                    placeholder="Describe the project, context, and outcomes"
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:focus:ring-white/20 ${errors.description ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} bg-white dark:bg-gray-900 dark:text-white`}
                  />
                  {errors.description ? (
                    <p className="text-sm text-red-600 dark:text-red-400">{errors.description}</p>
                  ) : (
                    <p className="text-xs text-gray-500 dark:text-gray-400">Use plain text or markdown-style content for the project detail page.</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
                  <select
                    id="category"
                    data-field="category"
                    name="category"
                    value={categoryIsCustom ? CATEGORY_CUSTOM : formData.category}
                    onChange={e => {
                      const value = e.target.value;
                      if (value === CATEGORY_CUSTOM) {
                        setCustomCategoryInput('');
                        setFormData(prev => ({ ...prev, category: '' }));
                      } else {
                        setCustomCategoryInput('');
                        setFormData(prev => ({ ...prev, category: value }));
                      }
                      setErrors(prev => ({ ...prev, category: '' }));
                      markDirty();
                    }}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-white/20"
                  >
                    {categoryOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                    <option value={CATEGORY_CUSTOM}>+ New category…</option>
                  </select>

                  {categoryIsCustom && (
                    <input
                      type="text"
                      value={customCategoryInput}
                      onChange={e => {
                        const raw = e.target.value;
                        setCustomCategoryInput(raw);
                        setFormData(prev => ({ ...prev, category: toCategorySlug(raw) }));
                        setErrors(prev => ({ ...prev, category: '' }));
                        markDirty();
                      }}
                      placeholder="e.g. Data Engineering"
                      className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-white/20"
                    />
                  )}

                  {formData.category && (
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Saved as <code className="rounded bg-gray-100 px-1.5 py-0.5 dark:bg-gray-950">{formData.category}</code>
                      {categoryIsCustom && !customCategoryInput.trim() ? ' — type a name above.' : ''}
                    </p>
                  )}
                  {errors.category && <p className="text-sm text-red-600 dark:text-red-400">{errors.category}</p>}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label htmlFor="projectType" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Project type</label>
                  <select
                    id="projectType"
                    data-field="projectType"
                    name="projectType"
                    value={formData.projectType}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-white/20"
                  >
                    {PROJECT_TYPE_OPTIONS.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <div className="flex items-center justify-between gap-3">
                    <label htmlFor="tag-input" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Tags</label>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Press Enter or click Add</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      id="tag-input"
                      type="text"
                      value={tagInput}
                      onChange={e => setTagInput(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addTag();
                        }
                      }}
                      placeholder="Add a tag"
                      className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-white/20"
                    />
                    <button
                      type="button"
                      onClick={addTag}
                      className="rounded-xl border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.length === 0 ? (
                      <p className="text-sm text-gray-500 dark:text-gray-400">No tags added yet.</p>
                    ) : (
                      formData.tags.map(tag => (
                        <span key={tag} className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200">
                          {tag}
                          <button
                            type="button"
                            onClick={() => removeTag(tag)}
                            className="rounded-full p-1 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-white"
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-4 rounded-3xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Highlight</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">Feature a project to surface it first in the portfolio.</p>
                <div className="space-y-3">
                  <label className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 px-3 py-3 dark:border-gray-800">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">Featured</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Highlight this project.</p>
                    </div>
                    <input
                      type="checkbox"
                      name="featured"
                      checked={formData.featured}
                      onChange={handleCheckChange}
                      className="h-4 w-4 rounded border-gray-300 text-gray-900 focus:ring-gray-500 dark:border-gray-700"
                    />
                  </label>
                </div>
              </div>
            </section>
          )}

            {activeTab === 'media' && (
              <section className="space-y-6 rounded-2xl border border-gray-200 bg-gray-50/80 p-4 dark:border-gray-800 dark:bg-gray-800/50 md:p-5">
                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
                  <div className="space-y-6">
                  <div className="space-y-4 rounded-3xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-3 py-1 text-xs font-medium text-gray-500 dark:border-gray-800 dark:text-gray-400">
                          <ImageIcon size={13} /> Cover image
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Primary visual</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Keep the cover separate from the gallery and use it as the main project preview.</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenValue(formData.image)}
                          disabled={!formData.image}
                          className="rounded-full border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                        >
                          Preview
                        </button>
                        <button
                          type="button"
                          onClick={() => coverUploadRef.current?.click()}
                          className="rounded-full bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-black dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                        >
                          {formData.image ? 'Replace' : 'Upload'}
                        </button>
                      </div>
                    </div>

                    <div className="overflow-hidden rounded-3xl border border-gray-200 bg-gray-100 shadow-inner dark:border-gray-800 dark:bg-gray-950">
                      {formData.image && !coverPreviewError ? (
                        <button type="button" onClick={() => handleOpenValue(formData.image)} className="group block w-full">
                          <img
                            src={formData.image}
                            alt={formData.title || 'Cover preview'}
                            onError={() => setCoverPreviewError(true)}
                            className="h-72 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </button>
                      ) : (
                        <div className="flex h-72 items-center justify-center px-6 text-center text-sm text-gray-500 dark:text-gray-400">
                          <div className="space-y-3">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-200 text-gray-500 dark:bg-gray-800 dark:text-gray-300">
                              <ImageIcon size={22} />
                            </div>
                            <p>{formData.image ? 'Cover preview unavailable.' : 'Add a cover image to create the main visual.'}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                      <div className="space-y-2">
                        <label htmlFor="image" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Cover image URL *</label>
                        <input
                          id="image"
                          data-field="image"
                          type="text"
                          name="image"
                          value={formData.image}
                          onChange={e => {
                            setCoverPreviewError(false);
                            handleChange(e);
                          }}
                          placeholder="/Projects/image.webp or https://..."
                          className={`w-full rounded-2xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:focus:ring-white/20 ${errors.image ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} bg-white dark:bg-gray-900 dark:text-white`}
                        />
                        {errors.image ? <p className="text-sm text-red-600 dark:text-red-400">{errors.image}</p> : <p className="text-xs text-gray-500 dark:text-gray-400">Use an uploaded asset path or a safe http(s) URL.</p>}
                      </div>
                      <div className="flex items-end gap-2">
                        <input
                          ref={coverUploadRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async e => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            await handleCoverUpload(file);
                            e.target.value = '';
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => coverUploadRef.current?.click()}
                          className="rounded-2xl border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                        >
                          Upload file
                        </button>
                      </div>
                    </div>

                    {coverUploadError && <p className="text-sm text-red-600 dark:text-red-400">{coverUploadError}</p>}
                  </div>

                  <div className="space-y-4 rounded-3xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-3 py-1 text-xs font-medium text-gray-500 dark:border-gray-800 dark:text-gray-400">
                          <PlayCircle size={13} /> Video links
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Video list</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Add readable video links and manage them independently from images.</p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={videoInput}
                        onChange={e => setVideoInput(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleVideoAdd();
                          }
                        }}
                        placeholder="https://..."
                        className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-white/20"
                      />
                      <button
                        type="button"
                        onClick={handleVideoAdd}
                        className="rounded-2xl border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                      >
                        Add
                      </button>
                    </div>
                    {errors.videoInput && <p className="text-sm text-red-600 dark:text-red-400">{errors.videoInput}</p>}

                    <div className="space-y-3">
                      {(!formData.videos || formData.videos.length === 0) && (
                        <div className="rounded-2xl border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
                          No video links yet.
                        </div>
                      )}

                      {formData.videos?.map((video, index) => {
                        const editing = videoEditingIndex === index;
                        return (
                          <div key={`${video}-${index}`} className="rounded-2xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-950">
                            {editing ? (
                              <div className="space-y-3">
                                <input
                                  type="url"
                                  value={videoEditingValue}
                                  onChange={e => setVideoEditingValue(e.target.value)}
                                  className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-white/20"
                                />
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleVideoSave(index)}
                                    className="rounded-2xl bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-black dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setVideoEditingIndex(null);
                                      setVideoEditingValue('');
                                    }}
                                    className="rounded-2xl border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-medium text-gray-900 dark:text-white">{video}</p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400">Video link {index + 1}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setVideoEditingIndex(index);
                                      setVideoEditingValue(video);
                                    }}
                                    className="rounded-xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-white dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenValue(video)}
                                    className="rounded-xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-white dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900"
                                  >
                                    Open
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setFormData(prev => ({
                                        ...prev,
                                        videos: prev.videos?.filter((_, currentIndex) => currentIndex !== index) || [],
                                      }));
                                      markDirty();
                                    }}
                                    className="rounded-xl border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-900/20"
                                  >
                                    Remove
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  </div>

                  <div className="space-y-6">
                  <div className="space-y-4 rounded-3xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-3 py-1 text-xs font-medium text-gray-500 dark:border-gray-800 dark:text-gray-400">
                          <GripVertical size={13} /> Gallery
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Gallery order</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Use the larger space below to manage image order more comfortably.</p>
                      </div>
                      <input
                        ref={galleryAddRef}
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={async e => {
                          const files = Array.from(e.target.files || []);
                          if (files.length > 0) {
                            await addGalleryFiles(files);
                          }
                          e.target.value = '';
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => galleryAddRef.current?.click()}
                        className="rounded-full border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                      >
                        Upload images
                      </button>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={imageInput}
                        onChange={e => setImageInput(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addGalleryUrl();
                          }
                        }}
                        placeholder="Paste image URL"
                        className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-white/20"
                      />
                      <button
                        type="button"
                        onClick={addGalleryUrl}
                        className="rounded-2xl border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                      >
                        Add
                      </button>
                    </div>
                    {galleryErrors.gallery && <p className="text-sm text-red-600 dark:text-red-400">{galleryErrors.gallery}</p>}

                    <input
                      ref={galleryReplaceRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async e => {
                        const file = e.target.files?.[0];
                        const targetId = galleryReplaceTargetRef.current;
                        if (file && targetId) {
                          await replaceGalleryItem(targetId, file);
                        }
                        galleryReplaceTargetRef.current = null;
                        e.target.value = '';
                      }}
                    />

                    {galleryItems.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-gray-300 px-4 py-10 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
                        No gallery images yet. Add URLs or upload files to build the gallery.
                      </div>
                    ) : (
                      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                        {galleryItems.map((item, index) => {
                          const position = index + 1;
                          const previewBroken = previewBrokenIds[item.id];
                          const positionError = galleryErrors[item.id];
                          const uploadError = galleryUploadErrors[item.id];
                          const displayFileName = item.fileName || getFileNameFromPath(item.src);

                          return (
                            <div
                              key={item.id}
                              draggable
                              onDragStart={() => setDraggedGalleryId(item.id)}
                              onDragOver={event => event.preventDefault()}
                              onDrop={() => {
                                if (!draggedGalleryId || draggedGalleryId === item.id) return;
                                updateGalleryState(current => {
                                  const fromIndex = current.findIndex(entry => entry.id === draggedGalleryId);
                                  const toIndex = current.findIndex(entry => entry.id === item.id);
                                  if (fromIndex < 0 || toIndex < 0) return current;
                                  const next = [...current];
                                  const [moved] = next.splice(fromIndex, 1);
                                  next.splice(toIndex, 0, moved);
                                  return next;
                                });
                                setDraggedGalleryId(null);
                              }}
                              className="group space-y-3 rounded-3xl border border-gray-200 bg-gray-50 p-3 transition hover:border-gray-300 hover:shadow-sm dark:border-gray-800 dark:bg-gray-950 dark:hover:border-gray-700"
                            >
                              <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                  <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-white px-2 text-xs font-semibold text-gray-700 shadow-sm ring-1 ring-gray-200 dark:bg-gray-900 dark:text-gray-200 dark:ring-gray-800">
                                    {position}
                                  </span>
                                  <div className="text-xs text-gray-500 dark:text-gray-400">Gallery image</div>
                                </div>
                                <div className="flex items-center gap-2 text-xs">
                                  {item.status === 'uploading' && <span className="rounded-full bg-gray-200 px-2 py-1 text-gray-700 dark:bg-gray-800 dark:text-gray-300">Uploading</span>}
                                  {item.status === 'error' && <span className="rounded-full bg-red-100 px-2 py-1 text-red-700 dark:bg-red-900/30 dark:text-red-200">Error</span>}
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleGalleryItemPreview(item.src)}
                                className="block w-full overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900"
                              >
                                {item.src && !previewBroken && item.status !== 'error' ? (
                                  <img
                                    src={item.src}
                                    alt={`Gallery image ${position}`}
                                    onError={() => setPreviewBrokenIds(prev => ({ ...prev, [item.id]: true }))}
                                    className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                                  />
                                ) : (
                                  <div className="flex aspect-[4/3] items-center justify-center px-4 text-center text-sm text-gray-500 dark:text-gray-400">
                                    <div className="space-y-2">
                                      <ImageIcon className="mx-auto" size={24} />
                                      <p>{item.status === 'error' ? 'Upload failed for this image.' : 'Preview unavailable.'}</p>
                                    </div>
                                  </div>
                                )}
                              </button>

                              <div className="space-y-1.5">
                                <p className="truncate text-sm font-medium text-gray-900 dark:text-white">{displayFileName || 'Gallery image'}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Use the buttons below to reorder or replace this image.</p>
                                {item.status === 'error' && (item.error || uploadError) && <p className="text-xs text-red-600 dark:text-red-400">{item.error || uploadError}</p>}
                                {positionError && <p className="text-xs text-red-600 dark:text-red-400">{positionError}</p>}
                              </div>

                              <div className="space-y-2">
                                <div className="grid grid-cols-2 gap-2">
                                  <button
                                    type="button"
                                    onClick={() => moveGalleryItem(item.id, -1)}
                                    disabled={position === 1}
                                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900"
                                  >
                                    <ArrowLeft size={14} /> Earlier
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => moveGalleryItem(item.id, 1)}
                                    disabled={position === galleryItems.length}
                                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900"
                                  >
                                    Later <ArrowRight size={14} />
                                  </button>
                                </div>

                                <label className="flex items-center gap-2 rounded-2xl border border-gray-300 bg-white px-3 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-900">
                                  <span className="whitespace-nowrap text-gray-500 dark:text-gray-400">Move to</span>
                                  <input
                                    type="number"
                                    min={1}
                                    max={galleryItems.length}
                                    value={galleryDrafts[item.id] || String(position)}
                                    onChange={e => {
                                      setGalleryDrafts(prev => ({ ...prev, [item.id]: e.target.value }));
                                      setGalleryErrors(prev => ({ ...prev, [item.id]: '' }));
                                    }}
                                    onBlur={() => commitGalleryRank(item.id)}
                                    onKeyDown={e => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        commitGalleryRank(item.id);
                                      }
                                    }}
                                    className="w-20 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm outline-none dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                                  />
                                  <span className="text-xs text-gray-500 dark:text-gray-400">of {galleryItems.length}</span>
                                </label>

                                <div className="grid grid-cols-2 gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleGalleryItemPreview(item.src)}
                                    disabled={!item.src}
                                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900"
                                  >
                                    <ExternalLink size={14} /> Preview
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      galleryReplaceTargetRef.current = item.id;
                                      galleryReplaceRef.current?.click();
                                    }}
                                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-white dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900"
                                  >
                                    <Upload size={14} /> Replace
                                  </button>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setFormData(prev => ({ ...prev, image: item.src }))}
                                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-white dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900"
                                  >
                                    <ImageIcon size={14} /> Use as cover
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => removeGalleryItem(item.id)}
                                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-900/20"
                                  >
                                    <Trash2 size={14} /> Remove
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* ── Browse images already in public/Projects/ ── */}
                  <div className="space-y-4 rounded-3xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-3 py-1 text-xs font-medium text-gray-500 dark:border-gray-800 dark:text-gray-400">
                          <FolderOpen size={13} /> Project images
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Reuse saved images</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Pick files that already exist in <code>public/Projects/&lt;folder&gt;/images/</code> — no re-upload needed.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={loadPickerFolders}
                        disabled={pickerLoading}
                        className="inline-flex items-center gap-2 rounded-full border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                      >
                        <RefreshCw size={14} className={pickerLoading ? 'animate-spin' : ''} /> Refresh
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={pickerFolder}
                        onChange={e => {
                          setPickerFolder(e.target.value);
                          loadPickerImages(e.target.value);
                        }}
                        className="min-w-[14rem] flex-1 rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                      >
                        <option value="">Select a project folder…</option>
                        {pickerFolders.map(entry => (
                          <option key={entry.folder} value={entry.folder}>
                            {entry.folder} ({entry.imageCount})
                          </option>
                        ))}
                      </select>
                      <code className="rounded-xl bg-gray-100 px-3 py-2 text-xs text-gray-600 dark:bg-gray-950 dark:text-gray-300">
                        this project → {projectFolderName}
                      </code>
                    </div>

                    {pickerError && <p className="text-sm text-red-600 dark:text-red-400">{pickerError}</p>}

                    {pickerLoading && pickerImages.length === 0 ? (
                      <div className="flex items-center gap-2 rounded-2xl border border-gray-200 px-4 py-6 text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">
                        <Loader2 size={16} className="animate-spin" /> Loading images…
                      </div>
                    ) : pickerImages.length > 0 ? (
                      <>
                        <div className="grid max-h-80 grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3">
                          {pickerImages.map(path => {
                            const selected = pickerSelected.includes(path);
                            const inGallery = galleryItems.some(item => item.src === path);
                            const isCover = formData.image === path;

                            return (
                              <div
                                key={path}
                                className={`overflow-hidden rounded-2xl border transition ${
                                  selected
                                    ? 'border-gray-900 ring-2 ring-gray-900/20 dark:border-white dark:ring-white/20'
                                    : 'border-gray-200 dark:border-gray-800'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => togglePickerImage(path)}
                                  className="relative block w-full"
                                  title={selected ? 'Deselect' : 'Select'}
                                >
                                  <img src={path} alt="" className="h-24 w-full object-cover" loading="lazy" />
                                  <span className="absolute left-1.5 top-1.5 flex flex-wrap gap-1">
                                    {isCover && (
                                      <span className="rounded-full bg-green-600/90 px-2 py-0.5 text-[10px] font-medium text-white">cover</span>
                                    )}
                                    {inGallery && (
                                      <span className="rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-medium text-white">in gallery</span>
                                    )}
                                  </span>
                                </button>
                                <div className="flex items-center justify-between gap-1 border-t border-gray-200 bg-white px-2 py-1.5 dark:border-gray-800 dark:bg-gray-900">
                                  <span className="truncate text-[10px] text-gray-500 dark:text-gray-400" title={path}>
                                    {getFileNameFromPath(path)}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => usePickerImageAsCover(path)}
                                    title="Use as cover image"
                                    className="flex-shrink-0 rounded-md border border-gray-200 p-1 text-gray-600 transition hover:bg-gray-100 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800"
                                  >
                                    <ImageIcon size={11} />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={addPickerSelectionToGallery}
                            disabled={pickerSelected.length === 0}
                            className="rounded-2xl bg-gray-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                          >
                            Add {pickerSelected.length > 0 ? pickerSelected.length : ''} to gallery
                          </button>
                          <button
                            type="button"
                            onClick={() => setPickerSelected(pickerImages)}
                            className="rounded-2xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                          >
                            Select all
                          </button>
                          <button
                            type="button"
                            onClick={() => setPickerSelected([])}
                            disabled={pickerSelected.length === 0}
                            className="rounded-2xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                          >
                            Clear
                          </button>
                        </div>
                      </>
                    ) : pickerFolder ? (
                      <p className="rounded-2xl border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
                        This folder has no images yet.
                      </p>
                    ) : (
                      <div className="rounded-2xl border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
                        <p className="font-medium text-gray-700 dark:text-gray-200">This project has no folder yet.</p>
                        <p className="mt-1">
                          Upload a cover or gallery image above — it is saved to{' '}
                          <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs dark:bg-gray-950">/Projects/{projectFolderName}/images/</code>{' '}
                          and will show up here.
                        </p>
                      </div>
                    )}
                  </div>
                  </div>
                </div>
              </section>
            )}

            {activeTab === 'links' && (
              <section className="space-y-6 rounded-2xl border border-gray-200 bg-gray-50/80 p-4 dark:border-gray-800 dark:bg-gray-800/50 md:p-5">
                <div className="grid gap-4 xl:grid-cols-3">
                  {[
                    { key: 'github' as const, label: 'GitHub repository', description: 'Use an http(s) repository URL.' },
                    { key: 'demo' as const, label: 'Live demo', description: 'Link to the hosted experience.' },
                  ].map(item => (
                    <div key={item.key} className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
                      <div>
                        <h3 className="text-base font-semibold text-gray-900 dark:text-white">{item.label}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{item.description}</p>
                      </div>
                      <label htmlFor={item.key} className="block text-sm font-medium text-gray-700 dark:text-gray-300">URL</label>
                      <input
                        id={item.key}
                        data-field={item.key}
                        type="url"
                        value={formData.links?.[item.key] || ''}
                        onChange={e => handleLinkChange(item.key, e.target.value)}
                        placeholder="https://..."
                        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:focus:ring-white/20 ${errors[item.key] ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} bg-white dark:bg-gray-900 dark:text-white`}
                      />
                      {errors[item.key] ? <p className="text-sm text-red-600 dark:text-red-400">{errors[item.key]}</p> : <p className="text-xs text-gray-500 dark:text-gray-400">Optional. Leave blank if unavailable.</p>}
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenValue(formData.links?.[item.key])}
                          disabled={!formData.links?.[item.key]}
                          className="rounded-xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                        >
                          <ExternalLink size={14} className="inline-block" /> Open
                        </button>
                        <button
                          type="button"
                          onClick={() => handleLinkChange(item.key, '')}
                          className="rounded-xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 xl:col-span-1">
                    <div>
                      <h3 className="text-base font-semibold text-gray-900 dark:text-white">Documentation</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Choose either a URL or an uploaded file.</p>
                    </div>

                    <div className="inline-flex rounded-xl border border-gray-200 bg-gray-50 p-1 dark:border-gray-800 dark:bg-gray-950">
                      <button
                        type="button"
                        onClick={() => handleDocModeSwitch('url')}
                        className={`rounded-lg px-3 py-2 text-sm font-medium transition ${docMode === 'url' ? 'bg-white text-gray-900 shadow-sm dark:bg-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}
                      >
                        URL
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDocModeSwitch('upload')}
                        className={`rounded-lg px-3 py-2 text-sm font-medium transition ${docMode === 'upload' ? 'bg-white text-gray-900 shadow-sm dark:bg-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}
                      >
                        Upload
                      </button>
                    </div>

                    {docMode === 'url' ? (
                      <div className="space-y-2">
                        <label htmlFor="docs" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Documentation URL</label>
                        <input
                          id="docs"
                          data-field="docs"
                          type="text"
                          value={formData.links?.docs || ''}
                          onChange={e => handleLinkChange('docs', e.target.value)}
                          placeholder="https://... or /assets/file.pdf"
                          className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:focus:ring-white/20 ${errors.docs ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} bg-white dark:bg-gray-900 dark:text-white`}
                        />
                        {errors.docs ? <p className="text-sm text-red-600 dark:text-red-400">{errors.docs}</p> : <p className="text-xs text-gray-500 dark:text-gray-400">Safe http(s) URLs and same-origin paths are allowed.</p>}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <input
                          ref={documentUploadRef}
                          type="file"
                          accept=".pdf,.doc,.docx,.txt"
                          className="hidden"
                          onChange={async e => {
                            const file = e.target.files?.[0];
                            if (file) {
                              await handleDocumentUpload(file);
                            }
                            e.target.value = '';
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => documentUploadRef.current?.click()}
                          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                        >
                          Upload document
                        </button>
                        <div className="space-y-2 rounded-xl border border-dashed border-gray-300 px-4 py-3 text-sm dark:border-gray-700">
                          <p className="text-gray-500 dark:text-gray-400">Current file</p>
                          <p className="font-medium text-gray-900 dark:text-white">{docFileLabel || 'No document uploaded yet.'}</p>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenValue(formData.links?.docs)}
                              disabled={!formData.links?.docs}
                              className="rounded-xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                            >
                              <ExternalLink size={14} className="inline-block" /> Open document
                            </button>
                            <button
                              type="button"
                              onClick={handleDocClear}
                              className="rounded-xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                            >
                              Clear
                            </button>
                          </div>
                        </div>
                        {docUploadError && <p className="text-sm text-red-600 dark:text-red-400">{docUploadError}</p>}
                        {errors.docs && <p className="text-sm text-red-600 dark:text-red-400">{errors.docs}</p>}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {activeTab === 'advanced' && (
              <section className="space-y-6 rounded-2xl border border-gray-200 bg-gray-50/80 p-4 dark:border-gray-800 dark:bg-gray-800/50 md:p-5">
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  <div className="space-y-2">
                    <label htmlFor="slug" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Slug</label>
                    <input
                      id="slug"
                      data-field="slug"
                      type="text"
                      name="slug"
                      value={formData.slug}
                      onChange={e => {
                        setSlugTouched(true);
                        handleChange(e);
                      }}
                      placeholder="project-slug"
                      className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-white/20"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400">Auto-generated from the title until you edit it manually.</p>
                  </div>

                  {mode === 'create' && (
                    <div className="space-y-2">
                      <label htmlFor="projectId" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Manual project ID *</label>
                      <input
                        id="projectId"
                        data-field="projectId"
                        type="text"
                        value={manualProjectId}
                        onChange={e => {
                          setManualProjectId(e.target.value);
                          markDirty();
                        }}
                        placeholder="e.g. 11"
                        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:focus:ring-white/20 ${errors.projectId ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} bg-white dark:bg-gray-900 dark:text-white`}
                      />
                      {errors.projectId && <p className="text-sm text-red-600 dark:text-red-400">{errors.projectId}</p>}
                    </div>
                  )}

                  <div className="space-y-2">
                    <label htmlFor="impactScore" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Impact score</label>
                    <input
                      id="impactScore"
                      data-field="impactScore"
                      type="number"
                      min={1}
                      max={20}
                      value={Number.isNaN(formData.impactScore) ? '' : formData.impactScore}
                      onChange={handleChange}
                      name="impactScore"
                      className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:focus:ring-white/20 ${errors.impactScore ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} bg-white dark:bg-gray-900 dark:text-white`}
                    />
                    {errors.impactScore ? <p className="text-sm text-red-600 dark:text-red-400">{errors.impactScore}</p> : <p className="text-xs text-gray-500 dark:text-gray-400">Allowed range: 1 to 20.</p>}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="difficulty" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Difficulty</label>
                    <select
                      id="difficulty"
                      data-field="difficulty"
                      name="difficulty"
                      value={Number.isNaN(formData.difficulty) ? '' : formData.difficulty}
                      onChange={handleChange}
                      className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:focus:ring-white/20 ${errors.difficulty ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} bg-white dark:bg-gray-900 dark:text-white`}
                    >
                      {DIFFICULTY_OPTIONS.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                    {errors.difficulty && <p className="text-sm text-red-600 dark:text-red-400">{errors.difficulty}</p>}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="createdAt" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Created date</label>
                    <input
                      id="createdAt"
                      data-field="createdAt"
                      type="date"
                      name="createdAt"
                      value={formData.createdAt || ''}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-white/20"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="completedAt" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Completed date</label>
                    <input
                      id="completedAt"
                      data-field="completedAt"
                      type="date"
                      name="completedAt"
                      value={formData.completedAt || ''}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-white/20"
                    />
                  </div>
                </div>
              </section>
            )}
        </div>

        {renderActionRow()}
      </div>
    </form>
  );
};

export default ProjectForm;