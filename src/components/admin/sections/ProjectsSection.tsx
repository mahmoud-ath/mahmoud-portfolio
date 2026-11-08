/**
 * Projects tab.
 *
 * Owns the table's view state (search / category / sort); the actual data and
 * mutations live in the dashboard shell so the overview and export tabs stay in
 * sync with what happens here.
 */

import React, { useMemo, useState } from 'react';
import { FolderKanban, ImageOff, PencilLine, Plus, Star, Trash2 } from 'lucide-react';
import { getCategoryMeta } from '../../../lib/data/projects/projectConfig';
import type { Project } from '../../../lib/types/Project_Section';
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

type ProjectSort = 'date' | 'title' | 'impact-high' | 'impact-low';

const SORT_OPTIONS: { value: ProjectSort; label: string }[] = [
  { value: 'date', label: 'Newest first' },
  { value: 'title', label: 'Title A–Z' },
  { value: 'impact-high', label: 'Impact: high to low' },
  { value: 'impact-low', label: 'Impact: low to high' },
];

const SORTERS: Record<ProjectSort, (a: Project, b: Project) => number> = {
  date: (a, b) => toTimestamp(b.createdAt) - toTimestamp(a.createdAt),
  title: (a, b) => a.title.localeCompare(b.title),
  'impact-high': (a, b) => b.impactScore - a.impactScore,
  'impact-low': (a, b) => a.impactScore - b.impactScore,
};

export interface ProjectsSectionProps {
  projects: Project[];
  loading: boolean;
  notify: AdminNotify;
  /** Reload the shared snapshot after a JSON import. */
  onImported: () => void;
  onCreate: () => void;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
  onToggleFeatured: (project: Project) => void;
}

const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  projects,
  loading,
  notify,
  onImported,
  onCreate,
  onEdit,
  onDelete,
  onToggleFeatured,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState<ProjectSort>('date');

  const categories = useMemo(
    () =>
      Array.from(new Set(projects.map((project) => project.category).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [projects]
  );

  const visibleProjects = useMemo(() => {
    const query = search.trim().toLowerCase();

    return projects
      .filter((project) => {
        const matchesCategory = category === 'all' || project.category === category;
        const matchesSearch =
          query === '' ||
          project.title.toLowerCase().includes(query) ||
          project.description.toLowerCase().includes(query) ||
          project.tags?.some((tag) => tag.toLowerCase().includes(query));

        return matchesCategory && matchesSearch;
      })
      .sort(SORTERS[sort]);
  }, [projects, category, search, sort]);

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        title="Project library"
        description="Manage projects, gallery order, links and metadata."
        actions={
          <>
            <span className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300">
              {visibleProjects.length} of {pluralize(projects.length, 'project')}
            </span>
            <AdminImportButton target="projects" notify={notify} onImported={onImported} />
            <AdminButton variant="primary" icon={Plus} onClick={onCreate}>
              Create project
            </AdminButton>
          </>
        }
      />

      <AdminPanel className="p-4">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-4">
          <AdminSearchField
            value={search}
            onChange={setSearch}
            placeholder="Search title, description or tag…"
            className="lg:col-span-2"
          />
          <AdminSelect
            value={category}
            onChange={setCategory}
            ariaLabel="Filter by category"
            options={[
              { value: 'all', label: 'All categories' },
              ...categories.map((value) => ({ value, label: getCategoryMeta(value).label })),
            ]}
          />
          <AdminSelect
            value={sort}
            onChange={(value) => setSort(value as ProjectSort)}
            ariaLabel="Sort projects"
            options={SORT_OPTIONS}
          />
        </div>
      </AdminPanel>

      {loading ? (
        <AdminPanel className="flex items-center justify-center py-20">
          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-gray-900 dark:border-white" />
        </AdminPanel>
      ) : visibleProjects.length === 0 ? (
        <AdminEmptyState
          icon={FolderKanban}
          title={projects.length === 0 ? 'No projects yet' : 'No projects match your filters'}
          description={
            projects.length === 0
              ? 'Create your first project to populate the public portfolio.'
              : 'Try a different search term, category or sort order.'
          }
          action={
            projects.length === 0 ? (
              <AdminButton variant="primary" icon={Plus} onClick={onCreate}>
                Create project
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
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Featured</th>
                  <th className="px-4 py-3">Impact</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {visibleProjects.map((project) => {
                  const meta = getCategoryMeta(project.category);

                  return (
                    <tr key={project.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/60">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          {project.image ? (
                            <img
                              src={project.image}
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
                            <p className="font-medium text-gray-900 dark:text-white">{project.title}</p>
                            <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                              /projects/{project.slug || '—'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                        {meta.label}
                      </td>
                      <td className="px-4 py-4 text-sm capitalize text-gray-600 dark:text-gray-300">
                        {project.projectType}
                      </td>
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() => onToggleFeatured(project)}
                          aria-pressed={project.featured}
                          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium transition ${
                            project.featured
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                          }`}
                        >
                          <Star size={12} className={project.featured ? 'fill-current' : ''} />
                          {project.featured ? 'Featured' : 'Not featured'}
                        </button>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                        {project.impactScore}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                        {formatDate(project.createdAt)}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <AdminIconButton
                            icon={PencilLine}
                            label="Edit project"
                            onClick={() => onEdit(project)}
                          />
                          <AdminIconButton
                            icon={Star}
                            label={project.featured ? 'Remove from featured' : 'Mark as featured'}
                            tone="accent"
                            active={project.featured}
                            onClick={() => onToggleFeatured(project)}
                          />
                          <AdminIconButton
                            icon={Trash2}
                            label="Delete project"
                            tone="danger"
                            onClick={() => onDelete(project)}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </AdminPanel>
      )}
    </div>
  );
};

export default ProjectsSection;
