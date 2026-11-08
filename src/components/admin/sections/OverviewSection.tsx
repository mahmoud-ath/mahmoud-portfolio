/**
 * Overview tab — the dashboard's landing page.
 *
 * Pure presentation over the `computeOverviewStats()` derivation plus the
 * registry-driven record counts, so every number matches the export tab.
 */

import React, { useMemo } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  FolderKanban,
  Plus,
  RefreshCw,
  Route,
  TriangleAlert,
  Wrench,
} from 'lucide-react';
import type { AdminTabId } from '../config/adminTabs';
import {
  AdminButton,
  AdminPanel,
  AdminSectionHeader,
  AdminStatCard,
  AdminEmptyState,
} from '../components/ui';
import { pluralize, toTimestamp } from '../lib/format';
import { getDatasetCounts } from '../lib/exportDatasets';
import { computeOverviewStats, type CountBucket, type LatestEntry } from '../lib/stats';
import type { AdminCollections, AdminLoadStatus } from '../lib/types';
import { cn } from '../../../lib/utils/cn';

export interface OverviewSectionProps {
  collections: AdminCollections;
  status: AdminLoadStatus;
  lastLoadedAt: number | null;
  onRefresh: () => void;
  onNavigate: (tab: AdminTabId) => void;
  onCreateProject: () => void;
  onCreateBlog: () => void;
}

const CATEGORY_NAV: Record<LatestEntry['kind'], AdminTabId> = {
  project: 'projects',
  blog: 'blogs',
  journey: 'journey',
};

const ENTRY_ICONS = {
  project: FolderKanban,
  blog: FileText,
  journey: Route,
} as const;

/** Horizontal bar list used for "projects by category" and proficiency split. */
const DistributionList: React.FC<{ buckets: CountBucket[]; emptyLabel: string }> = ({
  buckets,
  emptyLabel,
}) => {
  const max = Math.max(...buckets.map((bucket) => bucket.count), 1);

  if (buckets.length === 0) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">{emptyLabel}</p>;
  }

  return (
    <ul className="space-y-3">
      {buckets.map((bucket) => (
        <li key={bucket.label}>
          <div className="mb-1 flex items-center justify-between gap-3 text-sm">
            <span className="truncate text-gray-700 dark:text-gray-200">{bucket.label}</span>
            <span className="flex-shrink-0 text-xs text-gray-500 dark:text-gray-400">
              {bucket.count}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
            <div
              className="h-full rounded-full bg-gray-900 transition-[width] duration-500 dark:bg-white"
              style={{ width: `${Math.max((bucket.count / max) * 100, 6)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
};

const OverviewSection: React.FC<OverviewSectionProps> = ({
  collections,
  status,
  lastLoadedAt,
  onRefresh,
  onNavigate,
  onCreateProject,
  onCreateBlog,
}) => {
  const stats = useMemo(() => computeOverviewStats(collections), [collections]);
  const counts = useMemo(() => getDatasetCounts(collections), [collections]);

  const warnings = stats.health.filter((check) => check.severity === 'warning');
  const passing = stats.health.filter((check) => check.severity === 'ok');

  const latestEntries = useMemo(
    () => [...stats.latest].sort((a, b) => toTimestamp(b.date) - toTimestamp(a.date)),
    [stats.latest]
  );

  const isLoading = status === 'loading';

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        eyebrow="Workspace overview"
        title="Portfolio overview"
        description="A live snapshot of every content collection, with quick shortcuts to the areas that need attention."
        actions={
          <>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {lastLoadedAt ? `Updated ${new Date(lastLoadedAt).toLocaleTimeString()}` : 'Not loaded yet'}
            </span>
            <AdminButton icon={RefreshCw} onClick={onRefresh} loading={isLoading}>
              Refresh
            </AdminButton>
            <AdminButton variant="primary" icon={Download} onClick={() => onNavigate('export')}>
              Export data
            </AdminButton>
          </>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Projects"
          value={counts.projects}
          hint={`${stats.projects.featured} featured · ${pluralize(stats.projects.byCategory.length, 'category', 'categories')}`}
          icon={FolderKanban}
          tone="accent"
          onClick={() => onNavigate('projects')}
        />
        <AdminStatCard
          label="Blog posts"
          value={counts.blogs}
          hint={`${stats.blogs.featured} featured · ${pluralize(stats.blogs.tags, 'tag')}`}
          icon={FileText}
          tone="success"
          onClick={() => onNavigate('blogs')}
        />
        <AdminStatCard
          label="Skills"
          value={counts.skills}
          hint={`${pluralize(stats.skills.categories, 'category', 'categories')} tracked`}
          icon={Wrench}
          onClick={() => onNavigate('skills')}
        />
        <AdminStatCard
          label="Journey entries"
          value={counts.journey}
          hint={`${stats.journey.experience} jobs · ${stats.journey.education} studies · ${stats.journey.certifications} certs`}
          icon={Route}
          tone="warning"
          onClick={() => onNavigate('journey')}
        />
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <AdminPanel className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Projects by category</h3>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              avg impact {stats.projects.averageImpact || 0}
            </span>
          </div>
          <DistributionList
            buckets={stats.projects.byCategory}
            emptyLabel="No projects yet — create one to see the split."
          />
        </AdminPanel>

        <AdminPanel className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Skills by proficiency</h3>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {pluralize(stats.skills.total, 'skill')}
            </span>
          </div>
          <DistributionList
            buckets={stats.skills.byProficiency}
            emptyLabel="No skills yet — add them in the Skills tab."
          />
        </AdminPanel>

        <AdminPanel className="flex flex-col p-5">
          <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Quick actions</h3>
          <div className="grid grid-cols-1 gap-2">
            <AdminButton variant="primary" icon={Plus} onClick={onCreateProject}>
              New project
            </AdminButton>
            <AdminButton icon={Plus} onClick={onCreateBlog}>
              New blog post
            </AdminButton>
            <AdminButton icon={Wrench} onClick={() => onNavigate('skills')}>
              Manage skills
            </AdminButton>
            <AdminButton icon={Route} onClick={() => onNavigate('journey')}>
              Manage journey
            </AdminButton>
          </div>
          <p className="mt-auto pt-4 text-xs text-gray-500 dark:text-gray-400">
            {pluralize(stats.totals.records, 'record')} across {pluralize(stats.totals.categories, 'category', 'categories')}.
          </p>
        </AdminPanel>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <AdminPanel className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Needs attention</h3>
            <span
              className={cn(
                'rounded-full px-2.5 py-0.5 text-xs font-medium',
                warnings.length === 0
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200'
                  : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200'
              )}
            >
              {warnings.length === 0 ? 'All good' : `${warnings.length} open`}
            </span>
          </div>

          <ul className="space-y-2">
            {[...warnings, ...passing].map((check) => (
              <li
                key={check.id}
                className={cn(
                  'flex items-start gap-3 rounded-xl border p-3 text-sm',
                  check.severity === 'ok'
                    ? 'border-gray-200 dark:border-gray-800'
                    : 'border-amber-200 bg-amber-50/60 dark:border-amber-900 dark:bg-amber-900/10'
                )}
              >
                {check.severity === 'ok' ? (
                  <CheckCircle2 size={16} className="mt-0.5 flex-shrink-0 text-green-600 dark:text-green-400" />
                ) : (
                  <TriangleAlert size={16} className="mt-0.5 flex-shrink-0 text-amber-600 dark:text-amber-400" />
                )}
                <div className="min-w-0">
                  <p className="font-medium text-gray-900 dark:text-white">
                    {check.label}
                    {check.severity === 'warning' && (
                      <span className="ml-2 text-xs font-normal text-amber-700 dark:text-amber-300">
                        {check.count}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{check.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </AdminPanel>

        <AdminPanel className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Latest content</h3>
          </div>

          {latestEntries.length === 0 ? (
            <AdminEmptyState title="Nothing published yet" description="Create a project or a post to see it here." />
          ) : (
            <ul className="divide-y divide-gray-200 dark:divide-gray-800">
              {latestEntries.map((entry) => {
                const Icon = ENTRY_ICONS[entry.kind];
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate(CATEGORY_NAV[entry.kind])}
                      className="flex w-full items-center gap-3 py-3 text-left transition hover:opacity-80"
                    >
                      <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                        <Icon size={16} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-gray-900 dark:text-white">
                          {entry.title}
                        </span>
                        <span className="block truncate text-xs text-gray-500 dark:text-gray-400">
                          {entry.subtitle}
                          {entry.date ? ` · ${entry.date}` : ''}
                        </span>
                      </span>
                      <ArrowRight size={14} className="flex-shrink-0 text-gray-400" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </AdminPanel>
      </div>
    </div>
  );
};

export default OverviewSection;
