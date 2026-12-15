import { jsxs, jsx, Fragment } from "react/jsx-runtime";
import { useRef, useState, useMemo, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router";
import { LayoutDashboard, FolderKanban, FileText, Wrench, Route, Download, ShieldCheck, LogOut, X, Image, PlayCircle, GripVertical, ArrowLeft, ArrowRight, ExternalLink, Upload, Trash2, FolderOpen, RefreshCw, Loader2, Save, AlertCircle, CheckCircle2, Paperclip, Plus, Check, Search, ArrowUp, ArrowDown, ImageIcon, RotateCcw, Link2, Award, GraduationCap, Briefcase, Info, TriangleAlert, Inbox, ImageOff, Star, PencilLine, ClipboardCopy, FolderArchive, FileJson, Lock } from "lucide-react";
import { g as getCategoryMeta, a as getProjectImageFolders, b as getProjectFolderImages, r as requestJson, A as API_BASE_URL$1, F as FALLBACK_SKILLS, S as SKILL_CATEGORIES, I as ICONIFY_COLLECTIONS, c as getAllSkills, d as getAutoIcon, e as resolveSkillIcon, P as PROFICIENCY_LEVELS, f as replaceSkills, h as deleteSkill, u as updateSkill, i as createSkill, j as buildIconifyUrl, k as uploadSkillIcon, J as JOURNEY_FALLBACK, l as getJourney, m as replaceJourneyType, n as deleteJourneyItem, o as updateJourneyItem, p as createJourneyItem, q as uploadCertificationImage, s as getAllProjects, t as getAllBlogs, v as dateScore, w as createProject, x as updateProject, y as createBlog, z as updateBlog, B as deleteBlog, C as deleteProject } from "./entry-server.js";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import "react-dom/server";
import "@vercel/analytics/react";
import "@vercel/speed-insights/react";
import "framer-motion";
import "motion/react";
import "react-icons/fa";
import "react-markdown";
import "remark-gfm";
import "remark-math";
import "rehype-katex";
function cn(...inputs) {
  return twMerge(clsx(inputs));
}
const ADMIN_TABS = [
  {
    id: "overview",
    label: "Overview",
    heading: "Portfolio overview",
    description: "A live snapshot of every content collection and what needs attention.",
    icon: LayoutDashboard,
    group: "Workspace"
  },
  {
    id: "projects",
    label: "Projects",
    heading: "Project library",
    description: "Manage projects, gallery order, links, and metadata.",
    icon: FolderKanban,
    group: "Content",
    counter: "projects"
  },
  {
    id: "blogs",
    label: "Blog posts",
    heading: "Blog library",
    description: "Manage posts, cover images, tags, and editorial content.",
    icon: FileText,
    group: "Content",
    counter: "blogs"
  },
  {
    id: "skills",
    label: "Skills",
    heading: "Skills library",
    description: "Manage skill categories, proficiency levels and ordering.",
    icon: Wrench,
    group: "Content",
    counter: "skills"
  },
  {
    id: "journey",
    label: "Journey",
    heading: "My Journey",
    description: "Manage work experience, education and certifications.",
    icon: Route,
    group: "Content",
    counter: "journey"
  },
  {
    id: "export",
    label: "Export & data",
    heading: "Export & data",
    description: "Download all of your content, a single collection, or restore a backup.",
    icon: Download,
    group: "Data"
  }
];
const DEFAULT_ADMIN_TAB = "overview";
const ADMIN_TAB_GROUPS = ["Workspace", "Content", "Data"].map((group) => ({ group, tabs: ADMIN_TABS.filter((tab) => tab.group === group) })).filter((section) => section.tabs.length > 0);
function isAdminTabId(value) {
  return typeof value === "string" && ADMIN_TABS.some((tab) => tab.id === value);
}
const AdminSidebar = ({
  activeTab,
  counts,
  loading = false,
  onTabChange,
  onLogout
}) => /* @__PURE__ */ jsxs("aside", { className: "border-b border-gray-200 bg-white/95 backdrop-blur dark:border-gray-800 dark:bg-gray-900/95 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:flex-col lg:border-b-0 lg:border-r", children: [
  /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 px-4 pt-3 pb-2 lg:pb-4", children: [
    /* @__PURE__ */ jsx("span", { className: "flex h-9 w-9 items-center justify-center rounded-xl bg-gray-900 text-white dark:bg-white dark:text-gray-900", children: /* @__PURE__ */ jsx(ShieldCheck, { size: 18 }) }),
    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsx("p", { className: "text-[11px] uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400", children: "Admin" }),
      /* @__PURE__ */ jsx("h1", { className: "truncate text-base font-semibold leading-tight", children: "Workspace" })
    ] }),
    onLogout && /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        onClick: onLogout,
        "aria-label": "Logout",
        className: "rounded-xl border border-red-200 bg-red-50 p-2 text-red-700 transition hover:bg-red-100 dark:border-red-900 dark:bg-red-900/20 dark:text-red-200 lg:hidden",
        children: /* @__PURE__ */ jsx(LogOut, { size: 16 })
      }
    )
  ] }),
  /* @__PURE__ */ jsx(
    "nav",
    {
      "aria-label": "Admin sections",
      className: "flex gap-2 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:gap-0 lg:overflow-visible lg:pb-4",
      children: ADMIN_TAB_GROUPS.map((section) => /* @__PURE__ */ jsxs("div", { className: "contents lg:block lg:pb-3", children: [
        /* @__PURE__ */ jsx("p", { className: "hidden px-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-400 dark:text-gray-500 lg:block", children: section.group }),
        /* @__PURE__ */ jsx("div", { className: "contents lg:block lg:space-y-1", children: section.tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.id === activeTab;
          const count = tab.counter ? counts[tab.counter] : void 0;
          return /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: () => onTabChange(tab.id),
              "aria-current": isActive ? "page" : void 0,
              className: cn(
                "flex flex-shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-3 py-2.5 text-sm transition lg:w-full lg:justify-between",
                isActive ? "border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900" : "border-gray-200 bg-transparent text-gray-700 hover:bg-gray-100 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800"
              ),
              children: [
                /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-2", children: [
                  /* @__PURE__ */ jsx(Icon, { size: 16 }),
                  tab.label
                ] }),
                count !== void 0 && /* @__PURE__ */ jsx("span", { className: "text-xs opacity-70", children: loading ? "–" : count })
              ]
            },
            tab.id
          );
        }) })
      ] }, section.group))
    }
  ),
  onLogout && /* @__PURE__ */ jsx("div", { className: "hidden px-3 pb-4 lg:block", children: /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      onClick: onLogout,
      className: "flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700 transition hover:bg-red-100 dark:border-red-900 dark:bg-red-900/20 dark:text-red-200 dark:hover:bg-red-900/30",
      children: [
        /* @__PURE__ */ jsx(LogOut, { size: 16 }),
        " Logout"
      ]
    }
  ) })
] });
const CATEGORY_OPTIONS = [
  { value: "web-dev", label: "Web Development" },
  { value: "machine-learning", label: "Machine Learning" },
  { value: "data-analyst", label: "Data Analysis" }
];
const CATEGORY_CUSTOM = "__custom__";
const toCategorySlug = (value) => value.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
const PROJECT_TYPE_OPTIONS = [
  { value: "case-study", label: "Case Study" },
  { value: "client", label: "Client Work" },
  { value: "personal", label: "Personal" },
  { value: "Academic", label: "Academic" },
  { value: "Hackathon", label: "Hackathon" }
];
const DIFFICULTY_OPTIONS = [
  { value: 1, label: "1 - Beginner" },
  { value: 2, label: "2 - Easy" },
  { value: 3, label: "3 - Medium" },
  { value: 4, label: "4 - Hard" },
  { value: 5, label: "5 - Expert" }
];
const TAB_ITEMS = [
  { value: "details", label: "Details", description: "Core project content" },
  { value: "media", label: "Images & Videos", description: "Cover, gallery, and videos" },
  { value: "links", label: "Links & Documents", description: "External and uploaded links" },
  { value: "advanced", label: "Advanced", description: "Slug, metrics, and dates" }
];
const ERROR_PRIORITY = [
  "title",
  "description",
  "category",
  "image",
  "gallery",
  "videoInput",
  "github",
  "demo",
  "docs",
  "slug",
  "projectId",
  "impactScore",
  "difficulty",
  "createdAt",
  "completedAt"
];
const TAB_BY_FIELD = {
  title: "details",
  description: "details",
  category: "details",
  projectType: "details",
  tags: "details",
  image: "media",
  gallery: "media",
  videoInput: "media",
  github: "links",
  demo: "links",
  docs: "links",
  slug: "advanced",
  projectId: "advanced",
  impactScore: "advanced",
  difficulty: "advanced",
  createdAt: "advanced",
  completedAt: "advanced"
};
const isHttpUrl = (value) => /^https?:\/\//i.test(value.trim());
const isSafeFileValue = (value) => {
  const trimmed = value.trim();
  return trimmed === "" || isHttpUrl(trimmed) || trimmed.startsWith("/") || trimmed.startsWith("./") || trimmed.startsWith("../");
};
const getFileNameFromPath = (value) => {
  const trimmed = value.trim();
  if (!trimmed) return "";
  try {
    if (isHttpUrl(trimmed)) {
      const parsed = new URL(trimmed);
      return parsed.pathname.split("/").filter(Boolean).pop() || trimmed;
    }
  } catch {
    return trimmed.split("/").filter(Boolean).pop() || trimmed;
  }
  return trimmed.split("/").filter(Boolean).pop() || trimmed;
};
const resolveOpenableValue = (value) => {
  const trimmed = value.trim();
  if (!trimmed || /^javascript:/i.test(trimmed) || /^data:/i.test(trimmed)) return null;
  if (isHttpUrl(trimmed)) return trimmed;
  if (trimmed.startsWith("/")) return `${window.location.origin}${trimmed}`;
  if (trimmed.startsWith("./") || trimmed.startsWith("../")) {
    return new URL(trimmed, `${window.location.origin}/`).toString();
  }
  return null;
};
const buildFormData = (source) => ({
  slug: source?.slug || "",
  title: source?.title || "",
  description: source?.description || "",
  category: source?.category || "web-dev",
  tags: source?.tags || [],
  image: source?.image || "",
  images: source?.images || [],
  featured: source?.featured || false,
  links: source?.links || { github: "", demo: "", docs: "" },
  videos: source?.videos || [],
  impactScore: source?.impactScore || 10,
  projectType: source?.projectType || "personal",
  difficulty: source?.difficulty || 3,
  createdAt: source?.createdAt || (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
  completedAt: source?.completedAt || null
});
const buildGalleryItems = (images = []) => images.map((src) => ({
  id: `gallery-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  src,
  source: "url",
  status: "ready"
}));
const buildGalleryDrafts = (items) => items.reduce((drafts, item, index) => {
  drafts[item.id] = String(index + 1);
  return drafts;
}, {});
const nextGalleryId = () => `gallery-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
const ProjectForm = ({
  initialData,
  onSubmit,
  onCancel,
  loading = false,
  mode = "create",
  knownCategories = []
}) => {
  const initialGalleryItems = buildGalleryItems(initialData?.images || []);
  const formRef = useRef(null);
  const coverUploadRef = useRef(null);
  const galleryAddRef = useRef(null);
  const galleryReplaceRef = useRef(null);
  const documentUploadRef = useRef(null);
  const galleryReplaceTargetRef = useRef(null);
  const pendingFocusFieldRef = useRef(null);
  const hydrationKeyRef = useRef(null);
  const [activeTab, setActiveTab] = useState("details");
  const [formData, setFormData] = useState(buildFormData(initialData));
  const [galleryItems, setGalleryItems] = useState(initialGalleryItems);
  const [galleryDrafts, setGalleryDrafts] = useState(buildGalleryDrafts(initialGalleryItems));
  const [galleryErrors, setGalleryErrors] = useState({});
  const [galleryUploadErrors, setGalleryUploadErrors] = useState({});
  const [coverPreviewError, setCoverPreviewError] = useState(false);
  const [coverUploadError, setCoverUploadError] = useState("");
  const [docMode, setDocMode] = useState(
    initialData?.links?.docs && !isHttpUrl(initialData.links.docs) ? "upload" : "url"
  );
  const [docUploadError, setDocUploadError] = useState("");
  const [docFileLabel, setDocFileLabel] = useState(getFileNameFromPath(initialData?.links?.docs || ""));
  const [manualProjectId, setManualProjectId] = useState(initialData?.id || "");
  const [customCategoryInput, setCustomCategoryInput] = useState("");
  const [slugTouched, setSlugTouched] = useState(Boolean(initialData?.slug));
  const [tagInput, setTagInput] = useState("");
  const [imageInput, setImageInput] = useState("");
  const [videoInput, setVideoInput] = useState("");
  const [videoEditingIndex, setVideoEditingIndex] = useState(null);
  const [videoEditingValue, setVideoEditingValue] = useState("");
  const [errors, setErrors] = useState({});
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pendingUploads, setPendingUploads] = useState(0);
  const [submitError, setSubmitError] = useState("");
  const [draggedGalleryId, setDraggedGalleryId] = useState(null);
  const [previewBrokenIds, setPreviewBrokenIds] = useState({});
  const [pickerFolders, setPickerFolders] = useState([]);
  const [pickerFolder, setPickerFolder] = useState("");
  const [pickerImages, setPickerImages] = useState([]);
  const [pickerSelected, setPickerSelected] = useState([]);
  const [pickerLoading, setPickerLoading] = useState(false);
  const [pickerError, setPickerError] = useState("");
  const [pickerLoaded, setPickerLoaded] = useState(false);
  const projectFolderName = `${manualProjectId || "temp"}.${formData.slug || "new-project"}`;
  const categoryIsCustom = !CATEGORY_OPTIONS.some((option) => option.value === formData.category) && (customCategoryInput !== "" || formData.category === "");
  const categoryOptions = useMemo(() => {
    const extra = knownCategories.filter(
      (key) => key && !CATEGORY_OPTIONS.some((option) => option.value === key)
    );
    return [
      ...CATEGORY_OPTIONS,
      ...extra.map((key) => ({ value: key, label: getCategoryMeta(key).label }))
    ];
  }, [knownCategories]);
  const statusLabel = useMemo(() => {
    if (saving) return "Saving...";
    if (pendingUploads > 0) return `Uploading ${pendingUploads} file${pendingUploads === 1 ? "" : "s"}...`;
    if (dirty) return "Unsaved changes";
    return "Saved";
  }, [dirty, pendingUploads, saving]);
  const updateGalleryState = (updater, options) => {
    setGalleryItems((current) => {
      const next = updater(current);
      setGalleryDrafts(buildGalleryDrafts(next));
      setFormData((prev) => ({
        ...prev,
        images: next.filter((item) => item.status === "ready").map((item) => item.src)
      }));
      if (options?.markDirty !== false) setDirty(true);
      return next;
    });
  };
  useEffect(() => {
    const sourceKey = `${mode}:${initialData?.id || "new"}`;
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
    setCoverUploadError("");
    setDocUploadError("");
    setDocMode(initialData?.links?.docs && !isHttpUrl(initialData.links.docs) ? "upload" : "url");
    setDocFileLabel(getFileNameFromPath(initialData?.links?.docs || ""));
    setManualProjectId(initialData?.id || "");
    setCustomCategoryInput("");
    setSlugTouched(Boolean(initialData?.slug));
    setTagInput("");
    setImageInput("");
    setVideoInput("");
    setVideoEditingIndex(null);
    setVideoEditingValue("");
    setErrors({});
    setDirty(false);
    setSaving(false);
    setPendingUploads(0);
    setSubmitError("");
    setActiveTab("details");
    pendingFocusFieldRef.current = null;
  }, [initialData?.id, initialData?.slug, mode]);
  useEffect(() => {
    if (mode === "create" && formData.title && !slugTouched) {
      const slug = formData.title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-");
      setFormData((prev) => ({ ...prev, slug }));
    }
  }, [formData.title, mode, slugTouched]);
  useEffect(() => {
    const onBeforeUnload = (event) => {
      if (!dirty && !saving && pendingUploads === 0) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty, pendingUploads, saving]);
  useEffect(() => {
    const field = pendingFocusFieldRef.current;
    if (!field) return;
    const fieldTab = TAB_BY_FIELD[field] || activeTab;
    if (fieldTab !== activeTab) return;
    const element = formRef.current?.querySelector(`[data-field="${field}"]`);
    if (element) {
      element.focus();
      element.scrollIntoView({ behavior: "smooth", block: "center" });
      pendingFocusFieldRef.current = null;
    }
  }, [activeTab, errors]);
  const uploadFile = async (file, fileType) => {
    setPendingUploads((current) => current + 1);
    try {
      const uploadFormData = new FormData();
      uploadFormData.append("file", file);
      uploadFormData.append("projectId", manualProjectId || "temp");
      uploadFormData.append("slug", formData.slug || "new-project");
      uploadFormData.append("fileType", fileType);
      let response;
      try {
        response = await fetch("/api/upload", {
          method: "POST",
          body: uploadFormData
        });
      } catch {
        const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
        throw new Error(
          fileType === "documentation" ? `Upload failed for "${file.name}" (${sizeMb} MB). The server closed the connection — make sure it is running and try a smaller file if this repeats.` : `Upload failed for "${file.name}". Make sure the API server is running, then try again.`
        );
      }
      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error || `Upload failed (${response.status})`);
      }
      const result = await response.json();
      return result.filePath;
    } finally {
      setPendingUploads((current) => Math.max(0, current - 1));
    }
  };
  const markDirty = () => setDirty(true);
  const handleChange = (e) => {
    const { name, value, type } = e.target;
    if (name === "slug") setSlugTouched(true);
    if (name === "createdAt" || name === "completedAt") {
      setFormData((prev) => ({ ...prev, [name]: value || null }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === "number" ? value === "" ? Number.NaN : Number(value) : value
      }));
    }
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    markDirty();
  };
  const handleCheckChange = (e) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: checked }));
    markDirty();
  };
  const handleLinkChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      links: {
        ...prev.links,
        [field]: value
      }
    }));
    if (field === "docs") {
      setDocMode("url");
      setDocUploadError("");
    }
    markDirty();
  };
  const addTag = () => {
    const value = tagInput.trim();
    if (!value) return;
    setFormData((prev) => ({
      ...prev,
      tags: [.../* @__PURE__ */ new Set([...prev.tags, value])]
    }));
    setTagInput("");
    markDirty();
  };
  const removeTag = (tag) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((item) => item !== tag)
    }));
    markDirty();
  };
  const addGalleryUrl = () => {
    const value = imageInput.trim();
    if (!value) return;
    if (!isSafeFileValue(value)) {
      setGalleryErrors((prev) => ({ ...prev, gallery: "Use an http(s) URL or a same-origin path for gallery images." }));
      return;
    }
    setGalleryErrors((prev) => ({ ...prev, gallery: "" }));
    updateGalleryState((current) => [
      ...current,
      {
        id: nextGalleryId(),
        src: value,
        source: "url",
        status: "ready",
        fileName: getFileNameFromPath(value)
      }
    ]);
    setImageInput("");
  };
  const removeGalleryItem = (itemId) => {
    updateGalleryState((current) => current.filter((item) => item.id !== itemId));
    setGalleryErrors((prev) => ({ ...prev, gallery: "" }));
    setGalleryUploadErrors((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
    setPreviewBrokenIds((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  };
  const replaceGalleryItem = async (itemId, file) => {
    setGalleryUploadErrors((prev) => ({ ...prev, [itemId]: "" }));
    try {
      const filePath = await uploadFile(file, "gallery");
      updateGalleryState(
        (current) => current.map(
          (item) => item.id === itemId ? {
            ...item,
            src: filePath,
            source: "upload",
            status: "ready",
            fileName: file.name,
            error: void 0
          } : item
        )
      );
      markDirty();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to replace image";
      setGalleryUploadErrors((prev) => ({ ...prev, [itemId]: message }));
      updateGalleryState(
        (current) => current.map(
          (item) => item.id === itemId ? {
            ...item,
            status: "error",
            error: message
          } : item
        ),
        { markDirty: false }
      );
    }
  };
  const moveGalleryItem = (itemId, direction) => {
    updateGalleryState((current) => {
      const index = current.findIndex((item) => item.id === itemId);
      if (index < 0) return current;
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= current.length) return current;
      const next = [...current];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
  };
  const moveImageToRank = (itemId, rank) => {
    updateGalleryState((current) => {
      const index = current.findIndex((item) => item.id === itemId);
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
  const commitGalleryRank = (itemId) => {
    const rawValue = galleryDrafts[itemId];
    const parsed = Number(rawValue);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > galleryItems.length) {
      setGalleryErrors((prev) => ({ ...prev, [itemId]: `Enter a position between 1 and ${galleryItems.length}` }));
      return;
    }
    setGalleryErrors((prev) => ({ ...prev, [itemId]: "" }));
    moveImageToRank(itemId, parsed);
  };
  const addGalleryFiles = async (files) => {
    for (const file of files) {
      const placeholderId = nextGalleryId();
      updateGalleryState((current) => [
        ...current,
        {
          id: placeholderId,
          src: "",
          source: "upload",
          status: "uploading",
          fileName: file.name
        }
      ]);
      try {
        const filePath = await uploadFile(file, "gallery");
        updateGalleryState(
          (current) => current.map(
            (item) => item.id === placeholderId ? {
              ...item,
              src: filePath,
              status: "ready",
              fileName: file.name,
              error: void 0
            } : item
          )
        );
      } catch (error) {
        const message = error instanceof Error ? error.message : `Failed to upload ${file.name}`;
        setGalleryUploadErrors((prev) => ({ ...prev, [placeholderId]: message }));
        updateGalleryState(
          (current) => current.map(
            (item) => item.id === placeholderId ? {
              ...item,
              status: "error",
              error: message
            } : item
          ),
          { markDirty: false }
        );
      }
    }
  };
  const handleCoverUpload = async (file) => {
    setCoverUploadError("");
    try {
      const filePath = await uploadFile(file, "image");
      setFormData((prev) => ({ ...prev, image: filePath }));
      setCoverPreviewError(false);
      markDirty();
    } catch (error) {
      setCoverUploadError(error instanceof Error ? error.message : "Failed to upload cover image");
    }
  };
  const loadPickerImages = async (folder) => {
    if (!folder) return;
    setPickerLoading(true);
    setPickerError("");
    setPickerSelected([]);
    try {
      setPickerImages(await getProjectFolderImages(folder));
    } catch (error) {
      setPickerImages([]);
      setPickerError(error instanceof Error ? error.message : "Failed to load images");
    } finally {
      setPickerLoading(false);
    }
  };
  const loadPickerFolders = async () => {
    setPickerLoading(true);
    setPickerError("");
    try {
      const folders = await getProjectImageFolders();
      setPickerFolders(folders);
      setPickerLoaded(true);
      const expected = projectFolderName;
      const preferred = (pickerFolder && folders.some((f) => f.folder === pickerFolder) ? pickerFolder : "") || (folders.some((f) => f.folder === expected) ? expected : "") || folders[0]?.folder || "";
      setPickerFolder(preferred);
      if (preferred) {
        setPickerImages(await getProjectFolderImages(preferred));
      } else {
        setPickerImages([]);
      }
    } catch (error) {
      setPickerError(error instanceof Error ? error.message : "Failed to load project images");
    } finally {
      setPickerLoading(false);
    }
  };
  useEffect(() => {
    if (activeTab !== "media" || pickerLoaded || pickerLoading) return;
    loadPickerFolders();
  }, [activeTab, pickerLoaded]);
  const togglePickerImage = (path) => setPickerSelected(
    (prev) => prev.includes(path) ? prev.filter((item) => item !== path) : [...prev, path]
  );
  const usePickerImageAsCover = (path) => {
    setCoverPreviewError(false);
    setFormData((prev) => ({ ...prev, image: path }));
    markDirty();
  };
  const addPickerSelectionToGallery = () => {
    if (pickerSelected.length === 0) return;
    const existing = new Set(galleryItems.map((item) => item.src));
    const additions = pickerSelected.filter((path) => !existing.has(path)).map((path) => ({
      id: nextGalleryId(),
      src: path,
      source: "url",
      status: "ready",
      fileName: getFileNameFromPath(path)
    }));
    if (additions.length === 0) {
      setGalleryErrors((prev) => ({ ...prev, gallery: "Those images are already in the gallery." }));
      return;
    }
    setGalleryErrors((prev) => ({ ...prev, gallery: "" }));
    updateGalleryState((current) => [...current, ...additions]);
    setPickerSelected([]);
  };
  const handleDocumentUpload = async (file) => {
    setDocUploadError("");
    try {
      const filePath = await uploadFile(file, "documentation");
      setFormData((prev) => ({
        ...prev,
        links: {
          ...prev.links,
          docs: filePath
        }
      }));
      setDocFileLabel(file.name);
      setDocMode("upload");
      markDirty();
    } catch (error) {
      setDocUploadError(error instanceof Error ? error.message : "Failed to upload document");
    }
  };
  const validateForm = () => {
    const nextErrors = {};
    if (!formData.title.trim()) nextErrors.title = "Title is required.";
    if (!formData.description.trim()) nextErrors.description = "Description is required.";
    if (!formData.category.trim()) nextErrors.category = "Choose a category or type a new one.";
    if (!formData.image.trim()) {
      nextErrors.image = "Cover image is required.";
    } else if (!isSafeFileValue(formData.image)) {
      nextErrors.image = "Use an http(s) URL or a same-origin path for the cover image.";
    }
    if (mode === "create" && !manualProjectId.trim()) {
      nextErrors.projectId = "Project ID is required for new projects.";
    }
    if (!Number.isFinite(formData.impactScore) || formData.impactScore < 1 || formData.impactScore > 20) {
      nextErrors.impactScore = "Impact score must be a number between 1 and 20.";
    }
    if (!Number.isFinite(formData.difficulty) || formData.difficulty < 1 || formData.difficulty > 5) {
      nextErrors.difficulty = "Difficulty must be a number between 1 and 5.";
    }
    if (formData.links?.github && !isHttpUrl(formData.links.github)) {
      nextErrors.github = "GitHub links must use http(s).";
    }
    if (formData.links?.demo && !isHttpUrl(formData.links.demo)) {
      nextErrors.demo = "Demo links must use http(s).";
    }
    if (formData.links?.docs && !isSafeFileValue(formData.links.docs)) {
      nextErrors.docs = "Documentation must be an http(s) URL or a same-origin file path.";
    }
    if (!isSafeFileValue(formData.image)) {
      nextErrors.image = "Use an http(s) URL or a same-origin path for the cover image.";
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
    return "";
  }, [errors]);
  useEffect(() => {
    if (!firstErrorField) return;
    const fieldTab = TAB_BY_FIELD[firstErrorField] || "details";
    if (fieldTab !== activeTab) {
      setActiveTab(fieldTab);
      pendingFocusFieldRef.current = firstErrorField;
      return;
    }
    const element = formRef.current?.querySelector(`[data-field="${firstErrorField}"]`);
    if (element) {
      element.focus();
      element.scrollIntoView({ behavior: "smooth", block: "center" });
      pendingFocusFieldRef.current = null;
    }
  }, [activeTab, firstErrorField]);
  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError("");
    if (pendingUploads > 0) {
      setSubmitError("Please wait for uploads to finish before saving.");
      return;
    }
    const nextErrors = validateForm();
    const firstField = ERROR_PRIORITY.find((key) => nextErrors[key]) || Object.keys(nextErrors).find((key) => nextErrors[key]) || "";
    if (firstField) {
      const fieldTab = TAB_BY_FIELD[firstField] || "details";
      setActiveTab(fieldTab);
      pendingFocusFieldRef.current = firstField;
      return;
    }
    setSaving(true);
    try {
      const payload = mode === "create" && manualProjectId.trim() ? { ...formData, id: manualProjectId.trim() } : formData;
      await onSubmit(payload);
      setDirty(false);
      setSubmitError("");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Failed to save project.");
    } finally {
      setSaving(false);
    }
  };
  const handleCancel = () => {
    if ((dirty || pendingUploads > 0 || saving) && !window.confirm("Discard unsaved changes?")) {
      return;
    }
    onCancel();
  };
  const handleOpenValue = (value) => {
    if (!value) return;
    const resolved = resolveOpenableValue(value);
    if (resolved) window.open(resolved, "_blank", "noopener,noreferrer");
  };
  const handleGalleryItemPreview = (value) => {
    const resolved = resolveOpenableValue(value);
    if (resolved) window.open(resolved, "_blank", "noopener,noreferrer");
  };
  const handleDocModeSwitch = (nextMode) => {
    setDocMode(nextMode);
    setDocUploadError("");
    markDirty();
  };
  const handleVideoAdd = () => {
    const value = videoInput.trim();
    if (!value) return;
    if (!isHttpUrl(value)) {
      setErrors((prev) => ({ ...prev, videoInput: "Video links must use http(s)." }));
      return;
    }
    setErrors((prev) => ({ ...prev, videoInput: "" }));
    setFormData((prev) => ({
      ...prev,
      videos: [...prev.videos || [], value]
    }));
    setVideoInput("");
    markDirty();
  };
  const handleVideoSave = (index) => {
    const value = videoEditingValue.trim();
    if (!value || !isHttpUrl(value)) {
      setErrors((prev) => ({ ...prev, videoInput: "Video links must use http(s)." }));
      return;
    }
    setErrors((prev) => ({ ...prev, videoInput: "" }));
    setFormData((prev) => ({
      ...prev,
      videos: prev.videos?.map((video, currentIndex) => currentIndex === index ? value : video) || []
    }));
    setVideoEditingIndex(null);
    setVideoEditingValue("");
    markDirty();
  };
  const handleDocClear = () => {
    setFormData((prev) => ({
      ...prev,
      links: {
        ...prev.links,
        docs: ""
      }
    }));
    setDocMode("url");
    setDocFileLabel("");
    setDocUploadError("");
    markDirty();
  };
  const sharedStatus = /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300", children: [
    saving ? /* @__PURE__ */ jsx(Loader2, { size: 16, className: "animate-spin" }) : dirty ? /* @__PURE__ */ jsx(AlertCircle, { size: 16 }) : /* @__PURE__ */ jsx(CheckCircle2, { size: 16 }),
    /* @__PURE__ */ jsx("span", { children: statusLabel })
  ] });
  const renderActionRow = () => /* @__PURE__ */ jsx("div", { className: "sticky bottom-0 z-20 mt-6 border-t border-gray-200 bg-white/95 px-4 py-4 backdrop-blur dark:border-gray-800 dark:bg-gray-900/95", children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", children: [
    /* @__PURE__ */ jsxs("div", { className: "space-y-1 text-sm text-gray-600 dark:text-gray-300", children: [
      sharedStatus,
      submitError && /* @__PURE__ */ jsx("p", { className: "text-sm text-red-600 dark:text-red-400", children: submitError })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: handleCancel,
          className: "rounded-xl border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800",
          children: "Cancel"
        }
      ),
      /* @__PURE__ */ jsxs(
        "button",
        {
          type: "submit",
          disabled: saving || pendingUploads > 0,
          className: "inline-flex items-center gap-2 rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200",
          children: [
            saving ? /* @__PURE__ */ jsx(Loader2, { size: 16, className: "animate-spin" }) : /* @__PURE__ */ jsx(Save, { size: 16 }),
            saving ? "Saving..." : pendingUploads > 0 ? "Wait for uploads" : "Save Project"
          ]
        }
      )
    ] })
  ] }) });
  return /* @__PURE__ */ jsx("form", { ref: formRef, onSubmit: handleSubmit, className: "space-y-6", children: /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:p-5", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-4 border-b border-gray-200 pb-4 dark:border-gray-800 sm:flex-row sm:items-start sm:justify-between", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("p", { className: "text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400", children: "Project editor" }),
        /* @__PURE__ */ jsx("h2", { className: "mt-1 text-2xl font-semibold text-gray-900 dark:text-white", children: mode === "create" ? "Create New Project" : "Edit Project" }),
        /* @__PURE__ */ jsx("p", { className: "mt-2 max-w-2xl text-sm text-gray-600 dark:text-gray-400", children: "Update the project details, media, links, and advanced metadata from one compact workspace." })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-600 dark:border-gray-800 dark:text-gray-300", children: sharedStatus })
    ] }),
    submitError && /* @__PURE__ */ jsx("div", { className: "mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-200", children: submitError }),
    /* @__PURE__ */ jsx("div", { className: "mt-5 flex flex-wrap gap-2", children: TAB_ITEMS.map((tab) => /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        onClick: () => setActiveTab(tab.value),
        className: `rounded-full border px-4 py-2 text-left transition ${activeTab === tab.value ? "border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900" : "border-gray-200 bg-transparent text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800"}`,
        children: [
          /* @__PURE__ */ jsx("div", { className: "text-sm font-medium", children: tab.label }),
          /* @__PURE__ */ jsx("div", { className: "text-xs opacity-70", children: tab.description })
        ]
      },
      tab.value
    )) }),
    /* @__PURE__ */ jsxs("div", { className: "mt-6 space-y-6", children: [
      activeTab === "details" && /* @__PURE__ */ jsxs("section", { className: "grid gap-6 rounded-2xl border border-gray-200 bg-gray-50/80 p-4 dark:border-gray-800 dark:bg-gray-800/50 xl:grid-cols-[minmax(0,1fr)_18rem] md:p-5", children: [
        /* @__PURE__ */ jsxs("div", { className: "grid gap-4 md:grid-cols-2", children: [
          /* @__PURE__ */ jsxs("div", { className: "space-y-2 md:col-span-2", children: [
            /* @__PURE__ */ jsx("label", { htmlFor: "title", className: "block text-sm font-medium text-gray-700 dark:text-gray-300", children: "Title *" }),
            /* @__PURE__ */ jsx(
              "input",
              {
                id: "title",
                "data-field": "title",
                type: "text",
                name: "title",
                value: formData.title,
                onChange: handleChange,
                placeholder: "Project title",
                className: `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:focus:ring-white/20 ${errors.title ? "border-red-500" : "border-gray-300 dark:border-gray-700"} bg-white dark:bg-gray-900 dark:text-white`
              }
            ),
            errors.title && /* @__PURE__ */ jsx("p", { className: "text-sm text-red-600 dark:text-red-400", children: errors.title })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-2 md:col-span-2", children: [
            /* @__PURE__ */ jsx("label", { htmlFor: "description", className: "block text-sm font-medium text-gray-700 dark:text-gray-300", children: "Description *" }),
            /* @__PURE__ */ jsx(
              "textarea",
              {
                id: "description",
                "data-field": "description",
                name: "description",
                value: formData.description,
                onChange: handleChange,
                rows: 6,
                placeholder: "Describe the project, context, and outcomes",
                className: `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:focus:ring-white/20 ${errors.description ? "border-red-500" : "border-gray-300 dark:border-gray-700"} bg-white dark:bg-gray-900 dark:text-white`
              }
            ),
            errors.description ? /* @__PURE__ */ jsx("p", { className: "text-sm text-red-600 dark:text-red-400", children: errors.description }) : /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-500 dark:text-gray-400", children: "Use plain text or markdown-style content for the project detail page." })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsx("label", { htmlFor: "category", className: "block text-sm font-medium text-gray-700 dark:text-gray-300", children: "Category" }),
            /* @__PURE__ */ jsxs(
              "select",
              {
                id: "category",
                "data-field": "category",
                name: "category",
                value: categoryIsCustom ? CATEGORY_CUSTOM : formData.category,
                onChange: (e) => {
                  const value = e.target.value;
                  if (value === CATEGORY_CUSTOM) {
                    setCustomCategoryInput("");
                    setFormData((prev) => ({ ...prev, category: "" }));
                  } else {
                    setCustomCategoryInput("");
                    setFormData((prev) => ({ ...prev, category: value }));
                  }
                  setErrors((prev) => ({ ...prev, category: "" }));
                  markDirty();
                },
                className: "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-white/20",
                children: [
                  categoryOptions.map((option) => /* @__PURE__ */ jsx("option", { value: option.value, children: option.label }, option.value)),
                  /* @__PURE__ */ jsx("option", { value: CATEGORY_CUSTOM, children: "+ New category…" })
                ]
              }
            ),
            categoryIsCustom && /* @__PURE__ */ jsx(
              "input",
              {
                type: "text",
                value: customCategoryInput,
                onChange: (e) => {
                  const raw = e.target.value;
                  setCustomCategoryInput(raw);
                  setFormData((prev) => ({ ...prev, category: toCategorySlug(raw) }));
                  setErrors((prev) => ({ ...prev, category: "" }));
                  markDirty();
                },
                placeholder: "e.g. Data Engineering",
                className: "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-white/20"
              }
            ),
            formData.category && /* @__PURE__ */ jsxs("p", { className: "text-xs text-gray-500 dark:text-gray-400", children: [
              "Saved as ",
              /* @__PURE__ */ jsx("code", { className: "rounded bg-gray-100 px-1.5 py-0.5 dark:bg-gray-950", children: formData.category }),
              categoryIsCustom && !customCategoryInput.trim() ? " — type a name above." : ""
            ] }),
            errors.category && /* @__PURE__ */ jsx("p", { className: "text-sm text-red-600 dark:text-red-400", children: errors.category })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-2 md:col-span-2", children: [
            /* @__PURE__ */ jsx("label", { htmlFor: "projectType", className: "block text-sm font-medium text-gray-700 dark:text-gray-300", children: "Project type" }),
            /* @__PURE__ */ jsx(
              "select",
              {
                id: "projectType",
                "data-field": "projectType",
                name: "projectType",
                value: formData.projectType,
                onChange: handleChange,
                className: "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-white/20",
                children: PROJECT_TYPE_OPTIONS.map((option) => /* @__PURE__ */ jsx("option", { value: option.value, children: option.label }, option.value))
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-2 md:col-span-2", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3", children: [
              /* @__PURE__ */ jsx("label", { htmlFor: "tag-input", className: "block text-sm font-medium text-gray-700 dark:text-gray-300", children: "Tags" }),
              /* @__PURE__ */ jsx("span", { className: "text-xs text-gray-500 dark:text-gray-400", children: "Press Enter or click Add" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
              /* @__PURE__ */ jsx(
                "input",
                {
                  id: "tag-input",
                  type: "text",
                  value: tagInput,
                  onChange: (e) => setTagInput(e.target.value),
                  onKeyDown: (e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTag();
                    }
                  },
                  placeholder: "Add a tag",
                  className: "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-white/20"
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: addTag,
                  className: "rounded-xl border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800",
                  children: "Add"
                }
              )
            ] }),
            /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2", children: formData.tags.length === 0 ? /* @__PURE__ */ jsx("p", { className: "text-sm text-gray-500 dark:text-gray-400", children: "No tags added yet." }) : formData.tags.map((tag) => /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200", children: [
              tag,
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => removeTag(tag),
                  className: "rounded-full p-1 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-white",
                  children: /* @__PURE__ */ jsx(X, { size: 12 })
                }
              )
            ] }, tag)) })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "space-y-4 rounded-3xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900", children: [
          /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400", children: "Highlight" }),
          /* @__PURE__ */ jsx("p", { className: "text-sm text-gray-600 dark:text-gray-300", children: "Feature a project to surface it first in the portfolio." }),
          /* @__PURE__ */ jsx("div", { className: "space-y-3", children: /* @__PURE__ */ jsxs("label", { className: "flex items-center justify-between gap-3 rounded-xl border border-gray-200 px-3 py-3 dark:border-gray-800", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("p", { className: "text-sm font-medium text-gray-900 dark:text-white", children: "Featured" }),
              /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-500 dark:text-gray-400", children: "Highlight this project." })
            ] }),
            /* @__PURE__ */ jsx(
              "input",
              {
                type: "checkbox",
                name: "featured",
                checked: formData.featured,
                onChange: handleCheckChange,
                className: "h-4 w-4 rounded border-gray-300 text-gray-900 focus:ring-gray-500 dark:border-gray-700"
              }
            )
          ] }) })
        ] })
      ] }),
      activeTab === "media" && /* @__PURE__ */ jsx("section", { className: "space-y-6 rounded-2xl border border-gray-200 bg-gray-50/80 p-4 dark:border-gray-800 dark:bg-gray-800/50 md:p-5", children: /* @__PURE__ */ jsxs("div", { className: "grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]", children: [
        /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
          /* @__PURE__ */ jsxs("div", { className: "space-y-4 rounded-3xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-3", children: [
              /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
                /* @__PURE__ */ jsxs("div", { className: "inline-flex items-center gap-2 rounded-full border border-gray-200 px-3 py-1 text-xs font-medium text-gray-500 dark:border-gray-800 dark:text-gray-400", children: [
                  /* @__PURE__ */ jsx(Image, { size: 13 }),
                  " Cover image"
                ] }),
                /* @__PURE__ */ jsx("h3", { className: "text-lg font-semibold text-gray-900 dark:text-white", children: "Primary visual" }),
                /* @__PURE__ */ jsx("p", { className: "text-sm text-gray-500 dark:text-gray-400", children: "Keep the cover separate from the gallery and use it as the main project preview." })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => handleOpenValue(formData.image),
                    disabled: !formData.image,
                    className: "rounded-full border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800",
                    children: "Preview"
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => coverUploadRef.current?.click(),
                    className: "rounded-full bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-black dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200",
                    children: formData.image ? "Replace" : "Upload"
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "overflow-hidden rounded-3xl border border-gray-200 bg-gray-100 shadow-inner dark:border-gray-800 dark:bg-gray-950", children: formData.image && !coverPreviewError ? /* @__PURE__ */ jsx("button", { type: "button", onClick: () => handleOpenValue(formData.image), className: "group block w-full", children: /* @__PURE__ */ jsx(
              "img",
              {
                src: formData.image,
                alt: formData.title || "Cover preview",
                onError: () => setCoverPreviewError(true),
                className: "h-72 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              }
            ) }) : /* @__PURE__ */ jsx("div", { className: "flex h-72 items-center justify-center px-6 text-center text-sm text-gray-500 dark:text-gray-400", children: /* @__PURE__ */ jsxs("div", { className: "space-y-3", children: [
              /* @__PURE__ */ jsx("div", { className: "mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-200 text-gray-500 dark:bg-gray-800 dark:text-gray-300", children: /* @__PURE__ */ jsx(Image, { size: 22 }) }),
              /* @__PURE__ */ jsx("p", { children: formData.image ? "Cover preview unavailable." : "Add a cover image to create the main visual." })
            ] }) }) }),
            /* @__PURE__ */ jsxs("div", { className: "grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]", children: [
              /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
                /* @__PURE__ */ jsx("label", { htmlFor: "image", className: "block text-sm font-medium text-gray-700 dark:text-gray-300", children: "Cover image URL *" }),
                /* @__PURE__ */ jsx(
                  "input",
                  {
                    id: "image",
                    "data-field": "image",
                    type: "text",
                    name: "image",
                    value: formData.image,
                    onChange: (e) => {
                      setCoverPreviewError(false);
                      handleChange(e);
                    },
                    placeholder: "/Projects/image.webp or https://...",
                    className: `w-full rounded-2xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:focus:ring-white/20 ${errors.image ? "border-red-500" : "border-gray-300 dark:border-gray-700"} bg-white dark:bg-gray-900 dark:text-white`
                  }
                ),
                errors.image ? /* @__PURE__ */ jsx("p", { className: "text-sm text-red-600 dark:text-red-400", children: errors.image }) : /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-500 dark:text-gray-400", children: "Use an uploaded asset path or a safe http(s) URL." })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex items-end gap-2", children: [
                /* @__PURE__ */ jsx(
                  "input",
                  {
                    ref: coverUploadRef,
                    type: "file",
                    accept: "image/*",
                    className: "hidden",
                    onChange: async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      await handleCoverUpload(file);
                      e.target.value = "";
                    }
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => coverUploadRef.current?.click(),
                    className: "rounded-2xl border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800",
                    children: "Upload file"
                  }
                )
              ] })
            ] }),
            coverUploadError && /* @__PURE__ */ jsx("p", { className: "text-sm text-red-600 dark:text-red-400", children: coverUploadError })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-4 rounded-3xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900", children: [
            /* @__PURE__ */ jsx("div", { className: "flex items-start justify-between gap-3", children: /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
              /* @__PURE__ */ jsxs("div", { className: "inline-flex items-center gap-2 rounded-full border border-gray-200 px-3 py-1 text-xs font-medium text-gray-500 dark:border-gray-800 dark:text-gray-400", children: [
                /* @__PURE__ */ jsx(PlayCircle, { size: 13 }),
                " Video links"
              ] }),
              /* @__PURE__ */ jsx("h3", { className: "text-lg font-semibold text-gray-900 dark:text-white", children: "Video list" }),
              /* @__PURE__ */ jsx("p", { className: "text-sm text-gray-500 dark:text-gray-400", children: "Add readable video links and manage them independently from images." })
            ] }) }),
            /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
              /* @__PURE__ */ jsx(
                "input",
                {
                  type: "url",
                  value: videoInput,
                  onChange: (e) => setVideoInput(e.target.value),
                  onKeyDown: (e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleVideoAdd();
                    }
                  },
                  placeholder: "https://...",
                  className: "w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-white/20"
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: handleVideoAdd,
                  className: "rounded-2xl border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800",
                  children: "Add"
                }
              )
            ] }),
            errors.videoInput && /* @__PURE__ */ jsx("p", { className: "text-sm text-red-600 dark:text-red-400", children: errors.videoInput }),
            /* @__PURE__ */ jsxs("div", { className: "space-y-3", children: [
              (!formData.videos || formData.videos.length === 0) && /* @__PURE__ */ jsx("div", { className: "rounded-2xl border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400", children: "No video links yet." }),
              formData.videos?.map((video, index) => {
                const editing = videoEditingIndex === index;
                return /* @__PURE__ */ jsx("div", { className: "rounded-2xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-950", children: editing ? /* @__PURE__ */ jsxs("div", { className: "space-y-3", children: [
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      type: "url",
                      value: videoEditingValue,
                      onChange: (e) => setVideoEditingValue(e.target.value),
                      className: "w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-white/20"
                    }
                  ),
                  /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
                    /* @__PURE__ */ jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => handleVideoSave(index),
                        className: "rounded-2xl bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-black dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200",
                        children: "Save"
                      }
                    ),
                    /* @__PURE__ */ jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => {
                          setVideoEditingIndex(null);
                          setVideoEditingValue("");
                        },
                        className: "rounded-2xl border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800",
                        children: "Cancel"
                      }
                    )
                  ] })
                ] }) : /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-3", children: [
                  /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsx("p", { className: "truncate text-sm font-medium text-gray-900 dark:text-white", children: video }),
                    /* @__PURE__ */ jsxs("p", { className: "text-xs text-gray-500 dark:text-gray-400", children: [
                      "Video link ",
                      index + 1
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
                    /* @__PURE__ */ jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => {
                          setVideoEditingIndex(index);
                          setVideoEditingValue(video);
                        },
                        className: "rounded-xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-white dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900",
                        children: "Edit"
                      }
                    ),
                    /* @__PURE__ */ jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => handleOpenValue(video),
                        className: "rounded-xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-white dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900",
                        children: "Open"
                      }
                    ),
                    /* @__PURE__ */ jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => {
                          setFormData((prev) => ({
                            ...prev,
                            videos: prev.videos?.filter((_, currentIndex) => currentIndex !== index) || []
                          }));
                          markDirty();
                        },
                        className: "rounded-xl border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-900/20",
                        children: "Remove"
                      }
                    )
                  ] })
                ] }) }, `${video}-${index}`);
              })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
          /* @__PURE__ */ jsxs("div", { className: "space-y-4 rounded-3xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-3", children: [
              /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
                /* @__PURE__ */ jsxs("div", { className: "inline-flex items-center gap-2 rounded-full border border-gray-200 px-3 py-1 text-xs font-medium text-gray-500 dark:border-gray-800 dark:text-gray-400", children: [
                  /* @__PURE__ */ jsx(GripVertical, { size: 13 }),
                  " Gallery"
                ] }),
                /* @__PURE__ */ jsx("h3", { className: "text-lg font-semibold text-gray-900 dark:text-white", children: "Gallery order" }),
                /* @__PURE__ */ jsx("p", { className: "text-sm text-gray-500 dark:text-gray-400", children: "Use the larger space below to manage image order more comfortably." })
              ] }),
              /* @__PURE__ */ jsx(
                "input",
                {
                  ref: galleryAddRef,
                  type: "file",
                  accept: "image/*",
                  multiple: true,
                  className: "hidden",
                  onChange: async (e) => {
                    const files = Array.from(e.target.files || []);
                    if (files.length > 0) {
                      await addGalleryFiles(files);
                    }
                    e.target.value = "";
                  }
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => galleryAddRef.current?.click(),
                  className: "rounded-full border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800",
                  children: "Upload images"
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
              /* @__PURE__ */ jsx(
                "input",
                {
                  type: "text",
                  value: imageInput,
                  onChange: (e) => setImageInput(e.target.value),
                  onKeyDown: (e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addGalleryUrl();
                    }
                  },
                  placeholder: "Paste image URL",
                  className: "w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-white/20"
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: addGalleryUrl,
                  className: "rounded-2xl border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800",
                  children: "Add"
                }
              )
            ] }),
            galleryErrors.gallery && /* @__PURE__ */ jsx("p", { className: "text-sm text-red-600 dark:text-red-400", children: galleryErrors.gallery }),
            /* @__PURE__ */ jsx(
              "input",
              {
                ref: galleryReplaceRef,
                type: "file",
                accept: "image/*",
                className: "hidden",
                onChange: async (e) => {
                  const file = e.target.files?.[0];
                  const targetId = galleryReplaceTargetRef.current;
                  if (file && targetId) {
                    await replaceGalleryItem(targetId, file);
                  }
                  galleryReplaceTargetRef.current = null;
                  e.target.value = "";
                }
              }
            ),
            galleryItems.length === 0 ? /* @__PURE__ */ jsx("div", { className: "rounded-2xl border border-dashed border-gray-300 px-4 py-10 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400", children: "No gallery images yet. Add URLs or upload files to build the gallery." }) : /* @__PURE__ */ jsx("div", { className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4", children: galleryItems.map((item, index) => {
              const position = index + 1;
              const previewBroken = previewBrokenIds[item.id];
              const positionError = galleryErrors[item.id];
              const uploadError = galleryUploadErrors[item.id];
              const displayFileName = item.fileName || getFileNameFromPath(item.src);
              return /* @__PURE__ */ jsxs(
                "div",
                {
                  draggable: true,
                  onDragStart: () => setDraggedGalleryId(item.id),
                  onDragOver: (event) => event.preventDefault(),
                  onDrop: () => {
                    if (!draggedGalleryId || draggedGalleryId === item.id) return;
                    updateGalleryState((current) => {
                      const fromIndex = current.findIndex((entry) => entry.id === draggedGalleryId);
                      const toIndex = current.findIndex((entry) => entry.id === item.id);
                      if (fromIndex < 0 || toIndex < 0) return current;
                      const next = [...current];
                      const [moved] = next.splice(fromIndex, 1);
                      next.splice(toIndex, 0, moved);
                      return next;
                    });
                    setDraggedGalleryId(null);
                  },
                  className: "group space-y-3 rounded-3xl border border-gray-200 bg-gray-50 p-3 transition hover:border-gray-300 hover:shadow-sm dark:border-gray-800 dark:bg-gray-950 dark:hover:border-gray-700",
                  children: [
                    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3", children: [
                      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
                        /* @__PURE__ */ jsx("span", { className: "inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-white px-2 text-xs font-semibold text-gray-700 shadow-sm ring-1 ring-gray-200 dark:bg-gray-900 dark:text-gray-200 dark:ring-gray-800", children: position }),
                        /* @__PURE__ */ jsx("div", { className: "text-xs text-gray-500 dark:text-gray-400", children: "Gallery image" })
                      ] }),
                      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-xs", children: [
                        item.status === "uploading" && /* @__PURE__ */ jsx("span", { className: "rounded-full bg-gray-200 px-2 py-1 text-gray-700 dark:bg-gray-800 dark:text-gray-300", children: "Uploading" }),
                        item.status === "error" && /* @__PURE__ */ jsx("span", { className: "rounded-full bg-red-100 px-2 py-1 text-red-700 dark:bg-red-900/30 dark:text-red-200", children: "Error" })
                      ] })
                    ] }),
                    /* @__PURE__ */ jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => handleGalleryItemPreview(item.src),
                        className: "block w-full overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900",
                        children: item.src && !previewBroken && item.status !== "error" ? /* @__PURE__ */ jsx(
                          "img",
                          {
                            src: item.src,
                            alt: `Gallery image ${position}`,
                            onError: () => setPreviewBrokenIds((prev) => ({ ...prev, [item.id]: true })),
                            className: "aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          }
                        ) : /* @__PURE__ */ jsx("div", { className: "flex aspect-[4/3] items-center justify-center px-4 text-center text-sm text-gray-500 dark:text-gray-400", children: /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
                          /* @__PURE__ */ jsx(Image, { className: "mx-auto", size: 24 }),
                          /* @__PURE__ */ jsx("p", { children: item.status === "error" ? "Upload failed for this image." : "Preview unavailable." })
                        ] }) })
                      }
                    ),
                    /* @__PURE__ */ jsxs("div", { className: "space-y-1.5", children: [
                      /* @__PURE__ */ jsx("p", { className: "truncate text-sm font-medium text-gray-900 dark:text-white", children: displayFileName || "Gallery image" }),
                      /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-500 dark:text-gray-400", children: "Use the buttons below to reorder or replace this image." }),
                      item.status === "error" && (item.error || uploadError) && /* @__PURE__ */ jsx("p", { className: "text-xs text-red-600 dark:text-red-400", children: item.error || uploadError }),
                      positionError && /* @__PURE__ */ jsx("p", { className: "text-xs text-red-600 dark:text-red-400", children: positionError })
                    ] }),
                    /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
                      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
                        /* @__PURE__ */ jsxs(
                          "button",
                          {
                            type: "button",
                            onClick: () => moveGalleryItem(item.id, -1),
                            disabled: position === 1,
                            className: "inline-flex items-center justify-center gap-2 rounded-2xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900",
                            children: [
                              /* @__PURE__ */ jsx(ArrowLeft, { size: 14 }),
                              " Earlier"
                            ]
                          }
                        ),
                        /* @__PURE__ */ jsxs(
                          "button",
                          {
                            type: "button",
                            onClick: () => moveGalleryItem(item.id, 1),
                            disabled: position === galleryItems.length,
                            className: "inline-flex items-center justify-center gap-2 rounded-2xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900",
                            children: [
                              "Later ",
                              /* @__PURE__ */ jsx(ArrowRight, { size: 14 })
                            ]
                          }
                        )
                      ] }),
                      /* @__PURE__ */ jsxs("label", { className: "flex items-center gap-2 rounded-2xl border border-gray-300 bg-white px-3 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-900", children: [
                        /* @__PURE__ */ jsx("span", { className: "whitespace-nowrap text-gray-500 dark:text-gray-400", children: "Move to" }),
                        /* @__PURE__ */ jsx(
                          "input",
                          {
                            type: "number",
                            min: 1,
                            max: galleryItems.length,
                            value: galleryDrafts[item.id] || String(position),
                            onChange: (e) => {
                              setGalleryDrafts((prev) => ({ ...prev, [item.id]: e.target.value }));
                              setGalleryErrors((prev) => ({ ...prev, [item.id]: "" }));
                            },
                            onBlur: () => commitGalleryRank(item.id),
                            onKeyDown: (e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                commitGalleryRank(item.id);
                              }
                            },
                            className: "w-20 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm outline-none dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                          }
                        ),
                        /* @__PURE__ */ jsxs("span", { className: "text-xs text-gray-500 dark:text-gray-400", children: [
                          "of ",
                          galleryItems.length
                        ] })
                      ] }),
                      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
                        /* @__PURE__ */ jsxs(
                          "button",
                          {
                            type: "button",
                            onClick: () => handleGalleryItemPreview(item.src),
                            disabled: !item.src,
                            className: "inline-flex items-center justify-center gap-2 rounded-2xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900",
                            children: [
                              /* @__PURE__ */ jsx(ExternalLink, { size: 14 }),
                              " Preview"
                            ]
                          }
                        ),
                        /* @__PURE__ */ jsxs(
                          "button",
                          {
                            type: "button",
                            onClick: () => {
                              galleryReplaceTargetRef.current = item.id;
                              galleryReplaceRef.current?.click();
                            },
                            className: "inline-flex items-center justify-center gap-2 rounded-2xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-white dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900",
                            children: [
                              /* @__PURE__ */ jsx(Upload, { size: 14 }),
                              " Replace"
                            ]
                          }
                        )
                      ] }),
                      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
                        /* @__PURE__ */ jsxs(
                          "button",
                          {
                            type: "button",
                            onClick: () => setFormData((prev) => ({ ...prev, image: item.src })),
                            className: "inline-flex items-center justify-center gap-2 rounded-2xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-white dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900",
                            children: [
                              /* @__PURE__ */ jsx(Image, { size: 14 }),
                              " Use as cover"
                            ]
                          }
                        ),
                        /* @__PURE__ */ jsxs(
                          "button",
                          {
                            type: "button",
                            onClick: () => removeGalleryItem(item.id),
                            className: "inline-flex items-center justify-center gap-2 rounded-2xl border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-900/20",
                            children: [
                              /* @__PURE__ */ jsx(Trash2, { size: 14 }),
                              " Remove"
                            ]
                          }
                        )
                      ] })
                    ] })
                  ]
                },
                item.id
              );
            }) })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-4 rounded-3xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-3", children: [
              /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
                /* @__PURE__ */ jsxs("div", { className: "inline-flex items-center gap-2 rounded-full border border-gray-200 px-3 py-1 text-xs font-medium text-gray-500 dark:border-gray-800 dark:text-gray-400", children: [
                  /* @__PURE__ */ jsx(FolderOpen, { size: 13 }),
                  " Project images"
                ] }),
                /* @__PURE__ */ jsx("h3", { className: "text-lg font-semibold text-gray-900 dark:text-white", children: "Reuse saved images" }),
                /* @__PURE__ */ jsxs("p", { className: "text-sm text-gray-500 dark:text-gray-400", children: [
                  "Pick files that already exist in ",
                  /* @__PURE__ */ jsx("code", { children: "public/Projects/<folder>/images/" }),
                  " — no re-upload needed."
                ] })
              ] }),
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: loadPickerFolders,
                  disabled: pickerLoading,
                  className: "inline-flex items-center gap-2 rounded-full border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800",
                  children: [
                    /* @__PURE__ */ jsx(RefreshCw, { size: 14, className: pickerLoading ? "animate-spin" : "" }),
                    " Refresh"
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
              /* @__PURE__ */ jsxs(
                "select",
                {
                  value: pickerFolder,
                  onChange: (e) => {
                    setPickerFolder(e.target.value);
                    loadPickerImages(e.target.value);
                  },
                  className: "min-w-[14rem] flex-1 rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white",
                  children: [
                    /* @__PURE__ */ jsx("option", { value: "", children: "Select a project folder…" }),
                    pickerFolders.map((entry) => /* @__PURE__ */ jsxs("option", { value: entry.folder, children: [
                      entry.folder,
                      " (",
                      entry.imageCount,
                      ")"
                    ] }, entry.folder))
                  ]
                }
              ),
              /* @__PURE__ */ jsxs("code", { className: "rounded-xl bg-gray-100 px-3 py-2 text-xs text-gray-600 dark:bg-gray-950 dark:text-gray-300", children: [
                "this project → ",
                projectFolderName
              ] })
            ] }),
            pickerError && /* @__PURE__ */ jsx("p", { className: "text-sm text-red-600 dark:text-red-400", children: pickerError }),
            pickerLoading && pickerImages.length === 0 ? /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 rounded-2xl border border-gray-200 px-4 py-6 text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400", children: [
              /* @__PURE__ */ jsx(Loader2, { size: 16, className: "animate-spin" }),
              " Loading images…"
            ] }) : pickerImages.length > 0 ? /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx("div", { className: "grid max-h-80 grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3", children: pickerImages.map((path) => {
                const selected = pickerSelected.includes(path);
                const inGallery = galleryItems.some((item) => item.src === path);
                const isCover = formData.image === path;
                return /* @__PURE__ */ jsxs(
                  "div",
                  {
                    className: `overflow-hidden rounded-2xl border transition ${selected ? "border-gray-900 ring-2 ring-gray-900/20 dark:border-white dark:ring-white/20" : "border-gray-200 dark:border-gray-800"}`,
                    children: [
                      /* @__PURE__ */ jsxs(
                        "button",
                        {
                          type: "button",
                          onClick: () => togglePickerImage(path),
                          className: "relative block w-full",
                          title: selected ? "Deselect" : "Select",
                          children: [
                            /* @__PURE__ */ jsx("img", { src: path, alt: "", className: "h-24 w-full object-cover", loading: "lazy" }),
                            /* @__PURE__ */ jsxs("span", { className: "absolute left-1.5 top-1.5 flex flex-wrap gap-1", children: [
                              isCover && /* @__PURE__ */ jsx("span", { className: "rounded-full bg-green-600/90 px-2 py-0.5 text-[10px] font-medium text-white", children: "cover" }),
                              inGallery && /* @__PURE__ */ jsx("span", { className: "rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-medium text-white", children: "in gallery" })
                            ] })
                          ]
                        }
                      ),
                      /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-1 border-t border-gray-200 bg-white px-2 py-1.5 dark:border-gray-800 dark:bg-gray-900", children: [
                        /* @__PURE__ */ jsx("span", { className: "truncate text-[10px] text-gray-500 dark:text-gray-400", title: path, children: getFileNameFromPath(path) }),
                        /* @__PURE__ */ jsx(
                          "button",
                          {
                            type: "button",
                            onClick: () => usePickerImageAsCover(path),
                            title: "Use as cover image",
                            className: "flex-shrink-0 rounded-md border border-gray-200 p-1 text-gray-600 transition hover:bg-gray-100 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800",
                            children: /* @__PURE__ */ jsx(Image, { size: 11 })
                          }
                        )
                      ] })
                    ]
                  },
                  path
                );
              }) }),
              /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: addPickerSelectionToGallery,
                    disabled: pickerSelected.length === 0,
                    className: "rounded-2xl bg-gray-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200",
                    children: [
                      "Add ",
                      pickerSelected.length > 0 ? pickerSelected.length : "",
                      " to gallery"
                    ]
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setPickerSelected(pickerImages),
                    className: "rounded-2xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800",
                    children: "Select all"
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setPickerSelected([]),
                    disabled: pickerSelected.length === 0,
                    className: "rounded-2xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800",
                    children: "Clear"
                  }
                )
              ] })
            ] }) : pickerFolder ? /* @__PURE__ */ jsx("p", { className: "rounded-2xl border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400", children: "This folder has no images yet." }) : /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400", children: [
              /* @__PURE__ */ jsx("p", { className: "font-medium text-gray-700 dark:text-gray-200", children: "This project has no folder yet." }),
              /* @__PURE__ */ jsxs("p", { className: "mt-1", children: [
                "Upload a cover or gallery image above — it is saved to",
                " ",
                /* @__PURE__ */ jsxs("code", { className: "rounded bg-gray-100 px-1.5 py-0.5 text-xs dark:bg-gray-950", children: [
                  "/Projects/",
                  projectFolderName,
                  "/images/"
                ] }),
                " ",
                "and will show up here."
              ] })
            ] })
          ] })
        ] })
      ] }) }),
      activeTab === "links" && /* @__PURE__ */ jsx("section", { className: "space-y-6 rounded-2xl border border-gray-200 bg-gray-50/80 p-4 dark:border-gray-800 dark:bg-gray-800/50 md:p-5", children: /* @__PURE__ */ jsxs("div", { className: "grid gap-4 xl:grid-cols-3", children: [
        [
          { key: "github", label: "GitHub repository", description: "Use an http(s) repository URL." },
          { key: "demo", label: "Live demo", description: "Link to the hosted experience." }
        ].map((item) => /* @__PURE__ */ jsxs("div", { className: "space-y-3 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("h3", { className: "text-base font-semibold text-gray-900 dark:text-white", children: item.label }),
            /* @__PURE__ */ jsx("p", { className: "text-sm text-gray-500 dark:text-gray-400", children: item.description })
          ] }),
          /* @__PURE__ */ jsx("label", { htmlFor: item.key, className: "block text-sm font-medium text-gray-700 dark:text-gray-300", children: "URL" }),
          /* @__PURE__ */ jsx(
            "input",
            {
              id: item.key,
              "data-field": item.key,
              type: "url",
              value: formData.links?.[item.key] || "",
              onChange: (e) => handleLinkChange(item.key, e.target.value),
              placeholder: "https://...",
              className: `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:focus:ring-white/20 ${errors[item.key] ? "border-red-500" : "border-gray-300 dark:border-gray-700"} bg-white dark:bg-gray-900 dark:text-white`
            }
          ),
          errors[item.key] ? /* @__PURE__ */ jsx("p", { className: "text-sm text-red-600 dark:text-red-400", children: errors[item.key] }) : /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-500 dark:text-gray-400", children: "Optional. Leave blank if unavailable." }),
          /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-2", children: [
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => handleOpenValue(formData.links?.[item.key]),
                disabled: !formData.links?.[item.key],
                className: "rounded-xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800",
                children: [
                  /* @__PURE__ */ jsx(ExternalLink, { size: 14, className: "inline-block" }),
                  " Open"
                ]
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => handleLinkChange(item.key, ""),
                className: "rounded-xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800",
                children: "Clear"
              }
            )
          ] })
        ] }, item.key)),
        /* @__PURE__ */ jsxs("div", { className: "space-y-3 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 xl:col-span-1", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("h3", { className: "text-base font-semibold text-gray-900 dark:text-white", children: "Documentation" }),
            /* @__PURE__ */ jsx("p", { className: "text-sm text-gray-500 dark:text-gray-400", children: "Choose either a URL or an uploaded file." })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "inline-flex rounded-xl border border-gray-200 bg-gray-50 p-1 dark:border-gray-800 dark:bg-gray-950", children: [
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => handleDocModeSwitch("url"),
                className: `rounded-lg px-3 py-2 text-sm font-medium transition ${docMode === "url" ? "bg-white text-gray-900 shadow-sm dark:bg-gray-900 dark:text-white" : "text-gray-500 dark:text-gray-400"}`,
                children: "URL"
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => handleDocModeSwitch("upload"),
                className: `rounded-lg px-3 py-2 text-sm font-medium transition ${docMode === "upload" ? "bg-white text-gray-900 shadow-sm dark:bg-gray-900 dark:text-white" : "text-gray-500 dark:text-gray-400"}`,
                children: "Upload"
              }
            )
          ] }),
          docMode === "url" ? /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsx("label", { htmlFor: "docs", className: "block text-sm font-medium text-gray-700 dark:text-gray-300", children: "Documentation URL" }),
            /* @__PURE__ */ jsx(
              "input",
              {
                id: "docs",
                "data-field": "docs",
                type: "text",
                value: formData.links?.docs || "",
                onChange: (e) => handleLinkChange("docs", e.target.value),
                placeholder: "https://... or /assets/file.pdf",
                className: `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:focus:ring-white/20 ${errors.docs ? "border-red-500" : "border-gray-300 dark:border-gray-700"} bg-white dark:bg-gray-900 dark:text-white`
              }
            ),
            errors.docs ? /* @__PURE__ */ jsx("p", { className: "text-sm text-red-600 dark:text-red-400", children: errors.docs }) : /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-500 dark:text-gray-400", children: "Safe http(s) URLs and same-origin paths are allowed." })
          ] }) : /* @__PURE__ */ jsxs("div", { className: "space-y-3", children: [
            /* @__PURE__ */ jsx(
              "input",
              {
                ref: documentUploadRef,
                type: "file",
                accept: ".pdf,.doc,.docx,.txt",
                className: "hidden",
                onChange: async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    await handleDocumentUpload(file);
                  }
                  e.target.value = "";
                }
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => documentUploadRef.current?.click(),
                className: "w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800",
                children: "Upload document"
              }
            ),
            /* @__PURE__ */ jsxs("div", { className: "space-y-2 rounded-xl border border-dashed border-gray-300 px-4 py-3 text-sm dark:border-gray-700", children: [
              /* @__PURE__ */ jsx("p", { className: "text-gray-500 dark:text-gray-400", children: "Current file" }),
              /* @__PURE__ */ jsx("p", { className: "font-medium text-gray-900 dark:text-white", children: docFileLabel || "No document uploaded yet." }),
              /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-2", children: [
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => handleOpenValue(formData.links?.docs),
                    disabled: !formData.links?.docs,
                    className: "rounded-xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800",
                    children: [
                      /* @__PURE__ */ jsx(ExternalLink, { size: 14, className: "inline-block" }),
                      " Open document"
                    ]
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: handleDocClear,
                    className: "rounded-xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800",
                    children: "Clear"
                  }
                )
              ] })
            ] }),
            docUploadError && /* @__PURE__ */ jsx("p", { className: "text-sm text-red-600 dark:text-red-400", children: docUploadError }),
            errors.docs && /* @__PURE__ */ jsx("p", { className: "text-sm text-red-600 dark:text-red-400", children: errors.docs })
          ] })
        ] })
      ] }) }),
      activeTab === "advanced" && /* @__PURE__ */ jsx("section", { className: "space-y-6 rounded-2xl border border-gray-200 bg-gray-50/80 p-4 dark:border-gray-800 dark:bg-gray-800/50 md:p-5", children: /* @__PURE__ */ jsxs("div", { className: "grid gap-4 md:grid-cols-2 xl:grid-cols-3", children: [
        /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsx("label", { htmlFor: "slug", className: "block text-sm font-medium text-gray-700 dark:text-gray-300", children: "Slug" }),
          /* @__PURE__ */ jsx(
            "input",
            {
              id: "slug",
              "data-field": "slug",
              type: "text",
              name: "slug",
              value: formData.slug,
              onChange: (e) => {
                setSlugTouched(true);
                handleChange(e);
              },
              placeholder: "project-slug",
              className: "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-white/20"
            }
          ),
          /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-500 dark:text-gray-400", children: "Auto-generated from the title until you edit it manually." })
        ] }),
        mode === "create" && /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsx("label", { htmlFor: "projectId", className: "block text-sm font-medium text-gray-700 dark:text-gray-300", children: "Manual project ID *" }),
          /* @__PURE__ */ jsx(
            "input",
            {
              id: "projectId",
              "data-field": "projectId",
              type: "text",
              value: manualProjectId,
              onChange: (e) => {
                setManualProjectId(e.target.value);
                markDirty();
              },
              placeholder: "e.g. 11",
              className: `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:focus:ring-white/20 ${errors.projectId ? "border-red-500" : "border-gray-300 dark:border-gray-700"} bg-white dark:bg-gray-900 dark:text-white`
            }
          ),
          errors.projectId && /* @__PURE__ */ jsx("p", { className: "text-sm text-red-600 dark:text-red-400", children: errors.projectId })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsx("label", { htmlFor: "impactScore", className: "block text-sm font-medium text-gray-700 dark:text-gray-300", children: "Impact score" }),
          /* @__PURE__ */ jsx(
            "input",
            {
              id: "impactScore",
              "data-field": "impactScore",
              type: "number",
              min: 1,
              max: 20,
              value: Number.isNaN(formData.impactScore) ? "" : formData.impactScore,
              onChange: handleChange,
              name: "impactScore",
              className: `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:focus:ring-white/20 ${errors.impactScore ? "border-red-500" : "border-gray-300 dark:border-gray-700"} bg-white dark:bg-gray-900 dark:text-white`
            }
          ),
          errors.impactScore ? /* @__PURE__ */ jsx("p", { className: "text-sm text-red-600 dark:text-red-400", children: errors.impactScore }) : /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-500 dark:text-gray-400", children: "Allowed range: 1 to 20." })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsx("label", { htmlFor: "difficulty", className: "block text-sm font-medium text-gray-700 dark:text-gray-300", children: "Difficulty" }),
          /* @__PURE__ */ jsx(
            "select",
            {
              id: "difficulty",
              "data-field": "difficulty",
              name: "difficulty",
              value: Number.isNaN(formData.difficulty) ? "" : formData.difficulty,
              onChange: handleChange,
              className: `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:focus:ring-white/20 ${errors.difficulty ? "border-red-500" : "border-gray-300 dark:border-gray-700"} bg-white dark:bg-gray-900 dark:text-white`,
              children: DIFFICULTY_OPTIONS.map((option) => /* @__PURE__ */ jsx("option", { value: option.value, children: option.label }, option.value))
            }
          ),
          errors.difficulty && /* @__PURE__ */ jsx("p", { className: "text-sm text-red-600 dark:text-red-400", children: errors.difficulty })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsx("label", { htmlFor: "createdAt", className: "block text-sm font-medium text-gray-700 dark:text-gray-300", children: "Created date" }),
          /* @__PURE__ */ jsx(
            "input",
            {
              id: "createdAt",
              "data-field": "createdAt",
              type: "date",
              name: "createdAt",
              value: formData.createdAt || "",
              onChange: handleChange,
              className: "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-white/20"
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsx("label", { htmlFor: "completedAt", className: "block text-sm font-medium text-gray-700 dark:text-gray-300", children: "Completed date" }),
          /* @__PURE__ */ jsx(
            "input",
            {
              id: "completedAt",
              "data-field": "completedAt",
              type: "date",
              name: "completedAt",
              value: formData.completedAt || "",
              onChange: handleChange,
              className: "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-gray-900/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-white/20"
            }
          )
        ] })
      ] }) })
    ] }),
    renderActionRow()
  ] }) });
};
const API_BASE_URL = "/api";
const today = () => (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
const generateSlug = (title) => title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-");
function toContentLines(markdown) {
  const lines = [];
  let inFence = false;
  for (const line of markdown.replace(/\r\n/g, "\n").split("\n")) {
    const isFence = line.trim().startsWith("```") || line.trim().startsWith("~~~");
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
const BlogForm = ({
  initialData,
  onSubmit,
  onCancel,
  loading = false,
  mode = "create"
}) => {
  const buildFormData2 = () => ({
    slug: initialData?.slug || "",
    title: initialData?.title || "",
    excerpt: initialData?.excerpt || "",
    image: initialData?.image || "",
    readTime: initialData?.readTime || "5 min",
    tags: initialData?.tags || [],
    date: initialData?.date || today(),
    content: initialData?.content?.join("\n") || "",
    document: initialData?.document ?? null,
    featured: initialData?.featured || false
  });
  const [formData, setFormData] = useState({
    slug: initialData?.slug || "",
    title: initialData?.title || "",
    excerpt: initialData?.excerpt || "",
    image: initialData?.image || "",
    readTime: initialData?.readTime || "5 min",
    tags: initialData?.tags || [],
    date: initialData?.date || today(),
    content: initialData?.content?.join("\n") || "",
    document: initialData?.document ?? null,
    featured: initialData?.featured || false
  });
  const [tagInput, setTagInput] = useState("");
  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [documentUploading, setDocumentUploading] = useState(false);
  const [documentError, setDocumentError] = useState(null);
  const [imageError, setImageError] = useState(false);
  const fileInputRef = useRef(null);
  const documentInputRef = useRef(null);
  const [slugTouched, setSlugTouched] = useState(Boolean(initialData?.slug));
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    setFormData(buildFormData2());
    setSlugTouched(Boolean(initialData?.slug));
    setDirty(false);
    setErrors({});
    setUploadError(null);
    setDocumentError(null);
    setImageError(false);
  }, [initialData, mode]);
  useEffect(() => {
    const onBeforeUnload = (event) => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const uploadData = new FormData();
      uploadData.append("file", file);
      uploadData.append(
        "slug",
        formData.slug || generateSlug(formData.title) || "new-post"
      );
      const res = await fetch(`${API_BASE_URL}/upload/blog`, {
        method: "POST",
        body: uploadData
      });
      if (!res.ok) {
        const payload = await res.json().catch(() => null);
        throw new Error(payload?.error || `Upload failed (${res.status})`);
      }
      const result = await res.json();
      setFormData((prev) => ({ ...prev, image: result.filePath }));
      setImageError(false);
      setErrors((prev) => ({ ...prev, image: "" }));
      setDirty(true);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };
  const handleDocumentUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDocumentUploading(true);
    setDocumentError(null);
    try {
      const uploadData = new FormData();
      uploadData.append("file", file);
      uploadData.append(
        "slug",
        formData.slug || generateSlug(formData.title) || "new-post"
      );
      const res = await fetch(`${API_BASE_URL}/upload/blog-document`, {
        method: "POST",
        body: uploadData
      });
      if (!res.ok) {
        const payload = await res.json().catch(() => null);
        throw new Error(payload?.error || `Upload failed (${res.status})`);
      }
      const result = await res.json();
      setFormData((prev) => ({
        ...prev,
        document: {
          url: result.filePath,
          name: result.fileName || file.name,
          size: result.bytes ?? file.size
        }
      }));
      setDirty(true);
    } catch (err) {
      setDocumentError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setDocumentUploading(false);
      if (documentInputRef.current) documentInputRef.current.value = "";
    }
  };
  useEffect(() => {
    if (mode === "create" && formData.title && !slugTouched) {
      setFormData((prev) => ({ ...prev, slug: generateSlug(prev.title) }));
    }
  }, [formData.title, mode, slugTouched]);
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "slug") setSlugTouched(true);
    setFormData((prev) => ({ ...prev, [name]: value }));
    setDirty(true);
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };
  const handleCheckChange = (e) => {
    setFormData((prev) => ({ ...prev, featured: e.target.checked }));
    setDirty(true);
  };
  const addTag = () => {
    if (tagInput.trim()) {
      setFormData((prev) => ({ ...prev, tags: [.../* @__PURE__ */ new Set([...prev.tags, tagInput.trim()])] }));
      setTagInput("");
      setDirty(true);
    }
  };
  const removeTag = (tag) => {
    setFormData((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tag) }));
    setDirty(true);
  };
  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = "Title is required";
    if (!formData.slug.trim()) newErrors.slug = "Slug is required";
    else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(formData.slug.trim())) {
      newErrors.slug = "Use lowercase letters, numbers and single hyphens only";
    }
    if (!formData.excerpt.trim()) newErrors.excerpt = "Excerpt is required";
    if (!formData.image.trim()) newErrors.image = "Cover image is required — upload one or paste a path";
    if (!formData.content.trim()) newErrors.content = "Content is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (uploading || documentUploading) {
      setUploadError(
        uploading ? "Wait for the image upload to finish before saving." : "Wait for the document upload to finish before saving."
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
      featured: formData.featured
    };
    await onSubmit(data);
    setDirty(false);
  };
  const inputClass2 = (field) => `w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dark:bg-gray-700 dark:text-white dark:border-gray-600 ${errors[field] ? "border-red-500" : "border-gray-300 dark:border-gray-600"}`;
  return /* @__PURE__ */ jsxs("form", { onSubmit: handleSubmit, className: "overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900", children: [
    /* @__PURE__ */ jsxs("div", { className: "border-b border-gray-200 px-6 py-4 dark:border-gray-800", children: [
      /* @__PURE__ */ jsx("h2", { className: "text-2xl font-semibold text-gray-900 dark:text-white", children: mode === "create" ? "Create New Blog Post" : "Edit Blog Post" }),
      /* @__PURE__ */ jsx("p", { className: "mt-1 text-sm text-gray-500 dark:text-gray-400", children: "Keep the editor focused on the content that changes most often." })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "grid gap-6 p-6 lg:grid-cols-[minmax(0,1fr)_18rem]", children: [
      /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
        /* @__PURE__ */ jsxs("section", { className: "rounded-2xl border border-gray-200 p-5 dark:border-gray-800", children: [
          /* @__PURE__ */ jsx("h3", { className: "mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400", children: "Details" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-4 md:grid-cols-2", children: [
            /* @__PURE__ */ jsxs("div", { className: "md:col-span-2", children: [
              /* @__PURE__ */ jsx("label", { className: "mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300", children: "Title *" }),
              /* @__PURE__ */ jsx("input", { type: "text", name: "title", value: formData.title, onChange: handleChange, className: inputClass2("title"), placeholder: "Blog post title", "data-field": "title" }),
              errors.title && /* @__PURE__ */ jsx("p", { className: "mt-1 text-xs text-red-500", children: errors.title })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("label", { className: "mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300", children: "Slug" }),
              /* @__PURE__ */ jsx("input", { type: "text", name: "slug", value: formData.slug, onChange: handleChange, className: inputClass2("slug"), placeholder: "url-friendly-slug", "data-field": "slug" }),
              /* @__PURE__ */ jsx("p", { className: "mt-1 text-xs text-gray-500 dark:text-gray-400", children: "Auto-generated until manually edited." })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("label", { className: "mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300", children: "Read Time" }),
              /* @__PURE__ */ jsx("input", { type: "text", name: "readTime", value: formData.readTime, onChange: handleChange, className: inputClass2("readTime"), placeholder: "5 min", "data-field": "readTime" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "md:col-span-2", children: [
              /* @__PURE__ */ jsx("label", { className: "mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300", children: "Excerpt *" }),
              /* @__PURE__ */ jsx("textarea", { name: "excerpt", value: formData.excerpt, onChange: handleChange, rows: 4, className: inputClass2("excerpt"), placeholder: "Brief description of the post...", "data-field": "excerpt" }),
              errors.excerpt && /* @__PURE__ */ jsx("p", { className: "mt-1 text-xs text-red-500", children: errors.excerpt })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("section", { className: "rounded-2xl border border-gray-200 p-5 dark:border-gray-800", children: [
          /* @__PURE__ */ jsx("h3", { className: "mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400", children: "Media" }),
          /* @__PURE__ */ jsx("label", { className: "mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300", children: "Cover image *" }),
          uploadError && /* @__PURE__ */ jsxs("div", { className: "mb-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-200", children: [
            /* @__PURE__ */ jsx(AlertCircle, { size: 16, className: "mt-0.5 flex-shrink-0" }),
            /* @__PURE__ */ jsx("span", { className: "flex-1", children: uploadError }),
            /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setUploadError(null), className: "text-xs underline", children: "dismiss" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "mb-3 flex flex-wrap gap-2", children: [
            /* @__PURE__ */ jsx("input", { ref: fileInputRef, type: "file", accept: "image/*", onChange: handleImageUpload, className: "hidden", id: "blog-image-upload" }),
            /* @__PURE__ */ jsxs("label", { htmlFor: "blog-image-upload", className: "inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-gray-700 transition hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800", children: [
              /* @__PURE__ */ jsx(Upload, { size: 16, className: uploading ? "animate-pulse" : "" }),
              uploading ? "Uploading..." : formData.image ? "Change image" : "Upload image"
            ] }),
            formData.image && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => window.open(formData.image, "_blank", "noopener,noreferrer"),
                  className: "inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-700 transition hover:bg-gray-100 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800",
                  children: [
                    /* @__PURE__ */ jsx(ExternalLink, { size: 16 }),
                    " Open image"
                  ]
                }
              ),
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    setFormData((prev) => ({ ...prev, image: "" }));
                    setImageError(false);
                    setDirty(true);
                  },
                  className: "inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-900/20",
                  children: [
                    /* @__PURE__ */ jsx(Trash2, { size: 16 }),
                    " Remove image"
                  ]
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsx("input", { type: "text", name: "image", value: formData.image, onChange: (e) => {
            setImageError(false);
            handleChange(e);
          }, className: inputClass2("image"), placeholder: "/blog/my-post.webp or https://...", "data-field": "image" }),
          errors.image && /* @__PURE__ */ jsx("p", { className: "mt-1 text-xs text-red-500", children: errors.image }),
          /* @__PURE__ */ jsxs("p", { className: "mt-1 text-xs text-gray-500 dark:text-gray-400", children: [
            "Uploads are converted to WebP and saved as ",
            /* @__PURE__ */ jsx("code", { children: "/blog/<slug>.webp" }),
            "."
          ] }),
          formData.image && /* @__PURE__ */ jsx("div", { className: "mt-3 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800", children: imageError ? /* @__PURE__ */ jsx("p", { className: "bg-red-50 px-3 py-6 text-center text-xs text-red-600 dark:bg-red-900/20 dark:text-red-300", children: "This image could not be loaded. Check the path or upload a new file." }) : /* @__PURE__ */ jsx(
            "img",
            {
              src: formData.image,
              alt: "Cover preview",
              className: "h-40 w-full object-cover",
              onError: () => setImageError(true)
            },
            formData.image
          ) })
        ] }),
        /* @__PURE__ */ jsxs("section", { className: "rounded-2xl border border-gray-200 p-5 dark:border-gray-800", children: [
          /* @__PURE__ */ jsxs("div", { className: "mb-4 flex items-center justify-between gap-2", children: [
            /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400", children: "Document" }),
            /* @__PURE__ */ jsx("span", { className: "text-xs text-gray-400 dark:text-gray-500", children: "Optional" })
          ] }),
          /* @__PURE__ */ jsx("p", { className: "mb-3 text-xs text-gray-500 dark:text-gray-400", children: "Attach the full paper, deck or dataset. It is shown as a download card under the article." }),
          documentError && /* @__PURE__ */ jsxs("div", { className: "mb-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-200", children: [
            /* @__PURE__ */ jsx(AlertCircle, { size: 16, className: "mt-0.5 flex-shrink-0" }),
            /* @__PURE__ */ jsx("span", { className: "flex-1", children: documentError }),
            /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setDocumentError(null), className: "text-xs underline", children: "dismiss" })
          ] }),
          formData.document?.url ? /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-3 rounded-xl border border-gray-200 px-3 py-3 dark:border-gray-800 sm:flex-row sm:items-center sm:justify-between", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-2 text-sm text-gray-700 dark:text-gray-200", children: [
              /* @__PURE__ */ jsx(FileText, { size: 16, className: "flex-shrink-0 text-gray-400" }),
              /* @__PURE__ */ jsx("span", { className: "truncate", children: formData.document.name || formData.document.url })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex flex-shrink-0 gap-2", children: [
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => window.open(formData.document.url, "_blank", "noopener,noreferrer"),
                  className: "inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-700 transition hover:bg-gray-100 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800",
                  children: [
                    /* @__PURE__ */ jsx(ExternalLink, { size: 14 }),
                    " Open"
                  ]
                }
              ),
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    setFormData((prev) => ({ ...prev, document: null }));
                    setDirty(true);
                  },
                  className: "inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-900/20",
                  children: [
                    /* @__PURE__ */ jsx(Trash2, { size: 14 }),
                    " Remove"
                  ]
                }
              )
            ] })
          ] }) : /* @__PURE__ */ jsx("p", { className: "rounded-xl border border-dashed border-gray-300 px-3 py-4 text-center text-xs text-gray-500 dark:border-gray-700 dark:text-gray-400", children: "No document attached." }),
          /* @__PURE__ */ jsxs("div", { className: "mt-3 flex flex-wrap gap-2", children: [
            /* @__PURE__ */ jsx(
              "input",
              {
                ref: documentInputRef,
                type: "file",
                accept: ".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.md,.txt,.ipynb",
                onChange: handleDocumentUpload,
                className: "hidden",
                id: "blog-document-upload"
              }
            ),
            /* @__PURE__ */ jsxs("label", { htmlFor: "blog-document-upload", className: "inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-gray-700 transition hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800", children: [
              /* @__PURE__ */ jsx(Paperclip, { size: 16, className: documentUploading ? "animate-pulse" : "" }),
              documentUploading ? "Uploading..." : formData.document?.url ? "Replace document" : "Upload document"
            ] })
          ] }),
          /* @__PURE__ */ jsxs("p", { className: "mt-2 text-xs text-gray-500 dark:text-gray-400", children: [
            "PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX, CSV, MD, TXT — max 32 MB, saved as",
            " ",
            /* @__PURE__ */ jsx("code", { children: "/blog/documents/<slug>.<ext>" }),
            "."
          ] })
        ] }),
        /* @__PURE__ */ jsxs("section", { className: "rounded-2xl border border-gray-200 p-5 dark:border-gray-800", children: [
          /* @__PURE__ */ jsx("h3", { className: "mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400", children: "Tags" }),
          /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsx("input", { type: "text", value: tagInput, onChange: (e) => setTagInput(e.target.value), onKeyDown: (e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTag();
              }
            }, className: inputClass2("tags"), placeholder: "Add a tag..." }),
            /* @__PURE__ */ jsx("button", { type: "button", onClick: addTag, className: "rounded-lg bg-gray-900 px-4 py-2 text-white transition hover:bg-black dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200", children: "Add" })
          ] }),
          formData.tags.length > 0 && /* @__PURE__ */ jsx("div", { className: "mt-3 flex flex-wrap gap-2", children: formData.tags.map((tag) => /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-sm text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200", children: [
            tag,
            /* @__PURE__ */ jsx("button", { type: "button", onClick: () => removeTag(tag), className: "text-gray-500 hover:text-red-500", children: "×" })
          ] }, tag)) })
        ] }),
        /* @__PURE__ */ jsxs("section", { className: "rounded-2xl border border-gray-200 p-5 dark:border-gray-800", children: [
          /* @__PURE__ */ jsx("h3", { className: "mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400", children: "Content" }),
          /* @__PURE__ */ jsx("label", { className: "mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300", children: "Body *" }),
          /* @__PURE__ */ jsx("textarea", { name: "content", value: formData.content, onChange: handleChange, rows: 14, className: `${inputClass2("content")} font-mono text-sm`, placeholder: "Each line becomes a paragraph. Use ## for headings, - for lists, ```python for code blocks…", "data-field": "content" }),
          errors.content && /* @__PURE__ */ jsx("p", { className: "mt-1 text-xs text-red-500", children: errors.content }),
          /* @__PURE__ */ jsxs("p", { className: "mt-1 text-xs text-gray-500 dark:text-gray-400", children: [
            "Each non-empty line becomes a paragraph. Lines inside a",
            " ",
            /* @__PURE__ */ jsx("code", { children: "```" }),
            " fence keep their exact layout and render as a VS Code–style code block.",
            " ",
            /* @__PURE__ */ jsxs("span", { className: "font-medium", children: [
              toContentLines(formData.content).length,
              " paragraph(s),",
              " ",
              formData.content.trim() ? formData.content.trim().split(/\s+/).length : 0,
              " word(s)"
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("aside", { className: "space-y-6 lg:sticky lg:top-6 lg:self-start", children: [
        /* @__PURE__ */ jsxs("section", { className: "rounded-2xl border border-gray-200 p-5 dark:border-gray-800", children: [
          /* @__PURE__ */ jsx("h3", { className: "mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400", children: "Advanced" }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("label", { className: "mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300", children: "Publish Date" }),
              /* @__PURE__ */ jsx("input", { type: "date", name: "date", value: formData.date, onChange: handleChange, className: inputClass2("date"), "data-field": "date" }),
              /* @__PURE__ */ jsx("p", { className: "mt-1 text-xs text-gray-500 dark:text-gray-400", children: "Used for sorting the blog list." })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 rounded-xl border border-gray-200 px-3 py-3 dark:border-gray-800", children: [
              /* @__PURE__ */ jsx("input", { type: "checkbox", id: "featured", checked: formData.featured, onChange: handleCheckChange, className: "h-4 w-4 rounded border-gray-300 text-gray-900 focus:ring-gray-500 dark:border-gray-700" }),
              /* @__PURE__ */ jsx("label", { htmlFor: "featured", className: "text-sm font-medium text-gray-700 dark:text-gray-300", children: "Featured post" })
            ] }),
            /* @__PURE__ */ jsx("p", { className: "text-sm text-gray-500 dark:text-gray-400", children: "Saving preserves all current fields and upload behavior." })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("section", { className: "rounded-2xl border border-gray-200 p-5 dark:border-gray-800", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400", children: [
            /* @__PURE__ */ jsx(Upload, { size: 16 }),
            " Upload status"
          ] }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-gray-500 dark:text-gray-400", children: uploading ? "Uploading media..." : documentUploading ? "Uploading document..." : "No active upload" })
        ] }),
        (uploading || documentUploading) && /* @__PURE__ */ jsxs("p", { className: "rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-900/20 dark:text-amber-200", children: [
          uploading ? "Uploading media" : "Uploading document",
          " — saving is disabled until it finishes."
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex gap-3", children: [
          /* @__PURE__ */ jsx("button", { type: "button", onClick: onCancel, className: "flex-1 rounded-xl border border-gray-200 px-4 py-3 font-medium hover:bg-gray-100 dark:border-gray-800 dark:hover:bg-gray-800", children: "Cancel" }),
          /* @__PURE__ */ jsx("button", { type: "submit", disabled: loading || uploading || documentUploading, className: "flex-1 rounded-xl bg-gray-900 px-4 py-3 font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-gray-900", children: loading ? "Saving..." : uploading || documentUploading ? "Uploading..." : mode === "create" ? "Create Post" : "Save Changes" })
        ] })
      ] })
    ] })
  ] });
};
const AdminModal = ({
  open,
  title,
  subtitle,
  onClose,
  children,
  footer,
  wide = false
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose]);
  if (!open) return null;
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-gray-900/50 p-4 backdrop-blur-sm md:p-8",
      onClick: onClose,
      children: /* @__PURE__ */ jsxs(
        "div",
        {
          className: `my-4 w-full ${wide ? "max-w-3xl" : "max-w-xl"} rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900`,
          onClick: (event) => event.stopPropagation(),
          children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-4 border-b border-gray-200 px-5 py-4 dark:border-gray-800", children: [
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("h3", { className: "text-lg font-semibold text-gray-900 dark:text-white", children: title }),
                subtitle && /* @__PURE__ */ jsx("p", { className: "mt-0.5 text-sm text-gray-500 dark:text-gray-400", children: subtitle })
              ] }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  className: "rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200",
                  "aria-label": "Close",
                  children: /* @__PURE__ */ jsx(X, { size: 18 })
                }
              )
            ] }),
            /* @__PURE__ */ jsx("div", { className: "max-h-[70vh] overflow-y-auto px-5 py-4", children }),
            footer && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center justify-end gap-3 border-t border-gray-200 px-5 py-4 dark:border-gray-800", children: footer })
          ]
        }
      )
    }
  );
};
const IMPORT_TARGETS = ["projects", "blogs", "skills", "journey"];
const IMPORT_TARGET_LABELS = {
  projects: "Projects",
  blogs: "Blog posts",
  skills: "Skills",
  journey: "Journey"
};
async function importJsonFile(file, target) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("target", target);
  return requestJson(
    `${API_BASE_URL$1}/import/json`,
    { method: "POST", body: formData },
    "Failed to import JSON"
  );
}
const EMPTY_FORM = {
  category: SKILL_CATEGORIES[0],
  name: "",
  proficiency: "Intermediate",
  customCategory: "",
  icon: ""
};
const proficiencyStyles = (level) => {
  if (level === "Advanced") return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200";
  if (level === "Intermediate") return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200";
  return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200";
};
const SkillsManager = ({ onDataChanged }) => {
  const jsonFileInputRef = useRef(null);
  const iconFileInputRef = useRef(null);
  const initialLoadRef = useRef(true);
  const [skills, setSkills] = useState(FALLBACK_SKILLS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [iconUploading, setIconUploading] = useState(false);
  const [iconifyCollection, setIconifyCollection] = useState(ICONIFY_COLLECTIONS[0]);
  const [iconifyName, setIconifyName] = useState("");
  const [iconError, setIconError] = useState(false);
  useEffect(() => {
    loadSkills();
  }, []);
  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(null), 5e3);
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
      setError("Failed to load skills");
    } finally {
      setLoading(false);
    }
  };
  const categories = useMemo(() => {
    const fromData = skills.map((skill) => skill.category);
    return Array.from(/* @__PURE__ */ new Set([...SKILL_CATEGORIES, ...fromData]));
  }, [skills]);
  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return skills.filter((skill) => {
      const matchesCategory = categoryFilter === "all" || skill.category === categoryFilter;
      const matchesSearch = query === "" || skill.name.toLowerCase().includes(query) || skill.category.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [skills, categoryFilter, searchQuery]);
  const grouped = useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    for (const skill of filtered) {
      if (!map.has(skill.category)) map.set(skill.category, []);
      map.get(skill.category).push(skill);
    }
    return Array.from(map.entries());
  }, [filtered]);
  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      category: categoryFilter !== "all" ? categoryFilter : SKILL_CATEGORIES[0]
    });
    setIconifyName("");
    setIconError(false);
    setError(null);
    setModalOpen(true);
  };
  const openEdit = (skill) => {
    setEditing(skill);
    setForm({
      category: categories.includes(skill.category) ? skill.category : "custom",
      name: skill.name,
      proficiency: PROFICIENCY_LEVELS.includes(skill.proficiency) ? skill.proficiency : "Intermediate",
      customCategory: categories.includes(skill.category) ? "" : skill.category,
      icon: skill.icon ?? ""
    });
    setIconifyName("");
    setIconError(false);
    setError(null);
    setModalOpen(true);
  };
  const autoIcon = useMemo(() => getAutoIcon(form.name.trim()), [form.name]);
  const previewIcon = form.icon.trim() || autoIcon;
  const applyIconify = () => {
    const url = buildIconifyUrl(iconifyCollection, iconifyName);
    if (!url) {
      setError("Enter the Iconify icon name (e.g. python, react, postgresql)");
      return;
    }
    setIconError(false);
    setForm((prev) => ({ ...prev, icon: url }));
  };
  const handleIconUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIconUploading(true);
    setError(null);
    try {
      const filePath = await uploadSkillIcon(file);
      setIconError(false);
      setForm((prev) => ({ ...prev, icon: filePath }));
      setSuccess(`Uploaded icon ${filePath}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload icon");
    } finally {
      setIconUploading(false);
      if (iconFileInputRef.current) iconFileInputRef.current.value = "";
    }
  };
  const resolveCategory = () => (form.category === "custom" ? form.customCategory : form.category).trim();
  const handleSubmit = async (event) => {
    event.preventDefault();
    const category = resolveCategory();
    if (!category) {
      setError("Please choose or enter a category");
      return;
    }
    if (!form.name.trim()) {
      setError("Skill name is required");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        category,
        name: form.name.trim(),
        proficiency: form.proficiency,
        icon: form.icon.trim()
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
      setError(err instanceof Error ? err.message : "Failed to save skill");
    } finally {
      setSaving(false);
    }
  };
  const handleDelete = async (skill) => {
    if (!confirm(`Delete "${skill.name}" from ${skill.category}?`)) return;
    setSaving(true);
    setError(null);
    try {
      await deleteSkill(skill.id);
      setSuccess(`Deleted "${skill.name}"`);
      await loadSkills();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete skill");
    } finally {
      setSaving(false);
    }
  };
  const handleMove = async (skill, direction) => {
    const siblings = skills.filter((item) => item.category === skill.category);
    const siblingIndex = siblings.findIndex((item) => item.id === skill.id);
    const targetSibling = siblings[direction === "up" ? siblingIndex - 1 : siblingIndex + 1];
    if (!targetSibling) return;
    const next = [...skills];
    const currentIndex = next.findIndex((item) => item.id === skill.id);
    const targetIndex = next.findIndex((item) => item.id === targetSibling.id);
    next[currentIndex] = targetSibling;
    next[targetIndex] = skill;
    setSkills(next);
    setError(null);
    try {
      const saved = await replaceSkills(next);
      setSkills(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reorder skills");
      await loadSkills();
    }
  };
  const handleImportClick = () => jsonFileInputRef.current?.click();
  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setError(null);
    try {
      const result = await importJsonFile(file, "skills");
      setSuccess(`Imported ${result.importedCount} skills`);
      await loadSkills();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to import JSON");
    } finally {
      setImporting(false);
      if (jsonFileInputRef.current) jsonFileInputRef.current.value = "";
    }
  };
  const isCustomCategory = form.category === "custom";
  return /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("p", { className: "text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400", children: "Content management" }),
        /* @__PURE__ */ jsx("h2", { className: "text-2xl font-semibold tracking-tight md:text-3xl", children: "Skills library" }),
        /* @__PURE__ */ jsx("p", { className: "mt-1 text-sm text-gray-600 dark:text-gray-400", children: "Manage skill categories, proficiency levels and ordering shown in the Skills section." })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [
        /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300", children: [
          filtered.length,
          " of ",
          skills.length,
          " skills"
        ] }),
        /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            onClick: handleImportClick,
            disabled: importing,
            className: "inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800",
            children: [
              /* @__PURE__ */ jsx(Upload, { size: 16 }),
              " ",
              importing ? "Importing…" : "Import JSON"
            ]
          }
        ),
        /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            onClick: openCreate,
            className: "inline-flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-black dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200",
            children: [
              /* @__PURE__ */ jsx(Plus, { size: 16 }),
              " Add skill"
            ]
          }
        ),
        /* @__PURE__ */ jsx(
          "input",
          {
            ref: jsonFileInputRef,
            type: "file",
            accept: "application/json,.json",
            className: "hidden",
            onChange: handleImport
          }
        )
      ] })
    ] }),
    error && /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-900/20", children: [
      /* @__PURE__ */ jsx(AlertCircle, { size: 18, className: "mt-0.5 flex-shrink-0 text-red-500" }),
      /* @__PURE__ */ jsx("p", { className: "text-sm text-red-700 dark:text-red-200", children: error }),
      /* @__PURE__ */ jsx("button", { onClick: () => setError(null), className: "ml-auto text-sm text-red-500 hover:text-red-700", children: "Dismiss" })
    ] }),
    success && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-900/20", children: [
      /* @__PURE__ */ jsx(Check, { size: 18, className: "flex-shrink-0 text-green-600 dark:text-green-400" }),
      /* @__PURE__ */ jsx("p", { className: "text-sm text-green-700 dark:text-green-200", children: success })
    ] }),
    /* @__PURE__ */ jsx("section", { className: "rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900", children: /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-3 md:grid-cols-3", children: [
      /* @__PURE__ */ jsxs("label", { className: "flex items-center gap-3 rounded-xl border border-gray-200 px-3 py-2 dark:border-gray-800 md:col-span-2", children: [
        /* @__PURE__ */ jsx(Search, { size: 16, className: "text-gray-400" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            type: "text",
            placeholder: "Search skills...",
            value: searchQuery,
            onChange: (event) => setSearchQuery(event.target.value),
            className: "w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
          }
        )
      ] }),
      /* @__PURE__ */ jsxs(
        "select",
        {
          value: categoryFilter,
          onChange: (event) => setCategoryFilter(event.target.value),
          className: "rounded-xl border border-gray-200 bg-transparent px-3 py-2 text-sm outline-none dark:border-gray-800",
          children: [
            /* @__PURE__ */ jsx("option", { value: "all", children: "All categories" }),
            categories.map((category) => /* @__PURE__ */ jsx("option", { value: category, children: category }, category))
          ]
        }
      )
    ] }) }),
    loading ? /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center rounded-2xl border border-gray-200 bg-white py-20 dark:border-gray-800 dark:bg-gray-900", children: /* @__PURE__ */ jsx("div", { className: "h-12 w-12 animate-spin rounded-full border-b-2 border-gray-900 dark:border-white" }) }) : grouped.length === 0 ? /* @__PURE__ */ jsx("div", { className: "rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400", children: "No skills match your filters yet." }) : /* @__PURE__ */ jsx("div", { className: "space-y-5", children: grouped.map(([category, items]) => /* @__PURE__ */ jsxs(
      "section",
      {
        className: "overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900",
        children: [
          /* @__PURE__ */ jsxs("header", { className: "flex items-center justify-between gap-3 border-b border-gray-200 px-4 py-3 dark:border-gray-800", children: [
            /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold text-gray-900 dark:text-white", children: category }),
            /* @__PURE__ */ jsx("span", { className: "rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300", children: items.length })
          ] }),
          /* @__PURE__ */ jsx("ul", { className: "divide-y divide-gray-200 dark:divide-gray-800", children: items.map((skill) => {
            const siblings = skills.filter((item) => item.category === skill.category);
            const position = siblings.findIndex((item) => item.id === skill.id);
            const icon = resolveSkillIcon(skill.icon, skill.name);
            return /* @__PURE__ */ jsxs("li", { className: "flex flex-wrap items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/60", children: [
              icon ? /* @__PURE__ */ jsx(
                "img",
                {
                  src: icon,
                  alt: "",
                  className: "h-6 w-6 flex-shrink-0 object-contain",
                  onError: (event) => {
                    event.target.style.visibility = "hidden";
                  }
                }
              ) : /* @__PURE__ */ jsx("span", { className: "h-6 w-6 flex-shrink-0 rounded-full bg-gray-100 dark:bg-gray-800" }),
              /* @__PURE__ */ jsx("span", { className: "min-w-[9rem] flex-1 text-sm font-medium text-gray-900 dark:text-white", children: skill.name }),
              /* @__PURE__ */ jsx("span", { className: `rounded-full px-2.5 py-0.5 text-xs font-medium ${proficiencyStyles(skill.proficiency)}`, children: skill.proficiency }),
              /* @__PURE__ */ jsxs("div", { className: "ml-auto inline-flex items-center gap-1", children: [
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => handleMove(skill, "up"),
                    disabled: position === 0,
                    title: "Move up",
                    className: "rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100 disabled:opacity-30 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800",
                    children: /* @__PURE__ */ jsx(ArrowUp, { size: 14 })
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => handleMove(skill, "down"),
                    disabled: position === siblings.length - 1,
                    title: "Move down",
                    className: "rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100 disabled:opacity-30 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800",
                    children: /* @__PURE__ */ jsx(ArrowDown, { size: 14 })
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => openEdit(skill),
                    className: "rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800",
                    children: "Edit"
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => handleDelete(skill),
                    className: "rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-900/20",
                    title: "Delete",
                    children: /* @__PURE__ */ jsx(Trash2, { size: 14 })
                  }
                )
              ] })
            ] }, skill.id);
          }) })
        ]
      },
      category
    )) }),
    /* @__PURE__ */ jsx(
      AdminModal,
      {
        open: modalOpen,
        title: editing ? "Edit skill" : "Add skill",
        subtitle: editing ? `Updating "${editing.name}"` : "Add a new skill to the Skills section",
        onClose: () => setModalOpen(false),
        footer: /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => setModalOpen(false),
              className: "rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800",
              children: "Cancel"
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "submit",
              form: "skill-form",
              disabled: saving,
              className: "rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-black disabled:opacity-50 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200",
              children: saving ? "Saving…" : editing ? "Save changes" : "Add skill"
            }
          )
        ] }),
        children: /* @__PURE__ */ jsxs("form", { id: "skill-form", onSubmit: handleSubmit, className: "space-y-4", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-200", children: "Skill name" }),
            /* @__PURE__ */ jsx(
              "input",
              {
                type: "text",
                value: form.name,
                onChange: (event) => setForm((prev) => ({ ...prev, name: event.target.value })),
                placeholder: "e.g. React",
                className: "w-full rounded-xl border border-gray-200 bg-transparent px-3 py-2.5 text-sm outline-none focus:border-gray-400 dark:border-gray-800 dark:focus:border-gray-600"
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-200", children: "Category" }),
            /* @__PURE__ */ jsxs(
              "select",
              {
                value: form.category,
                onChange: (event) => setForm((prev) => ({ ...prev, category: event.target.value })),
                className: "w-full rounded-xl border border-gray-200 bg-transparent px-3 py-2.5 text-sm outline-none dark:border-gray-800",
                children: [
                  categories.map((category) => /* @__PURE__ */ jsx("option", { value: category, children: category }, category)),
                  /* @__PURE__ */ jsx("option", { value: "custom", children: "Custom category…" })
                ]
              }
            )
          ] }),
          isCustomCategory && /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-200", children: "New category name" }),
            /* @__PURE__ */ jsx(
              "input",
              {
                type: "text",
                value: form.customCategory,
                onChange: (event) => setForm((prev) => ({ ...prev, customCategory: event.target.value })),
                placeholder: "e.g. Cloud & Infrastructure",
                className: "w-full rounded-xl border border-gray-200 bg-transparent px-3 py-2.5 text-sm outline-none focus:border-gray-400 dark:border-gray-800 dark:focus:border-gray-600"
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-200", children: "Proficiency" }),
            /* @__PURE__ */ jsx("div", { className: "flex gap-2", children: PROFICIENCY_LEVELS.map((level) => /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => setForm((prev) => ({ ...prev, proficiency: level })),
                className: `flex-1 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${form.proficiency === level ? "border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900" : "border-gray-200 text-gray-700 hover:bg-gray-100 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800"}`,
                children: level
              },
              level
            )) })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-gray-200 p-3 dark:border-gray-800", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3", children: [
              /* @__PURE__ */ jsx("span", { className: "text-sm font-medium text-gray-700 dark:text-gray-200", children: "Icon" }),
              /* @__PURE__ */ jsx("span", { className: "text-xs text-gray-400 dark:text-gray-500", children: form.icon.trim() ? "Custom icon" : autoIcon ? "Auto — detected from name" : "No icon found for this name" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "mt-3 flex items-start gap-3", children: [
              /* @__PURE__ */ jsx("div", { className: "flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950", children: previewIcon && !iconError ? /* @__PURE__ */ jsx(
                "img",
                {
                  src: previewIcon,
                  alt: "",
                  className: "h-6 w-6 object-contain",
                  onError: () => setIconError(true)
                },
                previewIcon
              ) : /* @__PURE__ */ jsx(ImageIcon, { size: 18, className: "text-gray-400" }) }),
              /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1 space-y-2", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      type: "text",
                      value: form.icon,
                      onChange: (event) => {
                        setIconError(false);
                        setForm((prev) => ({ ...prev, icon: event.target.value }));
                      },
                      placeholder: "https://api.iconify.design/devicon/python.svg  or  /Skills/logos/python.svg",
                      className: "w-full rounded-xl border border-gray-200 bg-transparent px-3 py-2.5 text-sm outline-none focus:border-gray-400 dark:border-gray-800 dark:focus:border-gray-600"
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => {
                        setIconError(false);
                        setForm((prev) => ({ ...prev, icon: "" }));
                      },
                      title: "Reset to the icon detected from the name",
                      className: "flex-shrink-0 rounded-xl border border-gray-200 p-2.5 text-gray-500 transition hover:bg-gray-100 dark:border-gray-800 dark:text-gray-400 dark:hover:bg-gray-800",
                      children: /* @__PURE__ */ jsx(RotateCcw, { size: 14 })
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
                  /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400", children: [
                    /* @__PURE__ */ jsx(Link2, { size: 12 }),
                    " Iconify"
                  ] }),
                  /* @__PURE__ */ jsx(
                    "select",
                    {
                      value: iconifyCollection,
                      onChange: (event) => setIconifyCollection(event.target.value),
                      className: "rounded-lg border border-gray-200 bg-transparent px-2 py-1.5 text-xs outline-none dark:border-gray-800",
                      children: ICONIFY_COLLECTIONS.map((collection) => /* @__PURE__ */ jsx("option", { value: collection, children: collection }, collection))
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      type: "text",
                      value: iconifyName,
                      onChange: (event) => setIconifyName(event.target.value),
                      placeholder: "python",
                      className: "w-28 rounded-lg border border-gray-200 bg-transparent px-2 py-1.5 text-xs outline-none focus:border-gray-400 dark:border-gray-800 dark:focus:border-gray-600"
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: applyIconify,
                      className: "rounded-lg bg-gray-900 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-black dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200",
                      children: "Use URL"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      ref: iconFileInputRef,
                      type: "file",
                      accept: ".svg,image/svg+xml,image/*",
                      className: "hidden",
                      onChange: handleIconUpload
                    }
                  ),
                  /* @__PURE__ */ jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => iconFileInputRef.current?.click(),
                      disabled: iconUploading,
                      className: "inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800",
                      children: [
                        /* @__PURE__ */ jsx(Upload, { size: 12 }),
                        " ",
                        iconUploading ? "Uploading…" : "Upload SVG / image"
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxs("span", { className: "text-xs text-gray-400 dark:text-gray-500", children: [
                    "Saved as ",
                    /* @__PURE__ */ jsx("code", { children: "/Skills/logos/<name>.svg" }),
                    " (images become .webp, max 1 MB)"
                  ] })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("p", { className: "mt-3 text-xs text-gray-500 dark:text-gray-400", children: [
              "Leave empty to keep the icon detected from the skill name (see",
              " ",
              /* @__PURE__ */ jsx("code", { children: "src/lib/utils/iconify.ts" }),
              "). Icon names for Iconify can be found on",
              " ",
              /* @__PURE__ */ jsx("span", { className: "font-medium", children: "iconify.design" }),
              "."
            ] })
          ] })
        ] })
      }
    )
  ] });
};
const JOURNEY_META = {
  experience: { label: "Work Experience", singular: "experience", icon: /* @__PURE__ */ jsx(Briefcase, { size: 16 }) },
  education: { label: "Education", singular: "education entry", icon: /* @__PURE__ */ jsx(GraduationCap, { size: 16 }) },
  certifications: { label: "Certifications", singular: "certification", icon: /* @__PURE__ */ jsx(Award, { size: 16 }) }
};
const toList = (value) => value.split(/[,\n]/).map((part) => part.trim()).filter(Boolean);
const toListText = (value) => Array.isArray(value) ? value.join(", ") : "";
const toLineList = (value) => value.split("\n").map((part) => part.trim()).filter(Boolean);
function itemToForm(type, item) {
  if (type === "experience") {
    return {
      company: item.company ?? "",
      role: item.role ?? "",
      date: item.date ?? "",
      location: item.location ?? "",
      description: item.description ?? "",
      skills: toListText(item.skills)
    };
  }
  if (type === "education") {
    return {
      degree: item.degree ?? "",
      field: item.field ?? "",
      institution: item.institution ?? "",
      location: item.location ?? "",
      date: item.date ?? "",
      status: item.status ?? "completed",
      description: item.description ?? "",
      focusAreas: toListText(item.focusAreas)
    };
  }
  return {
    name: item.name ?? "",
    issuer: item.issuer ?? "",
    date: item.date ?? "",
    status: item.status ?? "active",
    description: item.description ?? "",
    credentialUrl: Array.isArray(item.credentialUrl) ? item.credentialUrl.join("\n") : item.credentialUrl ?? "",
    credentialId: item.credentialId ?? "",
    skills: toListText(item.skills),
    image: item.image ?? ""
  };
}
function formToPayload(type, form) {
  if (type === "experience") {
    return {
      company: form.company,
      role: form.role,
      date: form.date,
      location: form.location,
      description: form.description,
      skills: toList(form.skills)
    };
  }
  if (type === "education") {
    return {
      degree: form.degree,
      field: form.field,
      institution: form.institution,
      location: form.location,
      date: form.date,
      status: form.status,
      description: form.description,
      focusAreas: toList(form.focusAreas)
    };
  }
  return {
    name: form.name,
    issuer: form.issuer,
    date: form.date,
    status: form.status,
    description: form.description,
    credentialUrl: form.credentialUrl.split("\n").map((part) => part.trim()).filter(Boolean),
    credentialId: form.credentialId,
    skills: toList(form.skills),
    image: form.image
  };
}
function describeItem(type, item) {
  if (type === "experience") {
    return { primary: item.company || "Untitled company", secondary: item.role || "—", meta: item.date };
  }
  if (type === "education") {
    return {
      primary: `${item.degree || "Degree"}${item.field ? ` — ${item.field}` : ""}`,
      secondary: item.institution || "—",
      meta: item.date
    };
  }
  return { primary: item.name || "Untitled certification", secondary: item.issuer || "—", meta: item.date };
}
const inputClass = "w-full rounded-xl border border-gray-200 bg-transparent px-3 py-2.5 text-sm outline-none focus:border-gray-400 dark:border-gray-800 dark:focus:border-gray-600";
const labelClass = "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-200";
const JourneyManager = ({ onDataChanged }) => {
  const jsonFileInputRef = useRef(null);
  const badgeInputRef = useRef(null);
  const credentialInputRef = useRef(null);
  const initialLoadRef = useRef(true);
  const [journey, setJourney] = useState(JOURNEY_FALLBACK);
  const [activeType, setActiveType] = useState("experience");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [badgeUploading, setBadgeUploading] = useState(false);
  const [credentialUploading, setCredentialUploading] = useState(false);
  const [credentialUrlInput, setCredentialUrlInput] = useState("");
  const [badgeError, setBadgeError] = useState(false);
  useEffect(() => {
    loadJourney();
  }, []);
  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(null), 5e3);
    return () => clearTimeout(timer);
  }, [success]);
  const loadJourney = async () => {
    setLoading(true);
    setError(null);
    try {
      setJourney(await getJourney());
      if (initialLoadRef.current) initialLoadRef.current = false;
      else onDataChanged?.();
    } catch {
      setError("Failed to load journey data");
    } finally {
      setLoading(false);
    }
  };
  const items = journey[activeType] ?? [];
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
    certifications: journey.certifications.length
  };
  const resetIconState = () => {
    setCredentialUrlInput("");
    setBadgeError(false);
  };
  const openCreate = () => {
    setEditing(null);
    setForm(itemToForm(activeType, {}));
    resetIconState();
    setError(null);
    setModalOpen(true);
  };
  const openEdit = (item) => {
    setEditing(item);
    setForm(itemToForm(activeType, item));
    resetIconState();
    setError(null);
    setModalOpen(true);
  };
  const handleMove = async (item, direction) => {
    const current = journey[activeType] ?? [];
    const index = current.findIndex((entry) => entry.id === item.id);
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (index === -1 || targetIndex < 0 || targetIndex >= current.length) return;
    const next = [...current];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    const previous = journey;
    setJourney((prev) => ({ ...prev, [activeType]: next }));
    setReordering(true);
    setError(null);
    try {
      const saved = await replaceJourneyType(activeType, next);
      setJourney((prev) => ({ ...prev, [activeType]: saved }));
    } catch (err) {
      setJourney(previous);
      setError(err instanceof Error ? err.message : "Failed to reorder");
    } finally {
      setReordering(false);
    }
  };
  const credentialImages = useMemo(
    () => toLineList(form.credentialUrl ?? ""),
    [form.credentialUrl]
  );
  const setCredentialImages = (images) => setField("credentialUrl", images.join("\n"));
  const uploadCertificateImage = async (file, target) => {
    const setUploading = target === "badge" ? setBadgeUploading : setCredentialUploading;
    setUploading(true);
    setError(null);
    try {
      const filePath = await uploadCertificationImage(file);
      if (target === "badge") {
        setBadgeError(false);
        setField("image", filePath);
      } else {
        setCredentialImages([...credentialImages, filePath]);
      }
      setSuccess(`Uploaded ${filePath}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };
  const handleBadgeUpload = async (event) => {
    const file = event.target.files?.[0];
    if (file) await uploadCertificateImage(file, "badge");
    if (badgeInputRef.current) badgeInputRef.current.value = "";
  };
  const handleCredentialUpload = async (event) => {
    const file = event.target.files?.[0];
    if (file) await uploadCertificateImage(file, "credential");
    if (credentialInputRef.current) credentialInputRef.current.value = "";
  };
  const addCredentialUrl = () => {
    const value = credentialUrlInput.trim();
    if (!value) return;
    setCredentialImages([...credentialImages, value]);
    setCredentialUrlInput("");
  };
  const removeCredentialImage = (index) => setCredentialImages(credentialImages.filter((_, i) => i !== index));
  const moveCredentialImage = (index, direction) => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= credentialImages.length) return;
    const next = [...credentialImages];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    setCredentialImages(next);
  };
  const handleSubmit = async (event) => {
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
      setError(err instanceof Error ? err.message : "Failed to save entry");
    } finally {
      setSaving(false);
    }
  };
  const handleDelete = async (item) => {
    const { primary } = describeItem(activeType, item);
    if (!confirm(`Delete "${primary}"? This action cannot be undone.`)) return;
    setSaving(true);
    setError(null);
    try {
      await deleteJourneyItem(activeType, item.id);
      setSuccess(`Deleted "${primary}"`);
      await loadJourney();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete entry");
    } finally {
      setSaving(false);
    }
  };
  const handleImportClick = () => jsonFileInputRef.current?.click();
  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setError(null);
    try {
      const result = await importJsonFile(file, "journey");
      setSuccess(`Imported ${result.importedCount} journey entries`);
      await loadJourney();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to import JSON");
    } finally {
      setImporting(false);
      if (jsonFileInputRef.current) jsonFileInputRef.current.value = "";
    }
  };
  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const renderFields = () => {
    if (activeType === "experience") {
      return /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-4 md:grid-cols-2", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: labelClass, children: "Company *" }),
            /* @__PURE__ */ jsx("input", { className: inputClass, value: form.company ?? "", onChange: (event) => setField("company", event.target.value) })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: labelClass, children: "Role *" }),
            /* @__PURE__ */ jsx("input", { className: inputClass, value: form.role ?? "", onChange: (event) => setField("role", event.target.value) })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: labelClass, children: "Date" }),
            /* @__PURE__ */ jsx("input", { className: inputClass, placeholder: "April 2025 - June 2025", value: form.date ?? "", onChange: (event) => setField("date", event.target.value) })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: labelClass, children: "Location" }),
            /* @__PURE__ */ jsx("input", { className: inputClass, value: form.location ?? "", onChange: (event) => setField("location", event.target.value) })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: labelClass, children: "Description" }),
          /* @__PURE__ */ jsx("textarea", { rows: 5, className: inputClass, value: form.description ?? "", onChange: (event) => setField("description", event.target.value) })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: labelClass, children: "Skills (comma separated)" }),
          /* @__PURE__ */ jsx("input", { className: inputClass, placeholder: "Python, Django, PostgreSQL", value: form.skills ?? "", onChange: (event) => setField("skills", event.target.value) })
        ] })
      ] });
    }
    if (activeType === "education") {
      return /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-4 md:grid-cols-2", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: labelClass, children: "Degree *" }),
            /* @__PURE__ */ jsx("input", { className: inputClass, placeholder: "Master", value: form.degree ?? "", onChange: (event) => setField("degree", event.target.value) })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: labelClass, children: "Field of study *" }),
            /* @__PURE__ */ jsx("input", { className: inputClass, value: form.field ?? "", onChange: (event) => setField("field", event.target.value) })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: labelClass, children: "Institution *" }),
            /* @__PURE__ */ jsx("input", { className: inputClass, value: form.institution ?? "", onChange: (event) => setField("institution", event.target.value) })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: labelClass, children: "Location" }),
            /* @__PURE__ */ jsx("input", { className: inputClass, value: form.location ?? "", onChange: (event) => setField("location", event.target.value) })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: labelClass, children: "Date" }),
            /* @__PURE__ */ jsx("input", { className: inputClass, placeholder: "2025 – 2027", value: form.date ?? "", onChange: (event) => setField("date", event.target.value) })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: labelClass, children: "Status" }),
            /* @__PURE__ */ jsxs("select", { className: inputClass, value: form.status ?? "completed", onChange: (event) => setField("status", event.target.value), children: [
              /* @__PURE__ */ jsx("option", { value: "completed", children: "Completed" }),
              /* @__PURE__ */ jsx("option", { value: "in-progress", children: "In progress" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: labelClass, children: "Description" }),
          /* @__PURE__ */ jsx("textarea", { rows: 4, className: inputClass, value: form.description ?? "", onChange: (event) => setField("description", event.target.value) })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: labelClass, children: "Focus areas (comma separated)" }),
          /* @__PURE__ */ jsx("input", { className: inputClass, placeholder: "Machine Learning, NLP, Big Data", value: form.focusAreas ?? "", onChange: (event) => setField("focusAreas", event.target.value) })
        ] })
      ] });
    }
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-4 md:grid-cols-2", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: labelClass, children: "Certification name *" }),
          /* @__PURE__ */ jsx("input", { className: inputClass, value: form.name ?? "", onChange: (event) => setField("name", event.target.value) })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: labelClass, children: "Issuer" }),
          /* @__PURE__ */ jsx("input", { className: inputClass, placeholder: "ALX Africa", value: form.issuer ?? "", onChange: (event) => setField("issuer", event.target.value) })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: labelClass, children: "Date" }),
          /* @__PURE__ */ jsx("input", { className: inputClass, value: form.date ?? "", onChange: (event) => setField("date", event.target.value) })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: labelClass, children: "Status" }),
          /* @__PURE__ */ jsxs("select", { className: inputClass, value: form.status ?? "active", onChange: (event) => setField("status", event.target.value), children: [
            /* @__PURE__ */ jsx("option", { value: "active", children: "Active" }),
            /* @__PURE__ */ jsx("option", { value: "in-progress", children: "In progress" }),
            /* @__PURE__ */ jsx("option", { value: "expired", children: "Expired" })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: labelClass, children: "Credential ID" }),
          /* @__PURE__ */ jsx("input", { className: inputClass, value: form.credentialId ?? "", onChange: (event) => setField("credentialId", event.target.value) })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { className: labelClass, children: "Description" }),
        /* @__PURE__ */ jsx("textarea", { rows: 4, className: inputClass, value: form.description ?? "", onChange: (event) => setField("description", event.target.value) })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { className: labelClass, children: "Skill list (comma separated)" }),
        /* @__PURE__ */ jsx("input", { className: inputClass, value: form.skills ?? "", onChange: (event) => setField("skills", event.target.value) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-gray-200 p-3 dark:border-gray-800", children: [
        /* @__PURE__ */ jsx("span", { className: "text-sm font-medium text-gray-700 dark:text-gray-200", children: "Badge image" }),
        /* @__PURE__ */ jsx("p", { className: "mt-0.5 text-xs text-gray-500 dark:text-gray-400", children: "Shown as the small badge on the certification card." }),
        /* @__PURE__ */ jsxs("div", { className: "mt-3 flex items-start gap-3", children: [
          /* @__PURE__ */ jsx("div", { className: "flex h-16 w-16 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950", children: form.image && !badgeError ? /* @__PURE__ */ jsx(
            "img",
            {
              src: form.image,
              alt: "",
              className: "h-full w-full object-contain",
              onError: () => setBadgeError(true)
            },
            form.image
          ) : /* @__PURE__ */ jsx(ImageIcon, { size: 20, className: "text-gray-400" }) }),
          /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1 space-y-2", children: [
            /* @__PURE__ */ jsx(
              "input",
              {
                type: "text",
                className: inputClass,
                placeholder: "/Experience/certifications/alx.webp or https://...",
                value: form.image ?? "",
                onChange: (event) => {
                  setBadgeError(false);
                  setField("image", event.target.value);
                }
              }
            ),
            /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
              /* @__PURE__ */ jsx(
                "input",
                {
                  ref: badgeInputRef,
                  type: "file",
                  accept: "image/*",
                  className: "hidden",
                  onChange: handleBadgeUpload
                }
              ),
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => badgeInputRef.current?.click(),
                  disabled: badgeUploading,
                  className: "inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800",
                  children: [
                    /* @__PURE__ */ jsx(Upload, { size: 12 }),
                    badgeUploading ? "Uploading…" : form.image ? "Change image" : "Upload image"
                  ]
                }
              ),
              form.image && /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    setBadgeError(false);
                    setField("image", "");
                  },
                  className: "inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-900/20",
                  children: [
                    /* @__PURE__ */ jsx(Trash2, { size: 12 }),
                    " Remove"
                  ]
                }
              ),
              form.image && /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => window.open(form.image, "_blank", "noopener,noreferrer"),
                  className: "rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800",
                  children: "Open"
                }
              )
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-gray-200 p-3 dark:border-gray-800", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsxs("span", { className: "text-sm font-medium text-gray-700 dark:text-gray-200", children: [
            "Certificate images",
            /* @__PURE__ */ jsxs("span", { className: "ml-2 text-xs font-normal text-gray-400 dark:text-gray-500", children: [
              credentialImages.length,
              " image",
              credentialImages.length === 1 ? "" : "s"
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
            /* @__PURE__ */ jsx(
              "input",
              {
                ref: credentialInputRef,
                type: "file",
                accept: "image/*",
                className: "hidden",
                onChange: handleCredentialUpload
              }
            ),
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => credentialInputRef.current?.click(),
                disabled: credentialUploading,
                className: "inline-flex items-center gap-1.5 rounded-lg bg-gray-900 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-black disabled:opacity-50 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200",
                children: [
                  /* @__PURE__ */ jsx(Plus, { size: 12 }),
                  credentialUploading ? "Uploading…" : "Upload certificate"
                ]
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsx("p", { className: "mt-1 text-xs text-gray-500 dark:text-gray-400", children: "Shown in the gallery on the certification card. Drag-free reorder with the arrows." }),
        credentialImages.length > 0 ? /* @__PURE__ */ jsx("ul", { className: "mt-3 space-y-2", children: credentialImages.map((image, index) => /* @__PURE__ */ jsxs(
          "li",
          {
            className: "flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 p-2 dark:border-gray-800",
            children: [
              /* @__PURE__ */ jsx(
                "img",
                {
                  src: image,
                  alt: "",
                  className: "h-12 w-12 flex-shrink-0 rounded-lg border border-gray-200 object-cover dark:border-gray-800",
                  onError: (event) => {
                    event.target.style.opacity = "0.25";
                  }
                }
              ),
              /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate text-xs text-gray-600 dark:text-gray-300", children: image }),
              /* @__PURE__ */ jsxs("div", { className: "ml-auto inline-flex items-center gap-1", children: [
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => moveCredentialImage(index, "up"),
                    disabled: index === 0,
                    title: "Move up",
                    className: "rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100 disabled:opacity-30 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800",
                    children: /* @__PURE__ */ jsx(ArrowUp, { size: 12 })
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => moveCredentialImage(index, "down"),
                    disabled: index === credentialImages.length - 1,
                    title: "Move down",
                    className: "rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100 disabled:opacity-30 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800",
                    children: /* @__PURE__ */ jsx(ArrowDown, { size: 12 })
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => removeCredentialImage(index),
                    title: "Remove image",
                    className: "rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-900/20",
                    children: /* @__PURE__ */ jsx(Trash2, { size: 12 })
                  }
                )
              ] })
            ]
          },
          `${image}-${index}`
        )) }) : /* @__PURE__ */ jsx("p", { className: "mt-3 rounded-xl border border-dashed border-gray-300 py-6 text-center text-xs text-gray-500 dark:border-gray-700 dark:text-gray-400", children: "No certificate images yet." }),
        /* @__PURE__ */ jsxs("div", { className: "mt-3 flex gap-2", children: [
          /* @__PURE__ */ jsx(
            "input",
            {
              type: "text",
              className: inputClass,
              placeholder: "…or paste an image path / URL and press Add",
              value: credentialUrlInput,
              onChange: (event) => setCredentialUrlInput(event.target.value),
              onKeyDown: (event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addCredentialUrl();
                }
              }
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: addCredentialUrl,
              className: "flex-shrink-0 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800",
              children: "Add"
            }
          )
        ] })
      ] })
    ] });
  };
  return /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("p", { className: "text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400", children: "Content management" }),
        /* @__PURE__ */ jsx("h2", { className: "text-2xl font-semibold tracking-tight md:text-3xl", children: "My Journey" }),
        /* @__PURE__ */ jsx("p", { className: "mt-1 text-sm text-gray-600 dark:text-gray-400", children: "Manage work experience, education and certifications displayed in the Journey section." })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [
        /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300", children: [
          filtered.length,
          " of ",
          items.length,
          " entries"
        ] }),
        /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            onClick: handleImportClick,
            disabled: importing,
            className: "inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800",
            children: [
              /* @__PURE__ */ jsx(Upload, { size: 16 }),
              " ",
              importing ? "Importing…" : "Import JSON"
            ]
          }
        ),
        /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            onClick: openCreate,
            className: "inline-flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-black dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200",
            children: [
              /* @__PURE__ */ jsx(Plus, { size: 16 }),
              " Add ",
              JOURNEY_META[activeType].singular
            ]
          }
        ),
        /* @__PURE__ */ jsx(
          "input",
          {
            ref: jsonFileInputRef,
            type: "file",
            accept: "application/json,.json",
            className: "hidden",
            onChange: handleImport
          }
        )
      ] })
    ] }),
    error && /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-900/20", children: [
      /* @__PURE__ */ jsx(AlertCircle, { size: 18, className: "mt-0.5 flex-shrink-0 text-red-500" }),
      /* @__PURE__ */ jsx("p", { className: "text-sm text-red-700 dark:text-red-200", children: error }),
      /* @__PURE__ */ jsx("button", { onClick: () => setError(null), className: "ml-auto text-sm text-red-500 hover:text-red-700", children: "Dismiss" })
    ] }),
    success && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-900/20", children: [
      /* @__PURE__ */ jsx(Check, { size: 18, className: "flex-shrink-0 text-green-600 dark:text-green-400" }),
      /* @__PURE__ */ jsx("p", { className: "text-sm text-green-700 dark:text-green-200", children: success })
    ] }),
    /* @__PURE__ */ jsx("section", { className: "rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900", children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-3 md:flex-row md:items-center", children: [
      /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2", children: Object.keys(JOURNEY_META).map((type) => /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onClick: () => {
            setActiveType(type);
            setSearchQuery("");
          },
          className: `inline-flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${activeType === type ? "border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900" : "border-gray-200 text-gray-700 hover:bg-gray-100 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800"}`,
          children: [
            JOURNEY_META[type].icon,
            JOURNEY_META[type].label,
            /* @__PURE__ */ jsx("span", { className: "text-xs opacity-70", children: counts[type] })
          ]
        },
        type
      )) }),
      /* @__PURE__ */ jsxs("label", { className: "flex items-center gap-3 rounded-xl border border-gray-200 px-3 py-2 dark:border-gray-800 md:ml-auto md:w-72", children: [
        /* @__PURE__ */ jsx(Search, { size: 16, className: "text-gray-400" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            type: "text",
            placeholder: `Search ${JOURNEY_META[activeType].label.toLowerCase()}...`,
            value: searchQuery,
            onChange: (event) => setSearchQuery(event.target.value),
            className: "w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
          }
        )
      ] })
    ] }) }),
    loading ? /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center rounded-2xl border border-gray-200 bg-white py-20 dark:border-gray-800 dark:bg-gray-900", children: /* @__PURE__ */ jsx("div", { className: "h-12 w-12 animate-spin rounded-full border-b-2 border-gray-900 dark:border-white" }) }) : filtered.length === 0 ? /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400", children: [
      "No ",
      JOURNEY_META[activeType].label.toLowerCase(),
      " yet. Use “Add ",
      JOURNEY_META[activeType].singular,
      "” to create one."
    ] }) : /* @__PURE__ */ jsx("section", { className: "overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900", children: /* @__PURE__ */ jsx("ul", { className: "divide-y divide-gray-200 dark:divide-gray-800", children: filtered.map((item) => {
      const { primary, secondary, meta } = describeItem(activeType, item);
      const position = items.findIndex((entry) => entry.id === item.id);
      const isFiltered = searchQuery.trim() !== "";
      return /* @__PURE__ */ jsxs("li", { className: "flex flex-wrap items-center gap-4 px-4 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/60", children: [
        /* @__PURE__ */ jsxs("div", { className: "min-w-[12rem] flex-1", children: [
          /* @__PURE__ */ jsx("p", { className: "text-sm font-medium text-gray-900 dark:text-white", children: primary }),
          /* @__PURE__ */ jsx("p", { className: "mt-0.5 text-xs text-gray-500 dark:text-gray-400", children: secondary })
        ] }),
        activeType !== "experience" && "status" in item && /* @__PURE__ */ jsx("span", { className: "rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300", children: item.status }),
        /* @__PURE__ */ jsx("span", { className: "w-40 text-xs text-gray-500 dark:text-gray-400", children: meta || "—" }),
        /* @__PURE__ */ jsx("span", { className: "text-xs text-gray-400 dark:text-gray-500", children: item.id }),
        /* @__PURE__ */ jsxs("div", { className: "ml-auto inline-flex items-center gap-2", children: [
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => handleMove(item, "up"),
              disabled: isFiltered || reordering || position <= 0,
              title: isFiltered ? "Clear the search to reorder" : "Move up",
              className: "rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100 disabled:opacity-30 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800",
              children: /* @__PURE__ */ jsx(ArrowUp, { size: 14 })
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => handleMove(item, "down"),
              disabled: isFiltered || reordering || position === items.length - 1,
              title: isFiltered ? "Clear the search to reorder" : "Move down",
              className: "rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100 disabled:opacity-30 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800",
              children: /* @__PURE__ */ jsx(ArrowDown, { size: 14 })
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => openEdit(item),
              className: "rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800",
              children: "Edit"
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => handleDelete(item),
              className: "rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-900/20",
              title: "Delete",
              children: /* @__PURE__ */ jsx(Trash2, { size: 14 })
            }
          )
        ] })
      ] }, item.id);
    }) }) }),
    /* @__PURE__ */ jsx(
      AdminModal,
      {
        open: modalOpen,
        wide: true,
        title: editing ? `Edit ${JOURNEY_META[activeType].singular}` : `Add ${JOURNEY_META[activeType].singular}`,
        subtitle: JOURNEY_META[activeType].label,
        onClose: () => setModalOpen(false),
        footer: /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => setModalOpen(false),
              className: "rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800",
              children: "Cancel"
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "submit",
              form: "journey-form",
              disabled: saving,
              className: "rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-black disabled:opacity-50 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200",
              children: saving ? "Saving…" : editing ? "Save changes" : "Create entry"
            }
          )
        ] }),
        children: /* @__PURE__ */ jsx("form", { id: "journey-form", onSubmit: handleSubmit, className: "space-y-4", children: renderFields() })
      }
    )
  ] });
};
const EMPTY_COLLECTIONS = {
  projects: [],
  blogs: [],
  skills: [],
  journey: { experience: [], education: [], certifications: [] }
};
function useAdminCollections() {
  const [collections, setCollections] = useState(EMPTY_COLLECTIONS);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);
  const [lastLoadedAt, setLastLoadedAt] = useState(null);
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);
  const refresh = useCallback(async (options) => {
    if (!options?.silent) setStatus("loading");
    try {
      const [projects, blogs, skills, journey] = await Promise.all([
        getAllProjects(),
        getAllBlogs(),
        getAllSkills(),
        getJourney()
      ]);
      if (!mountedRef.current) return;
      setCollections({
        projects: Array.isArray(projects) ? projects : [],
        blogs: Array.isArray(blogs) ? blogs : [],
        skills: Array.isArray(skills) ? skills : [],
        journey: normalizeJourney(journey)
      });
      setStatus("ready");
      setError(null);
      setLastLoadedAt(Date.now());
    } catch (err) {
      if (!mountedRef.current) return;
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed to load content");
    }
  }, []);
  useEffect(() => {
    refresh();
  }, [refresh]);
  return { collections, status, error, lastLoadedAt, refresh };
}
function normalizeJourney(journey) {
  return {
    experience: Array.isArray(journey?.experience) ? journey.experience : [],
    education: Array.isArray(journey?.education) ? journey.education : [],
    certifications: Array.isArray(journey?.certifications) ? journey.certifications : []
  };
}
const SUCCESS_TIMEOUT = 5e3;
function useAdminNotices() {
  const [notices, setNotices] = useState([]);
  const nextIdRef = useRef(1);
  const timersRef = useRef([]);
  const dismiss = useCallback((id) => {
    setNotices((current) => current.filter((notice) => notice.id !== id));
  }, []);
  const notify = useCallback(
    (notice) => {
      const id = nextIdRef.current++;
      setNotices((current) => [...current, { ...notice, id }]);
      if (notice.tone === "success" || notice.tone === "info") {
        const timer = window.setTimeout(() => dismiss(id), SUCCESS_TIMEOUT);
        timersRef.current.push(timer);
      }
    },
    [dismiss]
  );
  const clear = useCallback(() => setNotices([]), []);
  useEffect(
    () => () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
    },
    []
  );
  return { notices, notify, dismiss, clear };
}
const EXPORT_DATASETS = [
  {
    id: "projects",
    label: "Projects",
    description: "Titles, categories, metrics, media, links and gallery order.",
    fileName: "projects",
    count: (c) => c.projects.length,
    items: (c) => c.projects.map((project) => ({
      id: project.id,
      label: project.title || "Untitled project",
      hint: project.category
    })),
    select: (c, ids) => ids ? c.projects.filter((project) => ids.includes(project.id)) : c.projects
  },
  {
    id: "blogs",
    label: "Blog posts",
    description: "Posts with cover images, tags, reading time and content.",
    fileName: "blogs",
    count: (c) => c.blogs.length,
    items: (c) => c.blogs.map((blog) => ({
      id: blog.id,
      label: blog.title || "Untitled post",
      hint: blog.date
    })),
    select: (c, ids) => ids ? c.blogs.filter((blog) => ids.includes(blog.id)) : c.blogs
  },
  {
    id: "skills",
    label: "Skills",
    description: "Every skill with its category, proficiency and icon.",
    fileName: "skills",
    count: (c) => c.skills.length,
    items: (c) => c.skills.map((skill) => ({
      id: skill.id,
      label: skill.name || "Unnamed skill",
      hint: skill.category
    })),
    select: (c, ids) => ids ? c.skills.filter((skill) => ids.includes(skill.id)) : c.skills
  },
  {
    id: "journey",
    label: "Journey",
    description: "Work experience, education and certifications.",
    fileName: "journey",
    count: (c) => c.journey.experience.length + c.journey.education.length + c.journey.certifications.length,
    items: (c) => [
      ...c.journey.experience.map((item) => ({
        id: item.id,
        label: item.role || "Untitled role",
        hint: `Experience · ${item.company}`
      })),
      ...c.journey.education.map((item) => ({
        id: item.id,
        label: item.degree || "Untitled degree",
        hint: `Education · ${item.institution}`
      })),
      ...c.journey.certifications.map((item) => ({
        id: item.id,
        label: item.name || "Untitled certification",
        hint: `Certification · ${item.issuer}`
      }))
    ],
    select: (c, ids) => ids ? {
      experience: c.journey.experience.filter((item) => ids.includes(item.id)),
      education: c.journey.education.filter((item) => ids.includes(item.id)),
      certifications: c.journey.certifications.filter((item) => ids.includes(item.id))
    } : c.journey
  }
];
EXPORT_DATASETS.map((dataset) => dataset.id);
function getExportDataset(id) {
  return EXPORT_DATASETS.find((dataset) => dataset.id === id);
}
function getDatasetItems(collections, id) {
  return getExportDataset(id)?.items(collections) ?? [];
}
function getDatasetCounts(collections) {
  return EXPORT_DATASETS.reduce(
    (counts, dataset) => ({ ...counts, [dataset.id]: dataset.count(collections) }),
    {}
  );
}
const TONES$1 = {
  error: {
    wrapper: "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-900/20",
    icon: "text-red-500",
    title: "text-red-800 dark:text-red-200",
    body: "text-red-700 dark:text-red-300"
  },
  success: {
    wrapper: "border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-900/20",
    icon: "text-green-600 dark:text-green-400",
    title: "text-green-800 dark:text-green-200",
    body: "text-green-700 dark:text-green-300"
  },
  warning: {
    wrapper: "border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-900/20",
    icon: "text-amber-600 dark:text-amber-400",
    title: "text-amber-900 dark:text-amber-200",
    body: "text-amber-800 dark:text-amber-300"
  },
  info: {
    wrapper: "border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-900/20",
    icon: "text-blue-600 dark:text-blue-400",
    title: "text-blue-900 dark:text-blue-200",
    body: "text-blue-800 dark:text-blue-300"
  }
};
const ICONS = {
  error: AlertCircle,
  success: CheckCircle2,
  warning: TriangleAlert,
  info: Info
};
const AdminAlert = ({
  tone = "info",
  title,
  children,
  onDismiss,
  className
}) => {
  const styles = TONES$1[tone];
  const Icon = ICONS[tone];
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: tone === "error" ? "alert" : "status",
      className: cn("flex items-start gap-3 rounded-xl border p-4", styles.wrapper, className),
      children: [
        /* @__PURE__ */ jsx(Icon, { size: 18, className: cn("mt-0.5 flex-shrink-0", styles.icon) }),
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1 text-sm", children: [
          title && /* @__PURE__ */ jsx("p", { className: cn("font-semibold", styles.title), children: title }),
          /* @__PURE__ */ jsx("div", { className: cn(!title && "font-medium", styles.body), children })
        ] }),
        onDismiss && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: onDismiss,
            "aria-label": "Dismiss",
            className: cn("rounded-lg p-1 transition hover:bg-black/5 dark:hover:bg-white/10", styles.icon),
            children: /* @__PURE__ */ jsx(X, { size: 16 })
          }
        )
      ]
    }
  );
};
const VARIANT_STYLES = {
  primary: "bg-gray-900 text-white hover:bg-black border border-transparent dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200",
  secondary: "border border-gray-200 bg-white text-gray-700 hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800",
  ghost: "border border-transparent text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white",
  danger: "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-900 dark:bg-red-900/20 dark:text-red-200 dark:hover:bg-red-900/30"
};
const SIZE_STYLES = {
  sm: "px-3 py-2 text-xs",
  md: "px-4 py-2.5 text-sm"
};
const AdminButton = ({
  variant = "secondary",
  size = "md",
  icon: Icon,
  loading = false,
  disabled,
  className,
  children,
  type = "button",
  ...rest
}) => /* @__PURE__ */ jsxs(
  "button",
  {
    ...rest,
    type,
    disabled: disabled || loading,
    className: cn(
      "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition disabled:cursor-not-allowed disabled:opacity-50",
      VARIANT_STYLES[variant],
      SIZE_STYLES[size],
      className
    ),
    children: [
      loading ? /* @__PURE__ */ jsx(Loader2, { size: size === "sm" ? 14 : 16, className: "animate-spin" }) : Icon && /* @__PURE__ */ jsx(Icon, { size: size === "sm" ? 14 : 16 }),
      children
    ]
  }
);
const AdminEmptyState = ({
  icon: Icon = Inbox,
  title,
  description,
  action
}) => /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center dark:border-gray-700 dark:bg-gray-900", children: [
  /* @__PURE__ */ jsx("span", { className: "flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-300", children: /* @__PURE__ */ jsx(Icon, { size: 22 }) }),
  /* @__PURE__ */ jsx("p", { className: "text-base font-semibold text-gray-900 dark:text-white", children: title }),
  description && /* @__PURE__ */ jsx("p", { className: "max-w-md text-sm text-gray-600 dark:text-gray-400", children: description }),
  action && /* @__PURE__ */ jsx("div", { className: "mt-2", children: action })
] });
const TONES = {
  default: "border border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white",
  accent: "border border-amber-200 text-amber-600 hover:bg-amber-50 dark:border-amber-900 dark:text-amber-300 dark:hover:bg-amber-900/20",
  danger: "border border-transparent text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
};
const AdminIconButton = ({
  icon: Icon,
  label,
  tone = "default",
  active = false,
  className,
  type = "button",
  ...rest
}) => /* @__PURE__ */ jsx(
  "button",
  {
    ...rest,
    type,
    title: label,
    "aria-label": label,
    className: cn(
      "inline-flex h-8 w-8 items-center justify-center rounded-lg transition disabled:cursor-not-allowed disabled:opacity-40",
      TONES[tone],
      active && "bg-amber-50 dark:bg-amber-900/20",
      className
    ),
    children: /* @__PURE__ */ jsx(Icon, { size: 15 })
  }
);
const AdminPanel = ({
  className,
  children,
  ...rest
}) => /* @__PURE__ */ jsx(
  "div",
  {
    ...rest,
    className: cn(
      "rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900",
      className
    ),
    children
  }
);
const AdminSearchField = ({
  value,
  onChange,
  placeholder = "Search…",
  className,
  ariaLabel
}) => /* @__PURE__ */ jsxs(
  "label",
  {
    className: cn(
      "flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-3 py-2 dark:border-gray-800 dark:bg-gray-900",
      className
    ),
    children: [
      /* @__PURE__ */ jsx(Search, { size: 16, className: "flex-shrink-0 text-gray-400" }),
      /* @__PURE__ */ jsx(
        "input",
        {
          type: "search",
          value,
          "aria-label": ariaLabel ?? placeholder,
          placeholder,
          onChange: (event) => onChange(event.target.value),
          className: "w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
        }
      )
    ]
  }
);
const AdminSectionHeader = ({
  eyebrow = "Content management",
  title,
  description,
  actions
}) => /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between", children: [
  /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
    eyebrow && /* @__PURE__ */ jsx("p", { className: "text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400", children: eyebrow }),
    /* @__PURE__ */ jsx("h2", { className: "text-2xl font-semibold tracking-tight md:text-3xl", children: title }),
    description && /* @__PURE__ */ jsx("p", { className: "mt-1 max-w-2xl text-sm text-gray-600 dark:text-gray-400", children: description })
  ] }),
  actions && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-3", children: actions })
] });
const AdminSelect = ({
  value,
  options,
  onChange,
  ariaLabel,
  className
}) => /* @__PURE__ */ jsx(
  "select",
  {
    value,
    "aria-label": ariaLabel,
    onChange: (event) => onChange(event.target.value),
    className: cn(
      "rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 outline-none dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200",
      className
    ),
    children: options.map((option) => /* @__PURE__ */ jsx("option", { value: option.value, children: option.label }, option.value))
  }
);
const TONE_STYLES = {
  default: {
    icon: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200",
    value: "text-gray-900 dark:text-white"
  },
  accent: {
    icon: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-200",
    value: "text-gray-900 dark:text-white"
  },
  success: {
    icon: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-200",
    value: "text-gray-900 dark:text-white"
  },
  warning: {
    icon: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-200",
    value: "text-gray-900 dark:text-white"
  }
};
const AdminStatCard = ({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
  onClick
}) => {
  const styles = TONE_STYLES[tone];
  const interactive = Boolean(onClick);
  const content = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-3", children: [
      /* @__PURE__ */ jsx("p", { className: "text-xs font-medium uppercase tracking-[0.14em] text-gray-500 dark:text-gray-400", children: label }),
      Icon && /* @__PURE__ */ jsx("span", { className: cn("flex h-9 w-9 items-center justify-center rounded-xl", styles.icon), children: /* @__PURE__ */ jsx(Icon, { size: 18 }) })
    ] }),
    /* @__PURE__ */ jsx("p", { className: cn("mt-3 text-3xl font-semibold tracking-tight", styles.value), children: value }),
    hint && /* @__PURE__ */ jsx("p", { className: "mt-1 text-xs text-gray-500 dark:text-gray-400", children: hint })
  ] });
  const baseClass = cn(
    "rounded-2xl border border-gray-200 bg-white p-5 text-left shadow-sm dark:border-gray-800 dark:bg-gray-900",
    interactive && "transition hover:border-gray-300 hover:shadow-md dark:hover:border-gray-700"
  );
  if (!interactive) return /* @__PURE__ */ jsx("div", { className: baseClass, children: content });
  return /* @__PURE__ */ jsx("button", { type: "button", onClick, className: cn(baseClass, "w-full"), children: content });
};
function toTimestamp(value) {
  if (!value) return 0;
  const direct = new Date(value).getTime();
  if (!Number.isNaN(direct)) return direct;
  return 0;
}
function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(void 0, {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}
function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;
  return `${value >= 10 || exponent === 0 ? Math.round(value) : value.toFixed(1)} ${units[exponent]}`;
}
function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}
const sum = (values) => values.reduce((total, value) => total + value, 0);
const average = (values) => values.length === 0 ? 0 : Math.round(sum(values) / values.length * 10) / 10;
function countBy(values, knownOrder = []) {
  const counts = /* @__PURE__ */ new Map();
  for (const value of values) {
    const key = value?.trim() || "Uncategorised";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const ordered = knownOrder.filter((key) => counts.has(key));
  const rest = Array.from(counts.keys()).filter((key) => !knownOrder.includes(key)).sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0) || a.localeCompare(b));
  return [...ordered, ...rest].map((label) => ({ label, count: counts.get(label) ?? 0 }));
}
function latestProject(projects) {
  if (projects.length === 0) return null;
  const [project] = [...projects].sort(
    (a, b) => toTimestamp(b.createdAt) - toTimestamp(a.createdAt) || a.title.localeCompare(b.title)
  );
  return {
    id: `project-${project.id}`,
    title: project.title,
    subtitle: getCategoryMeta(project.category).label,
    date: project.createdAt ?? void 0,
    kind: "project"
  };
}
function latestBlog(blogs) {
  if (blogs.length === 0) return null;
  const [blog] = [...blogs].sort(
    (a, b) => toTimestamp(b.date) - toTimestamp(a.date) || a.title.localeCompare(b.title)
  );
  return {
    id: `blog-${blog.id}`,
    title: blog.title,
    subtitle: blog.readTime ? `${blog.readTime} read` : "Blog post",
    date: blog.date,
    kind: "blog"
  };
}
function flattenJourney(journey) {
  return [
    ...journey.experience.map((item) => ({
      item,
      type: "Experience",
      title: item.role,
      subtitle: item.company
    })),
    ...journey.education.map((item) => ({
      item,
      type: "Education",
      title: item.degree,
      subtitle: item.institution
    })),
    ...journey.certifications.map((item) => ({
      item,
      type: "Certification",
      title: item.name,
      subtitle: item.issuer
    }))
  ];
}
function latestJourney(journey) {
  const entries = flattenJourney(journey);
  if (entries.length === 0) return null;
  const latest = entries.reduce(
    (best, entry) => dateScore(entry.item.date) > dateScore(best.item.date) ? entry : best
  );
  return {
    id: `journey-${latest.item.id}`,
    title: latest.title,
    subtitle: `${latest.type} · ${latest.subtitle}`,
    date: latest.item.date,
    kind: "journey"
  };
}
function buildHealthChecks(collections) {
  const { projects, blogs, skills, journey } = collections;
  const check = (id, label, detail, offenders) => ({
    id,
    label,
    detail,
    count: offenders.length,
    severity: offenders.length === 0 ? "ok" : "warning"
  });
  const journeyItems = flattenJourney(journey).map((entry) => entry.item);
  return [
    check(
      "project-media",
      "Projects missing a cover image",
      "The public card and detail hero need an image.",
      projects.filter((project) => !project.image)
    ),
    check(
      "project-tags",
      "Projects without tags",
      "Tags power the public filters and related projects.",
      projects.filter((project) => !project.tags || project.tags.length === 0)
    ),
    check(
      "project-slug",
      "Projects without a slug",
      "Slugs build the /projects/:slug URL of the detail page.",
      projects.filter((project) => !project.slug)
    ),
    check(
      "blog-content",
      "Blog posts without content",
      "Posts render empty until they have at least one content block.",
      blogs.filter((blog) => !blog.content || blog.content.length === 0)
    ),
    check(
      "blog-excerpt",
      "Blog posts without an excerpt",
      "The excerpt is used on the blog list and in search results.",
      blogs.filter((blog) => !blog.excerpt)
    ),
    check(
      "skill-level",
      "Skills with a non-standard proficiency",
      "Should be one of Advanced, Intermediate or Beginner.",
      skills.filter(
        (skill) => !PROFICIENCY_LEVELS.includes(skill.proficiency)
      )
    ),
    check(
      "journey-date",
      "Journey entries without a date",
      'Dates drive the "latest entry" defaults on the public page.',
      journeyItems.filter((item) => !item.date)
    )
  ];
}
function computeOverviewStats(collections) {
  const { projects, blogs, skills, journey } = collections;
  const journeyTotal = journey.experience.length + journey.education.length + journey.certifications.length;
  const projectCategories = countBy(projects.map((project) => project.category));
  const skillCategories = countBy(skills.map((skill) => skill.category));
  const latest = [latestProject(projects), latestBlog(blogs), latestJourney(journey)].filter(
    (entry) => entry !== null
  );
  return {
    totals: {
      records: projects.length + blogs.length + skills.length + journeyTotal,
      projects: projects.length,
      blogs: blogs.length,
      skills: skills.length,
      journey: journeyTotal,
      categories: projectCategories.length + skillCategories.length
    },
    projects: {
      total: projects.length,
      featured: projects.filter((project) => project.featured).length,
      averageImpact: average(projects.map((project) => project.impactScore)),
      averageDifficulty: average(projects.map((project) => project.difficulty)),
      byCategory: projectCategories.map((bucket) => ({
        label: getCategoryMeta(bucket.label).label,
        count: bucket.count
      }))
    },
    blogs: {
      total: blogs.length,
      featured: blogs.filter((blog) => blog.featured).length,
      tags: new Set(blogs.flatMap((blog) => blog.tags ?? [])).size,
      latestDate: [...blogs].sort((a, b) => toTimestamp(b.date) - toTimestamp(a.date))[0]?.date
    },
    skills: {
      total: skills.length,
      categories: skillCategories.length,
      byProficiency: countBy(
        skills.map((skill) => skill.proficiency),
        PROFICIENCY_LEVELS
      )
    },
    journey: {
      experience: journey.experience.length,
      education: journey.education.length,
      certifications: journey.certifications.length
    },
    latest,
    health: buildHealthChecks(collections)
  };
}
const CATEGORY_NAV = {
  project: "projects",
  blog: "blogs",
  journey: "journey"
};
const ENTRY_ICONS = {
  project: FolderKanban,
  blog: FileText,
  journey: Route
};
const DistributionList = ({
  buckets,
  emptyLabel
}) => {
  const max = Math.max(...buckets.map((bucket) => bucket.count), 1);
  if (buckets.length === 0) {
    return /* @__PURE__ */ jsx("p", { className: "text-sm text-gray-500 dark:text-gray-400", children: emptyLabel });
  }
  return /* @__PURE__ */ jsx("ul", { className: "space-y-3", children: buckets.map((bucket) => /* @__PURE__ */ jsxs("li", { children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-1 flex items-center justify-between gap-3 text-sm", children: [
      /* @__PURE__ */ jsx("span", { className: "truncate text-gray-700 dark:text-gray-200", children: bucket.label }),
      /* @__PURE__ */ jsx("span", { className: "flex-shrink-0 text-xs text-gray-500 dark:text-gray-400", children: bucket.count })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800", children: /* @__PURE__ */ jsx(
      "div",
      {
        className: "h-full rounded-full bg-gray-900 transition-[width] duration-500 dark:bg-white",
        style: { width: `${Math.max(bucket.count / max * 100, 6)}%` }
      }
    ) })
  ] }, bucket.label)) });
};
const OverviewSection = ({
  collections,
  status,
  lastLoadedAt,
  onRefresh,
  onNavigate,
  onCreateProject,
  onCreateBlog
}) => {
  const stats = useMemo(() => computeOverviewStats(collections), [collections]);
  const counts = useMemo(() => getDatasetCounts(collections), [collections]);
  const warnings = stats.health.filter((check) => check.severity === "warning");
  const passing = stats.health.filter((check) => check.severity === "ok");
  const latestEntries = useMemo(
    () => [...stats.latest].sort((a, b) => toTimestamp(b.date) - toTimestamp(a.date)),
    [stats.latest]
  );
  const isLoading = status === "loading";
  return /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsx(
      AdminSectionHeader,
      {
        eyebrow: "Workspace overview",
        title: "Portfolio overview",
        description: "A live snapshot of every content collection, with quick shortcuts to the areas that need attention.",
        actions: /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("span", { className: "text-xs text-gray-500 dark:text-gray-400", children: lastLoadedAt ? `Updated ${new Date(lastLoadedAt).toLocaleTimeString()}` : "Not loaded yet" }),
          /* @__PURE__ */ jsx(AdminButton, { icon: RefreshCw, onClick: onRefresh, loading: isLoading, children: "Refresh" }),
          /* @__PURE__ */ jsx(AdminButton, { variant: "primary", icon: Download, onClick: () => onNavigate("export"), children: "Export data" })
        ] })
      }
    ),
    /* @__PURE__ */ jsxs("section", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4", children: [
      /* @__PURE__ */ jsx(
        AdminStatCard,
        {
          label: "Projects",
          value: counts.projects,
          hint: `${stats.projects.featured} featured · ${pluralize(stats.projects.byCategory.length, "category", "categories")}`,
          icon: FolderKanban,
          tone: "accent",
          onClick: () => onNavigate("projects")
        }
      ),
      /* @__PURE__ */ jsx(
        AdminStatCard,
        {
          label: "Blog posts",
          value: counts.blogs,
          hint: `${stats.blogs.featured} featured · ${pluralize(stats.blogs.tags, "tag")}`,
          icon: FileText,
          tone: "success",
          onClick: () => onNavigate("blogs")
        }
      ),
      /* @__PURE__ */ jsx(
        AdminStatCard,
        {
          label: "Skills",
          value: counts.skills,
          hint: `${pluralize(stats.skills.categories, "category", "categories")} tracked`,
          icon: Wrench,
          onClick: () => onNavigate("skills")
        }
      ),
      /* @__PURE__ */ jsx(
        AdminStatCard,
        {
          label: "Journey entries",
          value: counts.journey,
          hint: `${stats.journey.experience} jobs · ${stats.journey.education} studies · ${stats.journey.certifications} certs`,
          icon: Route,
          tone: "warning",
          onClick: () => onNavigate("journey")
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-4 xl:grid-cols-3", children: [
      /* @__PURE__ */ jsxs(AdminPanel, { className: "p-5", children: [
        /* @__PURE__ */ jsxs("div", { className: "mb-4 flex items-center justify-between", children: [
          /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold text-gray-900 dark:text-white", children: "Projects by category" }),
          /* @__PURE__ */ jsxs("span", { className: "text-xs text-gray-500 dark:text-gray-400", children: [
            "avg impact ",
            stats.projects.averageImpact || 0
          ] })
        ] }),
        /* @__PURE__ */ jsx(
          DistributionList,
          {
            buckets: stats.projects.byCategory,
            emptyLabel: "No projects yet — create one to see the split."
          }
        )
      ] }),
      /* @__PURE__ */ jsxs(AdminPanel, { className: "p-5", children: [
        /* @__PURE__ */ jsxs("div", { className: "mb-4 flex items-center justify-between", children: [
          /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold text-gray-900 dark:text-white", children: "Skills by proficiency" }),
          /* @__PURE__ */ jsx("span", { className: "text-xs text-gray-500 dark:text-gray-400", children: pluralize(stats.skills.total, "skill") })
        ] }),
        /* @__PURE__ */ jsx(
          DistributionList,
          {
            buckets: stats.skills.byProficiency,
            emptyLabel: "No skills yet — add them in the Skills tab."
          }
        )
      ] }),
      /* @__PURE__ */ jsxs(AdminPanel, { className: "flex flex-col p-5", children: [
        /* @__PURE__ */ jsx("h3", { className: "mb-4 text-sm font-semibold text-gray-900 dark:text-white", children: "Quick actions" }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-2", children: [
          /* @__PURE__ */ jsx(AdminButton, { variant: "primary", icon: Plus, onClick: onCreateProject, children: "New project" }),
          /* @__PURE__ */ jsx(AdminButton, { icon: Plus, onClick: onCreateBlog, children: "New blog post" }),
          /* @__PURE__ */ jsx(AdminButton, { icon: Wrench, onClick: () => onNavigate("skills"), children: "Manage skills" }),
          /* @__PURE__ */ jsx(AdminButton, { icon: Route, onClick: () => onNavigate("journey"), children: "Manage journey" })
        ] }),
        /* @__PURE__ */ jsxs("p", { className: "mt-auto pt-4 text-xs text-gray-500 dark:text-gray-400", children: [
          pluralize(stats.totals.records, "record"),
          " across ",
          pluralize(stats.totals.categories, "category", "categories"),
          "."
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-4 xl:grid-cols-2", children: [
      /* @__PURE__ */ jsxs(AdminPanel, { className: "p-5", children: [
        /* @__PURE__ */ jsxs("div", { className: "mb-4 flex items-center justify-between", children: [
          /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold text-gray-900 dark:text-white", children: "Needs attention" }),
          /* @__PURE__ */ jsx(
            "span",
            {
              className: cn(
                "rounded-full px-2.5 py-0.5 text-xs font-medium",
                warnings.length === 0 ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200" : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200"
              ),
              children: warnings.length === 0 ? "All good" : `${warnings.length} open`
            }
          )
        ] }),
        /* @__PURE__ */ jsx("ul", { className: "space-y-2", children: [...warnings, ...passing].map((check) => /* @__PURE__ */ jsxs(
          "li",
          {
            className: cn(
              "flex items-start gap-3 rounded-xl border p-3 text-sm",
              check.severity === "ok" ? "border-gray-200 dark:border-gray-800" : "border-amber-200 bg-amber-50/60 dark:border-amber-900 dark:bg-amber-900/10"
            ),
            children: [
              check.severity === "ok" ? /* @__PURE__ */ jsx(CheckCircle2, { size: 16, className: "mt-0.5 flex-shrink-0 text-green-600 dark:text-green-400" }) : /* @__PURE__ */ jsx(TriangleAlert, { size: 16, className: "mt-0.5 flex-shrink-0 text-amber-600 dark:text-amber-400" }),
              /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxs("p", { className: "font-medium text-gray-900 dark:text-white", children: [
                  check.label,
                  check.severity === "warning" && /* @__PURE__ */ jsx("span", { className: "ml-2 text-xs font-normal text-amber-700 dark:text-amber-300", children: check.count })
                ] }),
                /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-500 dark:text-gray-400", children: check.detail })
              ] })
            ]
          },
          check.id
        )) })
      ] }),
      /* @__PURE__ */ jsxs(AdminPanel, { className: "p-5", children: [
        /* @__PURE__ */ jsx("div", { className: "mb-4 flex items-center justify-between", children: /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold text-gray-900 dark:text-white", children: "Latest content" }) }),
        latestEntries.length === 0 ? /* @__PURE__ */ jsx(AdminEmptyState, { title: "Nothing published yet", description: "Create a project or a post to see it here." }) : /* @__PURE__ */ jsx("ul", { className: "divide-y divide-gray-200 dark:divide-gray-800", children: latestEntries.map((entry) => {
          const Icon = ENTRY_ICONS[entry.kind];
          return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: () => onNavigate(CATEGORY_NAV[entry.kind]),
              className: "flex w-full items-center gap-3 py-3 text-left transition hover:opacity-80",
              children: [
                /* @__PURE__ */ jsx("span", { className: "flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300", children: /* @__PURE__ */ jsx(Icon, { size: 16 }) }),
                /* @__PURE__ */ jsxs("span", { className: "min-w-0 flex-1", children: [
                  /* @__PURE__ */ jsx("span", { className: "block truncate text-sm font-medium text-gray-900 dark:text-white", children: entry.title }),
                  /* @__PURE__ */ jsxs("span", { className: "block truncate text-xs text-gray-500 dark:text-gray-400", children: [
                    entry.subtitle,
                    entry.date ? ` · ${entry.date}` : ""
                  ] })
                ] }),
                /* @__PURE__ */ jsx(ArrowRight, { size: 14, className: "flex-shrink-0 text-gray-400" })
              ]
            }
          ) }, entry.id);
        }) })
      ] })
    ] })
  ] });
};
function useJsonImport({ target, notify, onImported }) {
  const inputRef = useRef(null);
  const [importing, setImporting] = useState(false);
  const open = useCallback(() => inputRef.current?.click(), []);
  const handleFile = useCallback(
    async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      setImporting(true);
      try {
        const result = await importJsonFile(file, target);
        notify({
          tone: "success",
          title: "Import complete",
          message: `${pluralize(result.importedCount, "record")} merged into ${IMPORT_TARGET_LABELS[target].toLowerCase()}.`
        });
        onImported?.(result);
      } catch (error) {
        notify({
          tone: "error",
          title: "Import failed",
          message: error instanceof Error ? error.message : "Could not import that file."
        });
      } finally {
        setImporting(false);
        if (inputRef.current) inputRef.current.value = "";
      }
    },
    [notify, onImported, target]
  );
  return {
    importing,
    open,
    inputProps: {
      ref: inputRef,
      type: "file",
      accept: "application/json,.json",
      className: "hidden",
      onChange: handleFile
    }
  };
}
const AdminImportButton = ({
  target,
  notify,
  onImported,
  label = "Import JSON",
  size = "md"
}) => {
  const { importing, open, inputProps } = useJsonImport({ target, notify, onImported });
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(AdminButton, { icon: Upload, onClick: open, loading: importing, size, children: importing ? "Importing…" : label }),
    /* @__PURE__ */ jsx("input", { ...inputProps })
  ] });
};
const SORT_OPTIONS$1 = [
  { value: "date", label: "Newest first" },
  { value: "title", label: "Title A–Z" },
  { value: "impact-high", label: "Impact: high to low" },
  { value: "impact-low", label: "Impact: low to high" }
];
const SORTERS$1 = {
  date: (a, b) => toTimestamp(b.createdAt) - toTimestamp(a.createdAt),
  title: (a, b) => a.title.localeCompare(b.title),
  "impact-high": (a, b) => b.impactScore - a.impactScore,
  "impact-low": (a, b) => a.impactScore - b.impactScore
};
const ProjectsSection = ({
  projects,
  loading,
  notify,
  onImported,
  onCreate,
  onEdit,
  onDelete,
  onToggleFeatured
}) => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("date");
  const categories = useMemo(
    () => Array.from(new Set(projects.map((project) => project.category).filter(Boolean))).sort(
      (a, b) => a.localeCompare(b)
    ),
    [projects]
  );
  const visibleProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesCategory = category === "all" || project.category === category;
      const matchesSearch = query === "" || project.title.toLowerCase().includes(query) || project.description.toLowerCase().includes(query) || project.tags?.some((tag) => tag.toLowerCase().includes(query));
      return matchesCategory && matchesSearch;
    }).sort(SORTERS$1[sort]);
  }, [projects, category, search, sort]);
  return /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsx(
      AdminSectionHeader,
      {
        title: "Project library",
        description: "Manage projects, gallery order, links and metadata.",
        actions: /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsxs("span", { className: "rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300", children: [
            visibleProjects.length,
            " of ",
            pluralize(projects.length, "project")
          ] }),
          /* @__PURE__ */ jsx(AdminImportButton, { target: "projects", notify, onImported }),
          /* @__PURE__ */ jsx(AdminButton, { variant: "primary", icon: Plus, onClick: onCreate, children: "Create project" })
        ] })
      }
    ),
    /* @__PURE__ */ jsx(AdminPanel, { className: "p-4", children: /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-3 lg:grid-cols-4", children: [
      /* @__PURE__ */ jsx(
        AdminSearchField,
        {
          value: search,
          onChange: setSearch,
          placeholder: "Search title, description or tag…",
          className: "lg:col-span-2"
        }
      ),
      /* @__PURE__ */ jsx(
        AdminSelect,
        {
          value: category,
          onChange: setCategory,
          ariaLabel: "Filter by category",
          options: [
            { value: "all", label: "All categories" },
            ...categories.map((value) => ({ value, label: getCategoryMeta(value).label }))
          ]
        }
      ),
      /* @__PURE__ */ jsx(
        AdminSelect,
        {
          value: sort,
          onChange: (value) => setSort(value),
          ariaLabel: "Sort projects",
          options: SORT_OPTIONS$1
        }
      )
    ] }) }),
    loading ? /* @__PURE__ */ jsx(AdminPanel, { className: "flex items-center justify-center py-20", children: /* @__PURE__ */ jsx("div", { className: "h-12 w-12 animate-spin rounded-full border-b-2 border-gray-900 dark:border-white" }) }) : visibleProjects.length === 0 ? /* @__PURE__ */ jsx(
      AdminEmptyState,
      {
        icon: FolderKanban,
        title: projects.length === 0 ? "No projects yet" : "No projects match your filters",
        description: projects.length === 0 ? "Create your first project to populate the public portfolio." : "Try a different search term, category or sort order.",
        action: projects.length === 0 ? /* @__PURE__ */ jsx(AdminButton, { variant: "primary", icon: Plus, onClick: onCreate, children: "Create project" }) : void 0
      }
    ) : /* @__PURE__ */ jsx(AdminPanel, { className: "overflow-hidden", children: /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "min-w-full divide-y divide-gray-200 dark:divide-gray-800", children: [
      /* @__PURE__ */ jsx("thead", { className: "bg-gray-50 dark:bg-gray-950/70", children: /* @__PURE__ */ jsxs("tr", { className: "text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400", children: [
        /* @__PURE__ */ jsx("th", { className: "px-4 py-3", children: "Project" }),
        /* @__PURE__ */ jsx("th", { className: "px-4 py-3", children: "Category" }),
        /* @__PURE__ */ jsx("th", { className: "px-4 py-3", children: "Type" }),
        /* @__PURE__ */ jsx("th", { className: "px-4 py-3", children: "Featured" }),
        /* @__PURE__ */ jsx("th", { className: "px-4 py-3", children: "Impact" }),
        /* @__PURE__ */ jsx("th", { className: "px-4 py-3", children: "Created" }),
        /* @__PURE__ */ jsx("th", { className: "px-4 py-3 text-right", children: "Actions" })
      ] }) }),
      /* @__PURE__ */ jsx("tbody", { className: "divide-y divide-gray-200 dark:divide-gray-800", children: visibleProjects.map((project) => {
        const meta = getCategoryMeta(project.category);
        return /* @__PURE__ */ jsxs("tr", { className: "hover:bg-gray-50 dark:hover:bg-gray-800/60", children: [
          /* @__PURE__ */ jsx("td", { className: "px-4 py-4", children: /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
            project.image ? /* @__PURE__ */ jsx(
              "img",
              {
                src: project.image,
                alt: "",
                loading: "lazy",
                className: "h-11 w-11 flex-shrink-0 rounded-lg object-cover ring-1 ring-gray-200 dark:ring-gray-800"
              }
            ) : /* @__PURE__ */ jsx("span", { className: "flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-400 ring-1 ring-gray-200 dark:bg-gray-800 dark:ring-gray-700", children: /* @__PURE__ */ jsx(ImageOff, { size: 16 }) }),
            /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsx("p", { className: "font-medium text-gray-900 dark:text-white", children: project.title }),
              /* @__PURE__ */ jsxs("p", { className: "truncate text-xs text-gray-500 dark:text-gray-400", children: [
                "/projects/",
                project.slug || "—"
              ] })
            ] })
          ] }) }),
          /* @__PURE__ */ jsx("td", { className: "px-4 py-4 text-sm text-gray-600 dark:text-gray-300", children: meta.label }),
          /* @__PURE__ */ jsx("td", { className: "px-4 py-4 text-sm capitalize text-gray-600 dark:text-gray-300", children: project.projectType }),
          /* @__PURE__ */ jsx("td", { className: "px-4 py-4", children: /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: () => onToggleFeatured(project),
              "aria-pressed": project.featured,
              className: `inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium transition ${project.featured ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200" : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"}`,
              children: [
                /* @__PURE__ */ jsx(Star, { size: 12, className: project.featured ? "fill-current" : "" }),
                project.featured ? "Featured" : "Not featured"
              ]
            }
          ) }),
          /* @__PURE__ */ jsx("td", { className: "px-4 py-4 text-sm text-gray-600 dark:text-gray-300", children: project.impactScore }),
          /* @__PURE__ */ jsx("td", { className: "px-4 py-4 text-sm text-gray-600 dark:text-gray-300", children: formatDate(project.createdAt) }),
          /* @__PURE__ */ jsx("td", { className: "px-4 py-4", children: /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-end gap-2", children: [
            /* @__PURE__ */ jsx(
              AdminIconButton,
              {
                icon: PencilLine,
                label: "Edit project",
                onClick: () => onEdit(project)
              }
            ),
            /* @__PURE__ */ jsx(
              AdminIconButton,
              {
                icon: Star,
                label: project.featured ? "Remove from featured" : "Mark as featured",
                tone: "accent",
                active: project.featured,
                onClick: () => onToggleFeatured(project)
              }
            ),
            /* @__PURE__ */ jsx(
              AdminIconButton,
              {
                icon: Trash2,
                label: "Delete project",
                tone: "danger",
                onClick: () => onDelete(project)
              }
            )
          ] }) })
        ] }, project.id);
      }) })
    ] }) }) })
  ] });
};
const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "title", label: "Title A–Z" }
];
const SORTERS = {
  newest: (a, b) => toTimestamp(b.date) - toTimestamp(a.date),
  oldest: (a, b) => toTimestamp(a.date) - toTimestamp(b.date),
  title: (a, b) => a.title.localeCompare(b.title)
};
const BlogsSection = ({
  blogs,
  loading,
  notify,
  onImported,
  onCreate,
  onEdit,
  onDelete,
  onToggleFeatured
}) => {
  const [search, setSearch] = useState("");
  const [tag, setTag] = useState("all");
  const [sort, setSort] = useState("newest");
  const tags = useMemo(
    () => Array.from(new Set(blogs.flatMap((blog) => blog.tags ?? []))).sort((a, b) => a.localeCompare(b)),
    [blogs]
  );
  const visibleBlogs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return blogs.filter((blog) => {
      const matchesTag = tag === "all" || (blog.tags ?? []).includes(tag);
      const matchesSearch = query === "" || blog.title.toLowerCase().includes(query) || blog.excerpt.toLowerCase().includes(query) || (blog.tags ?? []).some((value) => value.toLowerCase().includes(query));
      return matchesTag && matchesSearch;
    }).sort(SORTERS[sort]);
  }, [blogs, search, tag, sort]);
  return /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsx(
      AdminSectionHeader,
      {
        title: "Blog library",
        description: "Manage posts, cover images, tags and editorial content.",
        actions: /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsxs("span", { className: "rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300", children: [
            visibleBlogs.length,
            " of ",
            pluralize(blogs.length, "post")
          ] }),
          /* @__PURE__ */ jsx(AdminImportButton, { target: "blogs", notify, onImported }),
          /* @__PURE__ */ jsx(AdminButton, { variant: "primary", icon: Plus, onClick: onCreate, children: "Create post" })
        ] })
      }
    ),
    /* @__PURE__ */ jsx(AdminPanel, { className: "p-4", children: /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-3 lg:grid-cols-4", children: [
      /* @__PURE__ */ jsx(
        AdminSearchField,
        {
          value: search,
          onChange: setSearch,
          placeholder: "Search title, excerpt or tag…",
          className: "lg:col-span-2"
        }
      ),
      /* @__PURE__ */ jsx(
        AdminSelect,
        {
          value: tag,
          onChange: setTag,
          ariaLabel: "Filter by tag",
          options: [
            { value: "all", label: "All tags" },
            ...tags.map((value) => ({ value, label: value }))
          ]
        }
      ),
      /* @__PURE__ */ jsx(
        AdminSelect,
        {
          value: sort,
          onChange: (value) => setSort(value),
          ariaLabel: "Sort posts",
          options: SORT_OPTIONS
        }
      )
    ] }) }),
    loading ? /* @__PURE__ */ jsx(AdminPanel, { className: "flex items-center justify-center py-20", children: /* @__PURE__ */ jsx("div", { className: "h-12 w-12 animate-spin rounded-full border-b-2 border-gray-900 dark:border-white" }) }) : visibleBlogs.length === 0 ? /* @__PURE__ */ jsx(
      AdminEmptyState,
      {
        icon: FileText,
        title: blogs.length === 0 ? "No blog posts yet" : "No posts match your filters",
        description: blogs.length === 0 ? "Publish your first article to populate the public blog." : "Try a different search term, tag or sort order.",
        action: blogs.length === 0 ? /* @__PURE__ */ jsx(AdminButton, { variant: "primary", icon: Plus, onClick: onCreate, children: "Create post" }) : void 0
      }
    ) : /* @__PURE__ */ jsx(AdminPanel, { className: "overflow-hidden", children: /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "min-w-full divide-y divide-gray-200 dark:divide-gray-800", children: [
      /* @__PURE__ */ jsx("thead", { className: "bg-gray-50 dark:bg-gray-950/70", children: /* @__PURE__ */ jsxs("tr", { className: "text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400", children: [
        /* @__PURE__ */ jsx("th", { className: "px-4 py-3", children: "Post" }),
        /* @__PURE__ */ jsx("th", { className: "px-4 py-3", children: "Tags" }),
        /* @__PURE__ */ jsx("th", { className: "px-4 py-3", children: "Read time" }),
        /* @__PURE__ */ jsx("th", { className: "px-4 py-3", children: "Date" }),
        /* @__PURE__ */ jsx("th", { className: "px-4 py-3 text-right", children: "Actions" })
      ] }) }),
      /* @__PURE__ */ jsx("tbody", { className: "divide-y divide-gray-200 dark:divide-gray-800", children: visibleBlogs.map((blog) => /* @__PURE__ */ jsxs("tr", { className: "hover:bg-gray-50 dark:hover:bg-gray-800/60", children: [
        /* @__PURE__ */ jsx("td", { className: "px-4 py-4", children: /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
          blog.image ? /* @__PURE__ */ jsx(
            "img",
            {
              src: blog.image,
              alt: "",
              loading: "lazy",
              className: "h-11 w-11 flex-shrink-0 rounded-lg object-cover ring-1 ring-gray-200 dark:ring-gray-800"
            }
          ) : /* @__PURE__ */ jsx("span", { className: "flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-400 ring-1 ring-gray-200 dark:bg-gray-800 dark:ring-gray-700", children: /* @__PURE__ */ jsx(ImageOff, { size: 16 }) }),
          /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxs("p", { className: "flex items-center gap-2 font-medium text-gray-900 dark:text-white", children: [
              blog.title,
              blog.featured && /* @__PURE__ */ jsx(Star, { size: 12, className: "fill-current text-amber-500", "aria-label": "Featured" }),
              blog.document?.url && /* @__PURE__ */ jsx(Paperclip, { size: 12, className: "text-gray-400", "aria-label": "Has attached document" })
            ] }),
            /* @__PURE__ */ jsxs("p", { className: "truncate text-xs text-gray-500 dark:text-gray-400", children: [
              "/blog/",
              blog.slug || "—"
            ] })
          ] })
        ] }) }),
        /* @__PURE__ */ jsx("td", { className: "px-4 py-4", children: /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-1", children: [
          (blog.tags ?? []).slice(0, 3).map((value) => /* @__PURE__ */ jsx(
            "span",
            {
              className: "rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300",
              children: value
            },
            value
          )),
          (blog.tags?.length ?? 0) > 3 && /* @__PURE__ */ jsxs("span", { className: "text-xs text-gray-400", children: [
            "+",
            (blog.tags?.length ?? 0) - 3
          ] })
        ] }) }),
        /* @__PURE__ */ jsx("td", { className: "px-4 py-4 text-sm text-gray-600 dark:text-gray-300", children: blog.readTime || "—" }),
        /* @__PURE__ */ jsx("td", { className: "px-4 py-4 text-sm text-gray-600 dark:text-gray-300", children: formatDate(blog.date) }),
        /* @__PURE__ */ jsx("td", { className: "px-4 py-4", children: /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ jsx(AdminIconButton, { icon: PencilLine, label: "Edit post", onClick: () => onEdit(blog) }),
          /* @__PURE__ */ jsx(
            AdminIconButton,
            {
              icon: Star,
              label: blog.featured ? "Remove from featured" : "Mark as featured",
              tone: "accent",
              active: Boolean(blog.featured),
              onClick: () => onToggleFeatured(blog)
            }
          ),
          /* @__PURE__ */ jsx(
            AdminIconButton,
            {
              icon: Trash2,
              label: "Delete post",
              tone: "danger",
              onClick: () => onDelete(blog)
            }
          )
        ] }) })
      ] }, blog.id)) })
    ] }) }) })
  ] });
};
const ExportDatasetCard = ({
  dataset,
  items,
  selection,
  onChange,
  disabled = false
}) => {
  const [search, setSearch] = useState("");
  const selectedIds = useMemo(() => new Set(selection.ids), [selection.ids]);
  const included = selection.all || selection.ids.length > 0;
  const selectedCount = selection.all ? items.length : items.filter((item) => selectedIds.has(item.id)).length;
  const visibleItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return items;
    return items.filter(
      (item) => item.label.toLowerCase().includes(query) || (item.hint ?? "").toLowerCase().includes(query)
    );
  }, [items, search]);
  const toggleIncluded = () => {
    onChange(included ? { all: false, ids: [] } : { all: true, ids: [] });
  };
  const useAll = () => onChange({ all: true, ids: [] });
  const useSpecific = () => onChange({ all: false, ids: items.map((item) => item.id) });
  const toggleItem = (id) => {
    const next = new Set(selection.ids);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange({ all: false, ids: Array.from(next) });
  };
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "rounded-xl border p-4 transition",
        included ? "border-gray-900 bg-gray-50 dark:border-white dark:bg-gray-800/70" : "border-gray-200 dark:border-gray-800"
      ),
      children: [
        /* @__PURE__ */ jsxs("label", { className: "flex min-w-0 cursor-pointer items-start gap-3", children: [
          /* @__PURE__ */ jsx(
            "input",
            {
              type: "checkbox",
              checked: included,
              disabled,
              onChange: toggleIncluded,
              className: "mt-1 h-4 w-4 flex-shrink-0 accent-gray-900 dark:accent-white"
            }
          ),
          /* @__PURE__ */ jsxs("span", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxs("span", { className: "flex flex-wrap items-baseline gap-2", children: [
              /* @__PURE__ */ jsx("span", { className: "text-sm font-medium text-gray-900 dark:text-white", children: dataset.label }),
              /* @__PURE__ */ jsx("span", { className: "text-xs text-gray-500 dark:text-gray-400", children: selection.all || items.length === 0 ? pluralize(items.length, "record") : `${selectedCount} of ${pluralize(items.length, "record")} selected` })
            ] }),
            /* @__PURE__ */ jsx("span", { className: "mt-0.5 block text-xs text-gray-500 dark:text-gray-400", children: dataset.description })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "mt-3 flex flex-wrap items-center gap-2 pl-7", children: [
          /* @__PURE__ */ jsxs(
            "div",
            {
              className: "inline-flex rounded-lg border border-gray-200 p-1 dark:border-gray-800",
              role: "radiogroup",
              "aria-label": `${dataset.label} selection mode`,
              children: [
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    role: "radio",
                    "aria-checked": selection.all,
                    onClick: useAll,
                    className: cn(
                      "rounded-md px-2.5 py-1 text-[11px] font-medium transition",
                      selection.all ? "bg-gray-900 text-white dark:bg-white dark:text-gray-900" : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                    ),
                    children: "All"
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    role: "radio",
                    "aria-checked": !selection.all,
                    onClick: useSpecific,
                    className: cn(
                      "rounded-md px-2.5 py-1 text-[11px] font-medium transition",
                      !selection.all ? "bg-gray-900 text-white dark:bg-white dark:text-gray-900" : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                    ),
                    children: "Specific"
                  }
                )
              ]
            }
          ),
          !selection.all && /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: useSpecific,
                className: "text-[11px] text-gray-500 underline-offset-2 hover:text-gray-900 hover:underline dark:text-gray-400 dark:hover:text-white",
                children: "Select all"
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => onChange({ all: false, ids: [] }),
                className: "text-[11px] text-gray-500 underline-offset-2 hover:text-gray-900 hover:underline dark:text-gray-400 dark:hover:text-white",
                children: "Clear"
              }
            )
          ] })
        ] }),
        !selection.all && /* @__PURE__ */ jsxs("div", { className: "mt-3 pl-7", children: [
          /* @__PURE__ */ jsx(
            AdminSearchField,
            {
              value: search,
              onChange: setSearch,
              placeholder: `Search ${dataset.label.toLowerCase()}…`,
              ariaLabel: `Search ${dataset.label}`,
              className: "mb-2"
            }
          ),
          /* @__PURE__ */ jsxs("ul", { className: "max-h-56 divide-y divide-gray-200 overflow-y-auto rounded-xl border border-gray-200 bg-white dark:divide-gray-800 dark:border-gray-800 dark:bg-gray-900", children: [
            visibleItems.length === 0 && /* @__PURE__ */ jsx("li", { className: "px-3 py-4 text-center text-xs text-gray-500 dark:text-gray-400", children: items.length === 0 ? "This collection is empty." : "No records match your search." }),
            visibleItems.map((item) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("label", { className: "flex cursor-pointer items-center gap-3 px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-800/60", children: [
              /* @__PURE__ */ jsx(
                "input",
                {
                  type: "checkbox",
                  checked: selectedIds.has(item.id),
                  disabled,
                  onChange: () => toggleItem(item.id),
                  className: "h-3.5 w-3.5 flex-shrink-0 accent-gray-900 dark:accent-white"
                }
              ),
              /* @__PURE__ */ jsxs("span", { className: "min-w-0 flex-1", children: [
                /* @__PURE__ */ jsx("span", { className: "block truncate text-xs font-medium text-gray-900 dark:text-white", children: item.label }),
                item.hint && /* @__PURE__ */ jsx("span", { className: "block truncate text-[11px] text-gray-500 dark:text-gray-400", children: item.hint })
              ] })
            ] }) }, item.id))
          ] })
        ] })
      ]
    }
  );
};
function createDefaultSelection() {
  return EXPORT_DATASETS.reduce(
    (selection, dataset) => ({ ...selection, [dataset.id]: { all: true, ids: [] } }),
    {}
  );
}
function createEmptySelection() {
  return EXPORT_DATASETS.reduce(
    (selection, dataset) => ({ ...selection, [dataset.id]: { all: false, ids: [] } }),
    {}
  );
}
const EXPORT_FORMATS = [
  { id: "pretty", label: "Readable", description: "2-space indented JSON — easy to diff and review." },
  { id: "minified", label: "Compact", description: "No whitespace — smallest possible file." }
];
const EXPORT_STRUCTURES = [
  { id: "bundle", label: "Single bundle", description: "One JSON file containing every selected collection." },
  { id: "separate", label: "One file per collection", description: "A separate JSON file per selected collection." }
];
const DEFAULT_EXPORT_OPTIONS = {
  format: "pretty",
  structure: "bundle",
  includeMeta: true
};
const EXPORT_SCHEMA_VERSION = 1;
const EXPORT_APP_NAME = "mahmoud-portfolio";
function exportDateStamp(date = /* @__PURE__ */ new Date()) {
  return date.toISOString().slice(0, 10);
}
function serialize(value, format) {
  return JSON.stringify(value, null, format === "pretty" ? 2 : 0);
}
function toFile(fileName, value, format) {
  const content = serialize(value, format);
  return {
    fileName,
    content,
    // Byte length, not string length: accented characters would be undercounted.
    bytes: new TextEncoder().encode(content).length
  };
}
function buildExportFiles(collections, selection, options) {
  const entries = EXPORT_DATASETS.flatMap((dataset) => {
    const current = selection[dataset.id];
    if (!current) return [];
    if (current.all) return [{ dataset, ids: null }];
    return current.ids.length > 0 ? [{ dataset, ids: current.ids }] : [];
  });
  if (entries.length === 0) return [];
  const stamp = exportDateStamp();
  if (options.structure === "separate") {
    return entries.map(
      ({ dataset, ids }) => toFile(`${dataset.fileName}-${stamp}.json`, dataset.select(collections, ids), options.format)
    );
  }
  const data = Object.fromEntries(
    entries.map(({ dataset, ids }) => [dataset.id, dataset.select(collections, ids)])
  );
  const payload = options.includeMeta ? {
    app: EXPORT_APP_NAME,
    schemaVersion: EXPORT_SCHEMA_VERSION,
    exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
    datasets: entries.map(({ dataset }) => dataset.id),
    data
  } : data;
  return [toFile(`portfolio-export-${stamp}.json`, payload, options.format)];
}
function countDatasetSelection(collections, id, selection) {
  const dataset = getExportDataset(id);
  if (!dataset || !selection) return 0;
  if (selection.all) return dataset.count(collections);
  const existing = new Set(dataset.items(collections).map((item) => item.id));
  return selection.ids.filter((itemId) => existing.has(itemId)).length;
}
function countSelection(collections, selection) {
  return EXPORT_DATASETS.reduce(
    (total, dataset) => total + countDatasetSelection(collections, dataset.id, selection[dataset.id]),
    0
  );
}
function describeSelection(collections, selection) {
  return EXPORT_DATASETS.map((dataset) => ({
    label: dataset.label,
    count: countDatasetSelection(collections, dataset.id, selection[dataset.id])
  })).filter((entry) => entry.count > 0);
}
function isEntireSelection(selection) {
  return EXPORT_DATASETS.every((dataset) => selection[dataset.id]?.all);
}
function downloadFile(file) {
  const blob = new Blob([file.content], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = file.fileName;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1e3);
}
function downloadFiles(files) {
  files.forEach((file, index) => {
    if (index === 0) {
      downloadFile(file);
      return;
    }
    setTimeout(() => downloadFile(file), index * 250);
  });
}
async function copyExportToClipboard(file) {
  await navigator.clipboard.writeText(file.content);
}
const OptionCard = ({ checked, label, description, onSelect }) => /* @__PURE__ */ jsxs(
  "button",
  {
    type: "button",
    role: "radio",
    "aria-checked": checked,
    onClick: onSelect,
    className: cn(
      "flex w-full items-start gap-3 rounded-xl border p-3 text-left transition",
      checked ? "border-gray-900 bg-gray-50 dark:border-white dark:bg-gray-800/70" : "border-gray-200 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/40"
    ),
    children: [
      /* @__PURE__ */ jsx(
        "span",
        {
          className: cn(
            "mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full border",
            checked ? "border-gray-900 bg-gray-900 dark:border-white dark:bg-white" : "border-gray-300 dark:border-gray-600"
          ),
          children: checked && /* @__PURE__ */ jsx(Check, { size: 10, className: "text-white dark:text-gray-900" })
        }
      ),
      /* @__PURE__ */ jsxs("span", { className: "min-w-0", children: [
        /* @__PURE__ */ jsx("span", { className: "block text-sm font-medium text-gray-900 dark:text-white", children: label }),
        /* @__PURE__ */ jsx("span", { className: "block text-xs text-gray-500 dark:text-gray-400", children: description })
      ] })
    ]
  }
);
const ExportSection = ({
  collections,
  status,
  lastLoadedAt,
  onRefresh,
  onImported,
  onNotify
}) => {
  const [selection, setSelection] = useState(createDefaultSelection);
  const [format, setFormat] = useState(DEFAULT_EXPORT_OPTIONS.format);
  const [structure, setStructure] = useState(DEFAULT_EXPORT_OPTIONS.structure);
  const [includeMeta, setIncludeMeta] = useState(DEFAULT_EXPORT_OPTIONS.includeMeta);
  const [importTarget, setImportTarget] = useState("projects");
  const {
    importing,
    open: openImportPicker,
    inputProps: importInputProps
  } = useJsonImport({ target: importTarget, notify: onNotify, onImported });
  const datasetItems = useMemo(
    () => EXPORT_DATASETS.reduce(
      (items, dataset) => ({ ...items, [dataset.id]: getDatasetItems(collections, dataset.id) }),
      {}
    ),
    [collections]
  );
  const options = useMemo(() => ({ format, structure, includeMeta }), [format, structure, includeMeta]);
  const files = useMemo(
    () => buildExportFiles(collections, selection, options),
    [collections, selection, options]
  );
  const totalBytes = files.reduce((total, file) => total + file.bytes, 0);
  const recordCount = countSelection(collections, selection);
  const isLoading = status === "loading";
  const canExport = files.length > 0 && !isLoading;
  const isEverything = isEntireSelection(selection);
  const selectedGroups = describeSelection(collections, selection);
  const selectionLabel = selectedGroups.length === 0 ? "Nothing selected" : selectedGroups.map((group) => `${group.label} (${group.count})`).join(", ");
  const updateDataset = (id, next) => {
    setSelection((current) => ({ ...current, [id]: next }));
  };
  const handleExport = () => {
    if (!canExport) return;
    downloadFiles(files);
    onNotify({
      tone: "success",
      title: "Export started",
      message: `${pluralize(files.length, "file")} · ${formatBytes(totalBytes)} · ${pluralize(recordCount, "record")}`
    });
  };
  const handleCopy = async () => {
    if (files.length !== 1) return;
    try {
      await copyExportToClipboard(files[0]);
      onNotify({ tone: "success", message: "JSON copied to the clipboard." });
    } catch {
      onNotify({ tone: "error", message: "Your browser blocked clipboard access." });
    }
  };
  return /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsx(
      AdminSectionHeader,
      {
        eyebrow: "Data & backups",
        title: "Export & data",
        description: "Export everything, or drill into a collection and tick only the records you need — no external service involved.",
        actions: /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("span", { className: "text-xs text-gray-500 dark:text-gray-400", children: lastLoadedAt ? `Snapshot ${new Date(lastLoadedAt).toLocaleTimeString()}` : "Not loaded yet" }),
          /* @__PURE__ */ jsx(AdminButton, { icon: RefreshCw, onClick: onRefresh, loading: isLoading, children: "Refresh" }),
          /* @__PURE__ */ jsx(AdminButton, { variant: "primary", icon: Download, onClick: handleExport, disabled: !canExport, children: isEverything ? "Export everything" : `Export ${pluralize(recordCount, "record")}` })
        ] })
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-4 xl:grid-cols-3", children: [
      /* @__PURE__ */ jsxs(AdminPanel, { className: "p-5 xl:col-span-2", children: [
        /* @__PURE__ */ jsxs("div", { className: "mb-4 flex flex-wrap items-start justify-between gap-3", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold text-gray-900 dark:text-white", children: "What to export" }),
            /* @__PURE__ */ jsxs("p", { className: "text-xs text-gray-500 dark:text-gray-400", children: [
              selectionLabel,
              " · ",
              pluralize(recordCount, "record")
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
            /* @__PURE__ */ jsx(AdminButton, { size: "sm", onClick: () => setSelection(createDefaultSelection()), children: "Select everything" }),
            /* @__PURE__ */ jsx(
              AdminButton,
              {
                size: "sm",
                onClick: () => setSelection(createEmptySelection()),
                disabled: recordCount === 0,
                children: "Clear"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxs("p", { className: "mb-3 text-xs text-gray-500 dark:text-gray-400", children: [
          "Every collection is set to",
          " ",
          /* @__PURE__ */ jsx("span", { className: "font-medium text-gray-700 dark:text-gray-200", children: "All" }),
          " by default. Switch one to",
          " ",
          /* @__PURE__ */ jsx("span", { className: "font-medium text-gray-700 dark:text-gray-200", children: "Specific" }),
          " to tick individual records — e.g. just two projects."
        ] }),
        /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 gap-3", children: EXPORT_DATASETS.map((dataset) => /* @__PURE__ */ jsx(
          ExportDatasetCard,
          {
            dataset,
            items: datasetItems[dataset.id],
            selection: selection[dataset.id],
            onChange: (next) => updateDataset(dataset.id, next),
            disabled: isLoading
          },
          dataset.id
        )) }),
        /* @__PURE__ */ jsxs(AdminAlert, { tone: "info", className: "mt-4", children: [
          "Exports contain the content records (JSON). Uploaded images, videos and PDFs live in",
          /* @__PURE__ */ jsx("code", { className: "mx-1 rounded bg-black/5 px-1 dark:bg-white/10", children: "public/" }),
          "and are not bundled — back them up from the repository."
        ] })
      ] }),
      /* @__PURE__ */ jsxs(AdminPanel, { className: "p-5", children: [
        /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold text-gray-900 dark:text-white", children: "Format" }),
        /* @__PURE__ */ jsx("div", { className: "mt-2 space-y-2", role: "radiogroup", "aria-label": "Export format", children: EXPORT_FORMATS.map((option) => /* @__PURE__ */ jsx(
          OptionCard,
          {
            checked: format === option.id,
            label: option.label,
            description: option.description,
            onSelect: () => setFormat(option.id)
          },
          option.id
        )) }),
        /* @__PURE__ */ jsx("h3", { className: "mt-5 text-sm font-semibold text-gray-900 dark:text-white", children: "Structure" }),
        /* @__PURE__ */ jsx("div", { className: "mt-2 space-y-2", role: "radiogroup", "aria-label": "Export structure", children: EXPORT_STRUCTURES.map((option) => /* @__PURE__ */ jsx(
          OptionCard,
          {
            checked: structure === option.id,
            label: option.label,
            description: option.description,
            onSelect: () => setStructure(option.id)
          },
          option.id
        )) }),
        /* @__PURE__ */ jsxs("label", { className: "mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-3 dark:border-gray-800", children: [
          /* @__PURE__ */ jsx(
            "input",
            {
              type: "checkbox",
              checked: includeMeta,
              onChange: (event) => setIncludeMeta(event.target.checked),
              className: "mt-1 h-4 w-4 flex-shrink-0 accent-gray-900 dark:accent-white"
            }
          ),
          /* @__PURE__ */ jsxs("span", { children: [
            /* @__PURE__ */ jsx("span", { className: "block text-sm font-medium text-gray-900 dark:text-white", children: "Include export metadata" }),
            /* @__PURE__ */ jsx("span", { className: "block text-xs text-gray-500 dark:text-gray-400", children: "App name, schema version, timestamp and the dataset list." })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "mt-5 rounded-xl bg-gray-50 p-4 text-sm dark:bg-gray-950/60", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3", children: [
            /* @__PURE__ */ jsx("span", { className: "text-gray-600 dark:text-gray-300", children: "Collections" }),
            /* @__PURE__ */ jsx("span", { className: "truncate text-right font-medium text-gray-900 dark:text-white", children: selectionLabel })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "mt-1 flex items-center justify-between", children: [
            /* @__PURE__ */ jsx("span", { className: "text-gray-600 dark:text-gray-300", children: "Files" }),
            /* @__PURE__ */ jsx("span", { className: "font-medium text-gray-900 dark:text-white", children: files.length })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "mt-1 flex items-center justify-between", children: [
            /* @__PURE__ */ jsx("span", { className: "text-gray-600 dark:text-gray-300", children: "Records" }),
            /* @__PURE__ */ jsx("span", { className: "font-medium text-gray-900 dark:text-white", children: recordCount })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "mt-1 flex items-center justify-between", children: [
            /* @__PURE__ */ jsx("span", { className: "text-gray-600 dark:text-gray-300", children: "Estimated size" }),
            /* @__PURE__ */ jsx("span", { className: "font-medium text-gray-900 dark:text-white", children: formatBytes(totalBytes) })
          ] }),
          files.length === 1 && /* @__PURE__ */ jsx("p", { className: "mt-3 truncate font-mono text-xs text-gray-500 dark:text-gray-400", children: files[0].fileName })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "mt-4 grid grid-cols-1 gap-2", children: [
          /* @__PURE__ */ jsx(AdminButton, { variant: "primary", icon: Download, onClick: handleExport, disabled: !canExport, children: files.length > 1 ? "Download files" : "Download JSON" }),
          /* @__PURE__ */ jsx(
            AdminButton,
            {
              icon: ClipboardCopy,
              onClick: handleCopy,
              disabled: files.length !== 1 || !canExport,
              children: "Copy to clipboard"
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs(AdminPanel, { className: "p-5", children: [
      /* @__PURE__ */ jsxs("div", { className: "mb-4 flex flex-wrap items-start justify-between gap-3", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold text-gray-900 dark:text-white", children: "Restore from a backup" }),
          /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-500 dark:text-gray-400", children: "Merge a previously exported JSON file into one collection. Records are matched by id, so existing entries are updated instead of duplicated." })
        ] }),
        /* @__PURE__ */ jsx(FolderArchive, { size: 20, className: "text-gray-400" })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-center", children: [
        /* @__PURE__ */ jsx(
          AdminSelect,
          {
            value: importTarget,
            onChange: (value) => setImportTarget(value),
            ariaLabel: "Import target collection",
            options: IMPORT_TARGETS.map((target) => ({
              value: target,
              label: IMPORT_TARGET_LABELS[target]
            }))
          }
        ),
        /* @__PURE__ */ jsxs("p", { className: "flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400", children: [
          /* @__PURE__ */ jsx(FileJson, { size: 14 }),
          " JSON files only"
        ] }),
        /* @__PURE__ */ jsx(AdminButton, { icon: Upload, onClick: openImportPicker, loading: importing, children: importing ? "Importing…" : "Choose JSON file" })
      ] }),
      /* @__PURE__ */ jsx("input", { ...importInputProps })
    ] })
  ] });
};
const PROJECT_ADAPTER = {
  noun: "project",
  label: (project) => project.title,
  remove: deleteProject,
  setFeatured: (id, featured) => updateProject(id, { featured })
};
const BLOG_ADAPTER = {
  noun: "post",
  label: (blog) => blog.title,
  remove: deleteBlog,
  setFeatured: (id, featured) => updateBlog(id, { featured })
};
function errorMessage(error) {
  return error instanceof Error ? error.message : "Something went wrong.";
}
const AdminDashboard = ({ onLogout }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { collections, status, error, lastLoadedAt, refresh } = useAdminCollections();
  const { notices, notify, dismiss } = useAdminNotices();
  const [formTarget, setFormTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const tabParam = searchParams.get("tab");
  const activeTab = isAdminTabId(tabParam) ? tabParam : DEFAULT_ADMIN_TAB;
  const counts = useMemo(() => getDatasetCounts(collections), [collections]);
  const knownCategories = useMemo(
    () => Array.from(new Set(collections.projects.map((project) => project.category).filter(Boolean))),
    [collections.projects]
  );
  const navigate = useCallback(
    (tab) => {
      setFormTarget(null);
      setSearchParams(tab === DEFAULT_ADMIN_TAB ? {} : { tab }, { replace: true });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [setSearchParams]
  );
  const previousTabRef = useRef(activeTab);
  useEffect(() => {
    if (previousTabRef.current === activeTab) return;
    previousTabRef.current = activeTab;
    if (activeTab === "overview" || activeTab === "export") {
      refresh({ silent: true });
    }
  }, [activeTab, refresh]);
  const runAction = useCallback(
    async (action, success) => {
      setSaving(true);
      try {
        await action();
        await refresh({ silent: true });
        notify({ tone: "success", message: success });
      } catch (err) {
        notify({ tone: "error", title: "Action failed", message: errorMessage(err) });
      } finally {
        setSaving(false);
      }
    },
    [notify, refresh]
  );
  async function handleDelete(adapter, item) {
    const confirmed = window.confirm(
      `Delete “${adapter.label(item)}”? This cannot be undone.`
    );
    if (!confirmed) return;
    await runAction(
      () => adapter.remove(item.id),
      `${adapter.noun[0].toUpperCase()}${adapter.noun.slice(1)} deleted.`
    );
  }
  async function handleToggleFeatured(adapter, item) {
    await runAction(
      () => adapter.setFeatured(item.id, !item.featured),
      `“${adapter.label(item)}” ${item.featured ? "removed from" : "marked as"} featured.`
    );
  }
  const openProjectEditor = (project) => {
    setFormTarget(project ? { type: "project", mode: "edit", item: project } : { type: "project", mode: "create" });
  };
  const openBlogEditor = (blog) => {
    setFormTarget(blog ? { type: "blog", mode: "edit", item: blog } : { type: "blog", mode: "create" });
  };
  const closeEditor = useCallback(() => setFormTarget(null), []);
  const handleProjectSubmit = async (data) => {
    if (formTarget?.type !== "project") return;
    setSaving(true);
    try {
      if (formTarget.mode === "create") {
        await createProject(data);
      } else {
        await updateProject(formTarget.item.id, data);
      }
      await refresh({ silent: true });
      notify({
        tone: "success",
        message: `Project ${formTarget.mode === "create" ? "created" : "updated"}.`
      });
      closeEditor();
    } catch (err) {
      notify({ tone: "error", title: "Save failed", message: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  };
  const handleBlogSubmit = async (data) => {
    if (formTarget?.type !== "blog") return;
    setSaving(true);
    try {
      if (formTarget.mode === "create") {
        await createBlog(data);
      } else {
        await updateBlog(formTarget.item.id, data);
      }
      await refresh({ silent: true });
      notify({
        tone: "success",
        message: `Blog post ${formTarget.mode === "create" ? "created" : "updated"}.`
      });
      closeEditor();
    } catch (err) {
      notify({ tone: "error", title: "Save failed", message: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  };
  const handleCollectionChanged = useCallback(() => {
    refresh({ silent: true });
  }, [refresh]);
  const noticeStack = notices.length > 0 && /* @__PURE__ */ jsx("div", { className: "space-y-2", children: notices.map((notice) => /* @__PURE__ */ jsx(
    AdminAlert,
    {
      tone: notice.tone,
      title: notice.title,
      onDismiss: () => dismiss(notice.id),
      children: notice.message
    },
    notice.id
  )) });
  if (formTarget) {
    const isProject = formTarget.type === "project";
    const isCreate = formTarget.mode === "create";
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-gray-50 px-4 py-6 text-gray-900 dark:bg-gray-950 dark:text-gray-100 md:px-8", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-6xl space-y-4", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [
        /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            onClick: closeEditor,
            className: "flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-gray-900 dark:text-gray-400 dark:hover:text-white",
            children: [
              /* @__PURE__ */ jsx(ArrowLeft, { size: 16 }),
              " Back to ",
              isProject ? "projects" : "blog posts"
            ]
          }
        ),
        /* @__PURE__ */ jsxs("p", { className: "flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400", children: [
          isProject ? /* @__PURE__ */ jsx(FolderKanban, { size: 14 }) : /* @__PURE__ */ jsx(FileText, { size: 14 }),
          isCreate ? "New" : "Editing",
          " ",
          isProject ? "project" : "blog post"
        ] })
      ] }),
      noticeStack,
      isProject ? /* @__PURE__ */ jsx(
        ProjectForm,
        {
          initialData: formTarget.mode === "edit" ? formTarget.item : void 0,
          onSubmit: handleProjectSubmit,
          onCancel: closeEditor,
          loading: saving,
          mode: formTarget.mode,
          knownCategories
        }
      ) : /* @__PURE__ */ jsx(
        BlogForm,
        {
          initialData: formTarget.mode === "edit" ? formTarget.item : void 0,
          onSubmit: handleBlogSubmit,
          onCancel: closeEditor,
          loading: saving,
          mode: formTarget.mode
        }
      )
    ] }) });
  }
  const renderTab = () => {
    switch (activeTab) {
      case "overview":
        return /* @__PURE__ */ jsx(
          OverviewSection,
          {
            collections,
            status,
            lastLoadedAt,
            onRefresh: () => refresh(),
            onNavigate: navigate,
            onCreateProject: () => openProjectEditor(),
            onCreateBlog: () => openBlogEditor()
          }
        );
      case "projects":
        return /* @__PURE__ */ jsx(
          ProjectsSection,
          {
            projects: collections.projects,
            loading: status === "loading",
            notify,
            onImported: handleCollectionChanged,
            onCreate: () => openProjectEditor(),
            onEdit: openProjectEditor,
            onDelete: (project) => handleDelete(PROJECT_ADAPTER, project),
            onToggleFeatured: (project) => handleToggleFeatured(PROJECT_ADAPTER, project)
          }
        );
      case "blogs":
        return /* @__PURE__ */ jsx(
          BlogsSection,
          {
            blogs: collections.blogs,
            loading: status === "loading",
            notify,
            onImported: handleCollectionChanged,
            onCreate: () => openBlogEditor(),
            onEdit: openBlogEditor,
            onDelete: (blog) => handleDelete(BLOG_ADAPTER, blog),
            onToggleFeatured: (blog) => handleToggleFeatured(BLOG_ADAPTER, blog)
          }
        );
      case "skills":
        return /* @__PURE__ */ jsx(SkillsManager, { onDataChanged: handleCollectionChanged });
      case "journey":
        return /* @__PURE__ */ jsx(JourneyManager, { onDataChanged: handleCollectionChanged });
      case "export":
        return /* @__PURE__ */ jsx(
          ExportSection,
          {
            collections,
            status,
            lastLoadedAt,
            onRefresh: () => refresh(),
            onImported: handleCollectionChanged,
            onNotify: notify
          }
        );
      default:
        return null;
    }
  };
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto flex min-h-screen max-w-[1800px] flex-col lg:flex-row", children: [
    /* @__PURE__ */ jsx(
      AdminSidebar,
      {
        activeTab,
        counts,
        loading: status === "loading",
        onTabChange: navigate,
        onLogout
      }
    ),
    /* @__PURE__ */ jsx("main", { className: "flex-1 px-4 py-5 md:px-6 lg:px-8", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1400px] space-y-4", children: [
      noticeStack,
      error && /* @__PURE__ */ jsx(AdminAlert, { tone: "error", title: "Could not load content", children: /* @__PURE__ */ jsxs("span", { className: "flex flex-wrap items-center gap-3", children: [
        error,
        /* @__PURE__ */ jsx(AdminButton, { size: "sm", icon: RefreshCw, onClick: () => refresh(), children: "Retry" })
      ] }) }),
      renderTab()
    ] }) })
  ] }) });
};
const AdminLogin = ({ onLogin }) => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      if (password === "Welcome_Back") {
        localStorage.setItem("admin_auth_token", "admin_authenticated_2025");
        onLogin(true);
      } else {
        setError("Invalid password. Please try again.");
        setPassword("");
      }
    } catch (err) {
      setError("Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4", children: /* @__PURE__ */ jsx("div", { className: "w-full max-w-md", children: /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8", children: [
    /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center mb-6", children: /* @__PURE__ */ jsx("div", { className: "p-3 bg-blue-500 rounded-lg", children: /* @__PURE__ */ jsx(Lock, { className: "text-white", size: 28 }) }) }),
    /* @__PURE__ */ jsx("h1", { className: "text-3xl font-bold text-center text-gray-900 dark:text-white mb-2", children: "Admin Dashboard" }),
    /* @__PURE__ */ jsx("p", { className: "text-center text-gray-600 dark:text-gray-400 mb-6", children: "Manage your portfolio projects" }),
    error && /* @__PURE__ */ jsxs("div", { className: "mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3", children: [
      /* @__PURE__ */ jsx(AlertCircle, { className: "text-red-500 flex-shrink-0 mt-0.5", size: 20 }),
      /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("p", { className: "font-semibold text-red-800 dark:text-red-200 text-sm", children: error }) })
    ] }),
    /* @__PURE__ */ jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1", children: "Password" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            type: "password",
            value: password,
            onChange: (e) => setPassword(e.target.value),
            placeholder: "Enter admin password",
            disabled: loading,
            className: "w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dark:bg-gray-700 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
          }
        )
      ] }),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "submit",
          disabled: loading || !password,
          className: "w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed",
          children: loading ? "Authenticating..." : "Access Admin Dashboard"
        }
      )
    ] }),
    /* @__PURE__ */ jsx("div", { className: "mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg", children: /* @__PURE__ */ jsxs("p", { className: "text-sm text-blue-800 dark:text-blue-200", children: [
      /* @__PURE__ */ jsx("strong", { children: "Welcome_Back :" }),
      " mahmoud-ath"
    ] }) }),
    /* @__PURE__ */ jsx("p", { className: "text-center text-xs text-gray-600 dark:text-gray-400 mt-6", children: "This is a secure admin area. Only authorized users should access this page." })
  ] }) }) });
};
const AdminPage = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem("admin_auth_token");
    if (token === "admin_authenticated_2025") {
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);
  const handleLogin = (success) => {
    if (success) {
      setIsAuthenticated(true);
    }
  };
  const handleLogout = () => {
    localStorage.removeItem("admin_auth_token");
    setIsAuthenticated(false);
  };
  if (loading) {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center", children: /* @__PURE__ */ jsx("div", { className: "animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" }) });
  }
  if (!isAuthenticated) {
    return /* @__PURE__ */ jsx(AdminLogin, { onLogin: handleLogin });
  }
  return /* @__PURE__ */ jsx(AdminDashboard, { onLogout: handleLogout });
};
export {
  AdminPage as default
};
