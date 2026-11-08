/**
 * Export dataset registry.
 *
 * A dataset is the single source of truth for one exportable collection:
 * its label, the file it produces, how many records it holds and how to read
 * it out of the `AdminCollections` snapshot. Adding a new content collection
 * later means adding one entry here — the export UI, the sidebar badges and the
 * overview counters all pick it up automatically.
 */

import type { AdminCollections } from './types';

export type ExportDatasetId = 'projects' | 'blogs' | 'skills' | 'journey';

/** One selectable record inside a collection. */
export interface ExportItem {
  id: string;
  label: string;
  hint?: string;
}

export interface ExportDataset {
  id: ExportDatasetId;
  label: string;
  description: string;
  /** File name (without extension) used when exporting the dataset on its own. */
  fileName: string;
  /** How many records the dataset currently holds. */
  count: (collections: AdminCollections) => number;
  /** The individual records, for per-item selection. */
  items: (collections: AdminCollections) => ExportItem[];
  /** The JSON value written to disk — all records, or only `ids` when given. */
  select: (collections: AdminCollections, ids?: string[] | null) => unknown;
}

export const EXPORT_DATASETS: ExportDataset[] = [
  {
    id: 'projects',
    label: 'Projects',
    description: 'Titles, categories, metrics, media, links and gallery order.',
    fileName: 'projects',
    count: (c) => c.projects.length,
    items: (c) =>
      c.projects.map((project) => ({
        id: project.id,
        label: project.title || 'Untitled project',
        hint: project.category,
      })),
    select: (c, ids) => (ids ? c.projects.filter((project) => ids.includes(project.id)) : c.projects),
  },
  {
    id: 'blogs',
    label: 'Blog posts',
    description: 'Posts with cover images, tags, reading time and content.',
    fileName: 'blogs',
    count: (c) => c.blogs.length,
    items: (c) =>
      c.blogs.map((blog) => ({
        id: blog.id,
        label: blog.title || 'Untitled post',
        hint: blog.date,
      })),
    select: (c, ids) => (ids ? c.blogs.filter((blog) => ids.includes(blog.id)) : c.blogs),
  },
  {
    id: 'skills',
    label: 'Skills',
    description: 'Every skill with its category, proficiency and icon.',
    fileName: 'skills',
    count: (c) => c.skills.length,
    items: (c) =>
      c.skills.map((skill) => ({
        id: skill.id,
        label: skill.name || 'Unnamed skill',
        hint: skill.category,
      })),
    select: (c, ids) => (ids ? c.skills.filter((skill) => ids.includes(skill.id)) : c.skills),
  },
  {
    id: 'journey',
    label: 'Journey',
    description: 'Work experience, education and certifications.',
    fileName: 'journey',
    count: (c) =>
      c.journey.experience.length + c.journey.education.length + c.journey.certifications.length,
    items: (c) => [
      ...c.journey.experience.map((item) => ({
        id: item.id,
        label: item.role || 'Untitled role',
        hint: `Experience · ${item.company}`,
      })),
      ...c.journey.education.map((item) => ({
        id: item.id,
        label: item.degree || 'Untitled degree',
        hint: `Education · ${item.institution}`,
      })),
      ...c.journey.certifications.map((item) => ({
        id: item.id,
        label: item.name || 'Untitled certification',
        hint: `Certification · ${item.issuer}`,
      })),
    ],
    select: (c, ids) =>
      ids
        ? {
            experience: c.journey.experience.filter((item) => ids.includes(item.id)),
            education: c.journey.education.filter((item) => ids.includes(item.id)),
            certifications: c.journey.certifications.filter((item) => ids.includes(item.id)),
          }
        : c.journey,
  },
];

export const EXPORT_DATASET_IDS: ExportDatasetId[] = EXPORT_DATASETS.map((dataset) => dataset.id);

export function getExportDataset(id: ExportDatasetId): ExportDataset | undefined {
  return EXPORT_DATASETS.find((dataset) => dataset.id === id);
}

/** Individual records of a dataset, for the per-item export picker. */
export function getDatasetItems(
  collections: AdminCollections,
  id: ExportDatasetId
): ExportItem[] {
  return getExportDataset(id)?.items(collections) ?? [];
}

export function isExportDatasetId(value: unknown): value is ExportDatasetId {
  return typeof value === 'string' && EXPORT_DATASET_IDS.includes(value as ExportDatasetId);
}

/** Record counts for every dataset (used by the sidebar badges + overview). */
export function getDatasetCounts(collections: AdminCollections): Record<ExportDatasetId, number> {
  return EXPORT_DATASETS.reduce(
    (counts, dataset) => ({ ...counts, [dataset.id]: dataset.count(collections) }),
    {} as Record<ExportDatasetId, number>
  );
}

/** Total number of records across all datasets. */
export function getTotalRecordCount(collections: AdminCollections): number {
  return EXPORT_DATASETS.reduce((total, dataset) => total + dataset.count(collections), 0);
}
