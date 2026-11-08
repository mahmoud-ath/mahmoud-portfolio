/**
 * Data import API.
 *
 * Wraps `POST /api/import/json`, which merges an uploaded JSON file into one of
 * the four content collections by id. Used by the admin "Export & Data" tab so
 * imports are no longer tied to whichever tab happened to be open.
 */

import { API_BASE_URL, requestJson } from './client';

export const IMPORT_TARGETS = ['projects', 'blogs', 'skills', 'journey'] as const;

export type ImportTarget = (typeof IMPORT_TARGETS)[number];

export const IMPORT_TARGET_LABELS: Record<ImportTarget, string> = {
  projects: 'Projects',
  blogs: 'Blog posts',
  skills: 'Skills',
  journey: 'Journey',
};

export interface ImportResult {
  success: boolean;
  target: ImportTarget;
  importedCount: number;
  totalCount?: number;
}

export function isImportTarget(value: unknown): value is ImportTarget {
  return typeof value === 'string' && (IMPORT_TARGETS as readonly string[]).includes(value);
}

/**
 * Upload a JSON file and merge it into `target`.
 */
export async function importJsonFile(file: File, target: ImportTarget): Promise<ImportResult> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('target', target);

  return requestJson<ImportResult>(
    `${API_BASE_URL}/import/json`,
    { method: 'POST', body: formData },
    'Failed to import JSON'
  );
}
