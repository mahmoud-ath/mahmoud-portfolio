/**
 * Admin Dashboard Page
 * Complete management interface with Projects & Blogs CRUD
 */

import React, { useState, useEffect, useRef } from 'react';
import { Project } from '../../../lib/types/Project_Section';
import { BlogPost } from '../../../lib/data/blogs';
import {
  getAllProjects,
  createProject,
  updateProject,
  deleteProject,
} from '../../../lib/api/projectsAPI';
import {
  getAllBlogs,
  createBlog,
  updateBlog,
  deleteBlog,
} from '../../../lib/api/blogsAPI';
import ProjectForm from './ProjectForm';
import BlogForm from './BlogForm';
import SkillsManager from './SkillsManager';
import JourneyManager from './JourneyManager';
import { AlertCircle, Plus, Trash2, X, FileText, FolderKanban, Search, ArrowUpDown, MoreHorizontal, PencilLine, LogOut, Star, Wrench, Route } from 'lucide-react';

type Tab = 'projects' | 'blogs' | 'skills' | 'journey';

const TAB_META: Record<Tab, { label: string; heading: string; description: string }> = {
  projects: {
    label: 'Projects',
    heading: 'Project library',
    description: 'Manage projects, gallery order, links, and metadata.',
  },
  blogs: {
    label: 'Blog Posts',
    heading: 'Blog library',
    description: 'Manage posts, cover images, tags, and editorial content.',
  },
  skills: {
    label: 'Skills',
    heading: 'Skills library',
    description: 'Manage skill categories, proficiency levels and ordering.',
  },
  journey: {
    label: 'Journey',
    heading: 'My Journey',
    description: 'Manage work experience, education and certifications.',
  },
};

/** Tabs backed by the projects/blogs tables (vs. the dedicated managers). */
const isCollectionTab = (tab: Tab): tab is 'projects' | 'blogs' =>
  tab === 'projects' || tab === 'blogs';

const API_BASE_URL = import.meta.env.DEV ? 'http://localhost:3001/api' : '/api';

interface AdminState {
  tab: Tab;
  projects: Project[];
  blogs: BlogPost[];
  loading: boolean;
  error: string | null;
  success: string | null;
  formMode: 'hidden' | 'create' | 'edit';
  selectedProject: Project | null;
  selectedBlog: BlogPost | null;
  filterCategory: string;
  searchQuery: string;
  sortBy: 'date' | 'title' | 'impact';
  expandedId: string | null;
}

interface AdminDashboardProps {
  onLogout?: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const jsonFileInputRef = useRef<HTMLInputElement>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [state, setState] = useState<AdminState>({
    tab: 'projects',
    projects: [],
    blogs: [],
    loading: true,
    error: null,
    success: null,
    formMode: 'hidden',
    selectedProject: null,
    selectedBlog: null,
    filterCategory: 'all',
    searchQuery: '',
    sortBy: 'date',
    expandedId: null,
  });

  // Fetch data on mount and tab change
  useEffect(() => {
    if (state.tab === 'projects') loadProjects();
    else if (state.tab === 'blogs') loadBlogs();
  }, [state.tab]);

  // Clear success message after 5 seconds
  useEffect(() => {
    if (state.success) {
      const timer = setTimeout(() => {
        setState(prev => ({ ...prev, success: null }));
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [state.success]);

  const [importingJson, setImportingJson] = useState(false);

  /* ── Projects ── */

  const loadProjects = async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const projects = await getAllProjects();
      setState(prev => ({ ...prev, projects: projects || [], loading: false }));
    } catch {
      setState(prev => ({ ...prev, error: 'Failed to load projects', loading: false }));
    }
  };

  const handleCreateClick = () => {
    setState(prev => ({ ...prev, formMode: 'create', selectedProject: null, selectedBlog: null }));
  };

  const handleEditClick = (project: Project) => {
    setState(prev => ({ ...prev, formMode: 'edit', selectedProject: project, selectedBlog: null }));
  };

  const handleToggleFeatured = async (project: Project) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      await updateProject(project.id, { featured: !project.featured });
      setState(prev => ({
        ...prev,
        success: `${project.title} ${project.featured ? 'removed from' : 'marked as'} featured successfully!`,
      }));
      await loadProjects();
    } catch (err) {
      console.error('Toggle featured error:', err);
      setState(prev => ({ ...prev, error: 'Failed to update featured status' }));
    } finally {
      setState(prev => ({ ...prev, loading: false }));
    }
  };

  const handleFormCancel = () => {
    setState(prev => ({ ...prev, formMode: 'hidden', selectedProject: null, selectedBlog: null }));
  };

  /* ── Blogs ── */

  const loadBlogs = async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const blogs = await getAllBlogs();
      setState(prev => ({ ...prev, blogs: blogs || [], loading: false }));
    } catch {
      setState(prev => ({ ...prev, error: 'Failed to load blogs', loading: false }));
    }
  };

  const handleCreateBlogClick = () => {
    setState(prev => ({ ...prev, formMode: 'create', selectedBlog: null, selectedProject: null }));
  };

  const handleEditBlogClick = (blog: BlogPost) => {
    setState(prev => ({ ...prev, formMode: 'edit', selectedBlog: blog, selectedProject: null }));
  };

  const handleJsonImportClick = () => {
    jsonFileInputRef.current?.click();
  };

  const handleJsonImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportingJson(true);
    setState(prev => ({ ...prev, error: null }));

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('target', state.tab);

      const response = await fetch(`${API_BASE_URL}/import/json`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error || 'Failed to import JSON');
      }

      const result = await response.json();
      setState(prev => ({
        ...prev,
        success: `Imported ${result.importedCount} ${result.target} from JSON successfully!`,
      }));

      if (state.tab === 'projects') {
        await loadProjects();
      } else {
        await loadBlogs();
      }
    } catch (err) {
      console.error('JSON import error:', err);
      setState(prev => ({
        ...prev,
        error: err instanceof Error ? err.message : 'Failed to import JSON',
      }));
    } finally {
      setImportingJson(false);
      if (jsonFileInputRef.current) {
        jsonFileInputRef.current.value = '';
      }
    }
  };

  /* ── Form Submit ── */

  const handleFormSubmit = async (data: any) => {
    console.log('📥 Admin received form data, links:', JSON.stringify(data.links));
    setState(prev => ({ ...prev, loading: true }));
    try {
      if (state.tab === 'projects') {
        if (state.formMode === 'create') {
          await createProject(data as Omit<Project, 'id'>);
          setState(prev => ({ ...prev, success: 'Project created successfully!' }));
        } else if (state.selectedProject) {
          await updateProject(state.selectedProject.id, data);
          setState(prev => ({ ...prev, success: 'Project updated successfully!' }));
        }
        await loadProjects();
      } else {
        if (state.formMode === 'create') {
          await createBlog(data as Omit<BlogPost, 'id'>);
          setState(prev => ({ ...prev, success: 'Blog post created successfully!' }));
        } else if (state.selectedBlog) {
          await updateBlog(state.selectedBlog.id, data);
          setState(prev => ({ ...prev, success: 'Blog post updated successfully!' }));
        }
        await loadBlogs();
      }
      // Brief pause to show success, then return to dashboard
      setTimeout(() => {
        setState(prev => ({ ...prev, formMode: 'hidden', selectedProject: null, selectedBlog: null }));
      }, 800);
    } catch (err) {
      console.error('Form submit error:', err);
      setState(prev => ({ ...prev, error: `Failed to save: ${err instanceof Error ? err.message : 'Unknown error'}` }));
    } finally {
      setState(prev => ({ ...prev, loading: false }));
    }
  };

  /* ── Delete ── */

  const handleDelete = async (id: string) => {
    const label = state.tab === 'projects' ? 'project' : 'blog post';
    if (confirm(`Are you sure you want to delete this ${label}? This action cannot be undone.`)) {
      setState(prev => ({ ...prev, loading: true }));
      try {
        if (state.tab === 'projects') {
          await deleteProject(id);
          setState(prev => ({ ...prev, success: 'Project deleted successfully!' }));
          await loadProjects();
        } else {
          await deleteBlog(id);
          setState(prev => ({ ...prev, success: 'Blog post deleted successfully!' }));
          await loadBlogs();
        }
      } catch {
        setState(prev => ({ ...prev, error: `Failed to delete ${label}. Please try again.` }));
      } finally {
        setState(prev => ({ ...prev, loading: false }));
      }
    }
  };

  // Filter and sort projects
  const filteredProjects = state.projects
    .filter(p => {
      const matchesCategory = state.filterCategory === 'all' || p.category === state.filterCategory;
      const matchesSearch =
        state.searchQuery === '' ||
        p.title.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(state.searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      switch (state.sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'impact':
          return b.impactScore - a.impactScore;
        case 'date':
        default:
          return new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime();
      }
    });

  /* ── Filter blogs ── */
  const filteredBlogs = state.blogs
    .filter(b => {
      if (!state.searchQuery) return true;
      const q = state.searchQuery.toLowerCase();
      return b.title.toLowerCase().includes(q) || b.excerpt.toLowerCase().includes(q);
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const closeAllMenus = () => setActiveMenuId(null);

  const formatDate = (value?: string | null) => {
    if (!value) return '—';
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleDateString();
  };

  /* ── Render form if in form mode ── */
  if (state.formMode !== 'hidden') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          <button
            onClick={handleFormCancel}
            className="mb-6 flex items-center gap-2 px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition"
          >
            ← Back to Dashboard
          </button>

          {/* Form-level alerts */}
          {state.error && (
            <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
              <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
              <div>
                <p className="font-semibold text-red-800 dark:text-red-200">Error</p>
                <p className="text-red-700 dark:text-red-300 text-sm">{state.error}</p>
              </div>
              <button onClick={() => setState(prev => ({ ...prev, error: null }))} className="ml-auto text-red-500 hover:text-red-700"><X size={18} /></button>
            </div>
          )}
          {state.success && (
            <div className="mb-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3">
              <AlertCircle className="text-green-500 flex-shrink-0 mt-0.5" size={20} />
              <div>
                <p className="font-semibold text-green-800 dark:text-green-200">Success</p>
                <p className="text-green-700 dark:text-green-300 text-sm">{state.success}</p>
              </div>
            </div>
          )}

          {state.tab === 'projects' ? (
            <ProjectForm
              initialData={state.selectedProject || undefined}
              onSubmit={handleFormSubmit}
              onCancel={handleFormCancel}
              loading={state.loading}
              mode={state.formMode}
            />
          ) : (
            <BlogForm
              initialData={state.selectedBlog || undefined}
              onSubmit={handleFormSubmit}
              onCancel={handleFormCancel}
              loading={state.loading}
              mode={state.formMode}
            />
          )}
        </div>
      </div>
    );
  }

  /* ── Dashboard ── */
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100" onClick={closeAllMenus}>
      <div className="mx-auto flex min-h-screen max-w-[1800px] flex-col lg:flex-row">
        <aside className="border-b border-gray-200 bg-white/95 px-3 py-3 backdrop-blur dark:border-gray-800 dark:bg-gray-900/95 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:flex-col lg:border-b-0 lg:border-r">
          <div className="flex items-center gap-3 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-900 text-white dark:bg-white dark:text-gray-900">
              {state.tab === 'projects' && <FolderKanban size={20} />}
              {state.tab === 'blogs' && <FileText size={20} />}
              {state.tab === 'skills' && <Wrench size={20} />}
              {state.tab === 'journey' && <Route size={20} />}
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Admin</p>
              <h1 className="text-base font-semibold leading-tight">
                {TAB_META[state.tab].label}
              </h1>
            </div>
          </div>

          <div className="space-y-2">
            <button
              onClick={() => setState(prev => ({ ...prev, tab: 'projects', formMode: 'hidden', searchQuery: '', filterCategory: 'all', expandedId: null }))}
              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm transition ${state.tab === 'projects' ? 'border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900' : 'border-gray-200 bg-transparent hover:bg-gray-100 dark:border-gray-800 dark:hover:bg-gray-800'}`}
            >
              <span className="flex items-center gap-2"><FolderKanban size={16} /> Projects</span>
              <span className="text-xs opacity-70">{state.projects.length}</span>
            </button>
            <button
              onClick={() => setState(prev => ({ ...prev, tab: 'blogs', formMode: 'hidden', searchQuery: '', filterCategory: 'all', expandedId: null }))}
              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm transition ${state.tab === 'blogs' ? 'border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900' : 'border-gray-200 bg-transparent hover:bg-gray-100 dark:border-gray-800 dark:hover:bg-gray-800'}`}
            >
              <span className="flex items-center gap-2"><FileText size={16} /> Blog Posts</span>
              <span className="text-xs opacity-70">{state.blogs.length}</span>
            </button>
            <button
              onClick={() => setState(prev => ({ ...prev, tab: 'skills', formMode: 'hidden', searchQuery: '', filterCategory: 'all', expandedId: null }))}
              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm transition ${state.tab === 'skills' ? 'border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900' : 'border-gray-200 bg-transparent hover:bg-gray-100 dark:border-gray-800 dark:hover:bg-gray-800'}`}
            >
              <span className="flex items-center gap-2"><Wrench size={16} /> Skills</span>
            </button>
            <button
              onClick={() => setState(prev => ({ ...prev, tab: 'journey', formMode: 'hidden', searchQuery: '', filterCategory: 'all', expandedId: null }))}
              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm transition ${state.tab === 'journey' ? 'border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900' : 'border-gray-200 bg-transparent hover:bg-gray-100 dark:border-gray-800 dark:hover:bg-gray-800'}`}
            >
              <span className="flex items-center gap-2"><Route size={16} /> Journey</span>
            </button>
          </div>

          {isCollectionTab(state.tab) && (
            <div className="mt-5 space-y-2">
              <button
                onClick={state.tab === 'projects' ? handleCreateClick : handleCreateBlogClick}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 px-3 py-2.5 text-sm font-medium text-white transition hover:bg-black dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
              >
                <Plus size={18} /> Create {state.tab === 'projects' ? 'Project' : 'Blog'}
              </button>
              <input ref={jsonFileInputRef} type="file" accept="application/json,.json" className="hidden" onChange={handleJsonImport} />
              <button
                onClick={handleJsonImportClick}
                disabled={importingJson}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800"
              >
                {importingJson ? 'Importing...' : 'Import JSON'}
              </button>
            </div>
          )}

          <div className="mt-5 rounded-2xl border border-gray-200 bg-gray-50 p-3 text-sm text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300">
            <div className="flex items-center gap-2 font-medium text-gray-900 dark:text-white">
              <ArrowUpDown size={16} /> Workspace
            </div>
            <p className="mt-2">Search, filter, sort, create, edit, import, and delete content from one place.</p>
          </div>

          <div className="mt-5 lg:mt-auto lg:pt-4">
            <button
              onClick={onLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700 transition hover:bg-red-100 dark:border-red-900 dark:bg-red-900/20 dark:text-red-200 dark:hover:bg-red-900/30"
            >
              <LogOut size={16} /> Logout
            </button>
          </div>
        </aside>

        <main className="flex-1 px-4 py-4 md:px-6 lg:px-8 lg:py-6">
          {state.tab === 'skills' && (
            <div className="mx-auto max-w-[1400px]">
              <SkillsManager />
            </div>
          )}

          {state.tab === 'journey' && (
            <div className="mx-auto max-w-[1400px]">
              <JourneyManager />
            </div>
          )}

          {isCollectionTab(state.tab) && (
          <div className="mx-auto max-w-[1400px] space-y-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Content management</p>
                <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
                  {TAB_META[state.tab].heading}
                </h2>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  {TAB_META[state.tab].description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300">
                  {state.tab === 'projects' ? filteredProjects.length : filteredBlogs.length} items
                </div>
                {state.error && (
                  <button onClick={() => setState(prev => ({ ...prev, error: null }))} className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-200">
                    Error: {state.error}
                  </button>
                )}
                {state.success && (
                  <button onClick={() => setState(prev => ({ ...prev, success: null }))} className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-900/20 dark:text-green-200">
                    {state.success}
                  </button>
                )}
              </div>
            </div>

            <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-4">
                <label className="flex items-center gap-3 rounded-xl border border-gray-200 px-3 py-2 dark:border-gray-800 lg:col-span-2">
                  <Search size={16} className="text-gray-400" />
                  <input
                    type="text"
                    placeholder={`Search ${state.tab === 'projects' ? 'projects' : 'blog posts'}...`}
                    value={state.searchQuery}
                    onChange={(e) => setState(prev => ({ ...prev, searchQuery: e.target.value }))}
                    className="w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
                  />
                </label>
                {state.tab === 'projects' ? (
                  <select
                    value={state.filterCategory}
                    onChange={(e) => setState(prev => ({ ...prev, filterCategory: e.target.value }))}
                    className="rounded-xl border border-gray-200 bg-transparent px-3 py-2 text-sm outline-none dark:border-gray-800"
                  >
                    <option value="all">All Categories</option>
                    <option value="web-dev">Web Development</option>
                    <option value="machine-learning">Machine Learning</option>
                    <option value="data-analyst">Data Analysis</option>
                  </select>
                ) : (
                  <div className="rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-500 dark:border-gray-800">Blog filters are search-based</div>
                )}
                <select
                  value={state.sortBy}
                  onChange={(e) => setState(prev => ({ ...prev, sortBy: e.target.value as AdminState['sortBy'] }))}
                  className="rounded-xl border border-gray-200 bg-transparent px-3 py-2 text-sm outline-none dark:border-gray-800"
                >
                  <option value="date">Newest first</option>
                  <option value="title">Title A-Z</option>
                  <option value="impact">Impact high</option>
                </select>
              </div>
            </section>

            {state.loading ? (
              <div className="flex items-center justify-center rounded-2xl border border-gray-200 bg-white py-20 dark:border-gray-800 dark:bg-gray-900">
                <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-gray-900 dark:border-white" />
              </div>
            ) : state.tab === 'projects' ? (
              <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
                    <thead className="bg-gray-50 dark:bg-gray-950/70">
                      <tr className="text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        <th className="px-4 py-3">Project</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Tier</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Featured</th>
                        <th className="px-4 py-3">Impact</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                      {filteredProjects.map(project => (
                        <tr key={project.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/60">
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              <img src={project.image} alt={project.title} className="h-12 w-12 rounded-lg object-cover ring-1 ring-gray-200 dark:ring-gray-800" />
                              <div>
                                <div className="font-medium text-gray-900 dark:text-white">{project.title}</div>
                                <div className="mt-1 flex flex-wrap gap-1 text-xs text-gray-500 dark:text-gray-400">
                                  {project.featured && <span className="rounded-full bg-gray-100 px-2 py-0.5 dark:bg-gray-800">Featured</span>}
                                  {project.isNew && <span className="rounded-full bg-gray-100 px-2 py-0.5 dark:bg-gray-800">New</span>}
                                  {project.isTrending && <span className="rounded-full bg-gray-100 px-2 py-0.5 dark:bg-gray-800">Trending</span>}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">{project.category}</td>
                          <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">{project.tier}</td>
                          <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">{project.projectType}</td>
                          <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                            <button
                              type="button"
                              onClick={() => handleToggleFeatured(project)}
                              className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium transition ${project.featured ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'}`}
                            >
                              <Star size={12} className={project.featured ? 'fill-current' : ''} />
                              {project.featured ? 'Featured' : 'Not featured'}
                            </button>
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">{project.impactScore}</td>
                          <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">{formatDate(project.createdAt)}</td>
                          <td className="px-4 py-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button onClick={() => handleEditClick(project)} className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium hover:bg-gray-100 dark:border-gray-800 dark:hover:bg-gray-800">Quick edit</button>
                              <details className="relative inline-block text-left">
                                <summary className="list-none rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium hover:bg-gray-100 dark:border-gray-800 dark:hover:bg-gray-800">
                                  <span className="flex items-center gap-2"><MoreHorizontal size={16} /> More</span>
                                </summary>
                                <div className="absolute right-0 z-20 mt-2 w-40 rounded-xl border border-gray-200 bg-white p-2 shadow-lg dark:border-gray-800 dark:bg-gray-950">
                                  <button onClick={(event) => { event.preventDefault(); setActiveMenuId(null); handleEditClick(project); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-900/50">
                                    <PencilLine size={16} /> Quick edit
                                  </button>
                                  <button onClick={(event) => { event.preventDefault(); setActiveMenuId(null); handleToggleFeatured(project); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-900/50">
                                    <Star size={16} className={project.featured ? 'fill-current' : ''} /> {project.featured ? 'Unfeature' : 'Feature'}
                                  </button>
                                  <button onClick={(event) => { event.preventDefault(); setActiveMenuId(null); handleDelete(project.id); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20">
                                    <Trash2 size={16} /> Delete
                                  </button>
                                </div>
                              </details>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ) : (
              <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
                    <thead className="bg-gray-50 dark:bg-gray-950/70">
                      <tr className="text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        <th className="px-4 py-3">Post</th>
                        <th className="px-4 py-3">Read Time</th>
                        <th className="px-4 py-3">Featured</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                      {filteredBlogs.map(blog => (
                        <tr key={blog.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/60">
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              <img src={blog.image} alt={blog.title} className="h-12 w-12 rounded-lg object-cover ring-1 ring-gray-200 dark:ring-gray-800" />
                              <div>
                                <div className="font-medium text-gray-900 dark:text-white">{blog.title}</div>
                                <div className="mt-1 flex flex-wrap gap-1 text-xs text-gray-500 dark:text-gray-400">
                                  {blog.tags.slice(0, 3).map(tag => (<span key={tag} className="rounded-full bg-gray-100 px-2 py-0.5 dark:bg-gray-800">{tag}</span>))}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">{blog.readTime}</td>
                          <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">{blog.featured ? 'Yes' : 'No'}</td>
                          <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">{formatDate(blog.date)}</td>
                          <td className="px-4 py-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button onClick={() => handleEditBlogClick(blog)} className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium hover:bg-gray-100 dark:border-gray-800 dark:hover:bg-gray-800">Quick edit</button>
                              <details className="relative inline-block text-left">
                                <summary className="list-none rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium hover:bg-gray-100 dark:border-gray-800 dark:hover:bg-gray-800">
                                  <span className="flex items-center gap-2"><MoreHorizontal size={16} /> More</span>
                                </summary>
                                <div className="absolute right-0 z-20 mt-2 w-40 rounded-xl border border-gray-200 bg-white p-2 shadow-lg dark:border-gray-800 dark:bg-gray-950">
                                  <button onClick={(event) => { event.preventDefault(); setActiveMenuId(null); handleDelete(blog.id); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20">
                                    <Trash2 size={16} /> Delete
                                  </button>
                                </div>
                              </details>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
