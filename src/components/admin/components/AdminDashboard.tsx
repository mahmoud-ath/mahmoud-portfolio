/**
 * Admin Dashboard shell.
 *
 * Responsibilities kept deliberately small:
 *  - resolve the active tab from the URL (`/admin?tab=…`),
 *  - load one shared snapshot of every collection,
 *  - run the project/blog CRUD actions,
 *  - compose the sidebar with the selected section.
 *
 * All the heavy lifting lives in `sections/`, `lib/` and `hooks/` so this file
 * stays a wiring layer instead of a 700-line component.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, FileText, FolderKanban, RefreshCw } from 'lucide-react';
import type { BlogPost } from '../../../lib/data/blogs';
import {
  createBlog,
  deleteBlog,
  updateBlog,
} from '../../../lib/api/blogsAPI';
import {
  createProject,
  deleteProject,
  updateProject,
} from '../../../lib/api/projectsAPI';
import type { Project } from '../../../lib/types/Project_Section';
import AdminSidebar from './AdminSidebar';
import ProjectForm from './ProjectForm';
import BlogForm from './BlogForm';
import SkillsManager from './SkillsManager';
import JourneyManager from './JourneyManager';
import {
  DEFAULT_ADMIN_TAB,
  isAdminTabId,
  type AdminTabId,
} from '../config/adminTabs';
import { useAdminCollections } from '../hooks/useAdminCollections';
import { useAdminNotices } from '../hooks/useAdminNotices';
import { getDatasetCounts } from '../lib/exportDatasets';
import { AdminAlert, AdminButton } from './ui';
import OverviewSection from '../sections/OverviewSection';
import ProjectsSection from '../sections/ProjectsSection';
import BlogsSection from '../sections/BlogsSection';
import ExportSection from '../sections/ExportSection';

/* ── Editor state ─────────────────────────────────────────────── */

type FormTarget =
  | { type: 'project'; mode: 'create' }
  | { type: 'project'; mode: 'edit'; item: Project }
  | { type: 'blog'; mode: 'create' }
  | { type: 'blog'; mode: 'edit'; item: BlogPost };

interface EntityAdapter<T> {
  /** Singular noun used in confirmations and messages. */
  noun: string;
  label: (item: T) => string;
  remove: (id: string) => Promise<unknown>;
  setFeatured: (id: string, featured: boolean) => Promise<unknown>;
}

const PROJECT_ADAPTER: EntityAdapter<Project> = {
  noun: 'project',
  label: (project) => project.title,
  remove: deleteProject,
  setFeatured: (id, featured) => updateProject(id, { featured }),
};

const BLOG_ADAPTER: EntityAdapter<BlogPost> = {
  noun: 'post',
  label: (blog) => blog.title,
  remove: deleteBlog,
  setFeatured: (id, featured) => updateBlog(id, { featured }),
};

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.';
}

export interface AdminDashboardProps {
  onLogout?: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { collections, status, error, lastLoadedAt, refresh } = useAdminCollections();
  const { notices, notify, dismiss } = useAdminNotices();

  const [formTarget, setFormTarget] = useState<FormTarget | null>(null);
  const [saving, setSaving] = useState(false);

  const tabParam = searchParams.get('tab');
  const activeTab: AdminTabId = isAdminTabId(tabParam) ? tabParam : DEFAULT_ADMIN_TAB;

  const counts = useMemo(() => getDatasetCounts(collections), [collections]);
  const knownCategories = useMemo(
    () => Array.from(new Set(collections.projects.map((project) => project.category).filter(Boolean))),
    [collections.projects]
  );

  /* ── Navigation ── */

  const navigate = useCallback(
    (tab: AdminTabId) => {
      setFormTarget(null);
      setSearchParams(tab === DEFAULT_ADMIN_TAB ? {} : { tab }, { replace: true });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [setSearchParams]
  );

  // Overview and export render derived numbers, so make sure the snapshot is
  // fresh when entering them (tab changes only — the initial load is handled
  // by useAdminCollections).
  const previousTabRef = useRef(activeTab);
  useEffect(() => {
    if (previousTabRef.current === activeTab) return;
    previousTabRef.current = activeTab;

    if (activeTab === 'overview' || activeTab === 'export') {
      refresh({ silent: true });
    }
  }, [activeTab, refresh]);

  /* ── Shared mutation helper ── */

  const runAction = useCallback(
    async (action: () => Promise<unknown>, success: string) => {
      setSaving(true);
      try {
        await action();
        await refresh({ silent: true });
        notify({ tone: 'success', message: success });
      } catch (err) {
        notify({ tone: 'error', title: 'Action failed', message: errorMessage(err) });
      } finally {
        setSaving(false);
      }
    },
    [notify, refresh]
  );

  async function handleDelete<T extends { id: string; featured?: boolean }>(
    adapter: EntityAdapter<T>,
    item: T
  ): Promise<void> {
    const confirmed = window.confirm(
      `Delete “${adapter.label(item)}”? This cannot be undone.`
    );
    if (!confirmed) return;

    await runAction(
      () => adapter.remove(item.id),
      `${adapter.noun[0].toUpperCase()}${adapter.noun.slice(1)} deleted.`
    );
  }

  async function handleToggleFeatured<T extends { id: string; featured?: boolean }>(
    adapter: EntityAdapter<T>,
    item: T
  ): Promise<void> {
    await runAction(
      () => adapter.setFeatured(item.id, !item.featured),
      `“${adapter.label(item)}” ${item.featured ? 'removed from' : 'marked as'} featured.`
    );
  }

  /* ── Editors ── */

  const openProjectEditor = (project?: Project) => {
    setFormTarget(project ? { type: 'project', mode: 'edit', item: project } : { type: 'project', mode: 'create' });
  };

  const openBlogEditor = (blog?: BlogPost) => {
    setFormTarget(blog ? { type: 'blog', mode: 'edit', item: blog } : { type: 'blog', mode: 'create' });
  };

  const closeEditor = useCallback(() => setFormTarget(null), []);

  const handleProjectSubmit = async (data: Omit<Project, 'id'> | Partial<Project>) => {
    if (formTarget?.type !== 'project') return;
    setSaving(true);
    try {
      if (formTarget.mode === 'create') {
        await createProject(data as Omit<Project, 'id'>);
      } else {
        await updateProject(formTarget.item.id, data);
      }
      await refresh({ silent: true });
      notify({
        tone: 'success',
        message: `Project ${formTarget.mode === 'create' ? 'created' : 'updated'}.`,
      });
      closeEditor();
    } catch (err) {
      notify({ tone: 'error', title: 'Save failed', message: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleBlogSubmit = async (data: Omit<BlogPost, 'id'> | Partial<BlogPost>) => {
    if (formTarget?.type !== 'blog') return;
    setSaving(true);
    try {
      if (formTarget.mode === 'create') {
        await createBlog(data as Omit<BlogPost, 'id'>);
      } else {
        await updateBlog(formTarget.item.id, data);
      }
      await refresh({ silent: true });
      notify({
        tone: 'success',
        message: `Blog post ${formTarget.mode === 'create' ? 'created' : 'updated'}.`,
      });
      closeEditor();
    } catch (err) {
      notify({ tone: 'error', title: 'Save failed', message: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleCollectionChanged = useCallback(() => {
    refresh({ silent: true });
  }, [refresh]);

  /* ── Notifications ── */

  const noticeStack = notices.length > 0 && (
    <div className="space-y-2">
      {notices.map((notice) => (
        <AdminAlert
          key={notice.id}
          tone={notice.tone}
          title={notice.title}
          onDismiss={() => dismiss(notice.id)}
        >
          {notice.message}
        </AdminAlert>
      ))}
    </div>
  );

  /* ── Editor screen (no sidebar, matching the previous flow) ── */

  if (formTarget) {
    const isProject = formTarget.type === 'project';
    const isCreate = formTarget.mode === 'create';

    return (
      <div className="min-h-screen bg-gray-50 px-4 py-6 text-gray-900 dark:bg-gray-950 dark:text-gray-100 md:px-8">
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={closeEditor}
              className="flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
            >
              <ArrowLeft size={16} /> Back to {isProject ? 'projects' : 'blog posts'}
            </button>
            <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">
              {isProject ? <FolderKanban size={14} /> : <FileText size={14} />}
              {isCreate ? 'New' : 'Editing'} {isProject ? 'project' : 'blog post'}
            </p>
          </div>

          {noticeStack}

          {isProject ? (
            <ProjectForm
              initialData={formTarget.mode === 'edit' ? formTarget.item : undefined}
              onSubmit={handleProjectSubmit}
              onCancel={closeEditor}
              loading={saving}
              mode={formTarget.mode}
              knownCategories={knownCategories}
            />
          ) : (
            <BlogForm
              initialData={formTarget.mode === 'edit' ? formTarget.item : undefined}
              onSubmit={handleBlogSubmit}
              onCancel={closeEditor}
              loading={saving}
              mode={formTarget.mode}
            />
          )}
        </div>
      </div>
    );
  }

  /* ── Tab content ── */

  const renderTab = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <OverviewSection
            collections={collections}
            status={status}
            lastLoadedAt={lastLoadedAt}
            onRefresh={() => refresh()}
            onNavigate={navigate}
            onCreateProject={() => openProjectEditor()}
            onCreateBlog={() => openBlogEditor()}
          />
        );
      case 'projects':
        return (
          <ProjectsSection
            projects={collections.projects}
            loading={status === 'loading'}
            notify={notify}
            onImported={handleCollectionChanged}
            onCreate={() => openProjectEditor()}
            onEdit={openProjectEditor}
            onDelete={(project) => handleDelete(PROJECT_ADAPTER, project)}
            onToggleFeatured={(project) => handleToggleFeatured(PROJECT_ADAPTER, project)}
          />
        );
      case 'blogs':
        return (
          <BlogsSection
            blogs={collections.blogs}
            loading={status === 'loading'}
            notify={notify}
            onImported={handleCollectionChanged}
            onCreate={() => openBlogEditor()}
            onEdit={openBlogEditor}
            onDelete={(blog) => handleDelete(BLOG_ADAPTER, blog)}
            onToggleFeatured={(blog) => handleToggleFeatured(BLOG_ADAPTER, blog)}
          />
        );
      case 'skills':
        return <SkillsManager onDataChanged={handleCollectionChanged} />;
      case 'journey':
        return <JourneyManager onDataChanged={handleCollectionChanged} />;
      case 'export':
        return (
          <ExportSection
            collections={collections}
            status={status}
            lastLoadedAt={lastLoadedAt}
            onRefresh={() => refresh()}
            onImported={handleCollectionChanged}
            onNotify={notify}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <div className="mx-auto flex min-h-screen max-w-[1800px] flex-col lg:flex-row">
        <AdminSidebar
          activeTab={activeTab}
          counts={counts}
          loading={status === 'loading'}
          onTabChange={navigate}
          onLogout={onLogout}
        />

        <main className="flex-1 px-4 py-5 md:px-6 lg:px-8">
          <div className="mx-auto max-w-[1400px] space-y-4">
            {noticeStack}

            {error && (
              <AdminAlert tone="error" title="Could not load content">
                <span className="flex flex-wrap items-center gap-3">
                  {error}
                  <AdminButton size="sm" icon={RefreshCw} onClick={() => refresh()}>
                    Retry
                  </AdminButton>
                </span>
              </AdminAlert>
            )}

            {renderTab()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
