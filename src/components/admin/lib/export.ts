/**
 * Export helpers.
 *
 * Everything runs client-side against the already-loaded collection snapshot:
 * no new endpoint, no dependency, and it keeps working on the static Vercel
 * deployment where `/api/*` is unavailable.
 */

import { EXPORT_DATASETS, getExportDataset, type ExportDatasetId } from './exportDatasets';
import type { AdminCollections } from './types';

export type ExportFormat = 'pretty' | 'minified';
export type ExportStructure = 'bundle' | 'separate';

/**
 * Per-collection selection: either every record, or an explicit list of ids.
 * `all` stays true by default so newly added records are exported without
 * having to re-select anything.
 */
export interface DatasetSelection {
  all: boolean;
  ids: string[];
}

export type ExportSelection = Record<ExportDatasetId, DatasetSelection>;

/** Everything selected — the default. */
export function createDefaultSelection(): ExportSelection {
  return EXPORT_DATASETS.reduce(
    (selection, dataset) => ({ ...selection, [dataset.id]: { all: true, ids: [] } }),
    {} as ExportSelection
  );
}

/** Nothing selected. */
export function createEmptySelection(): ExportSelection {
  return EXPORT_DATASETS.reduce(
    (selection, dataset) => ({ ...selection, [dataset.id]: { all: false, ids: [] } }),
    {} as ExportSelection
  );
}

/** Every record pre-ticked, so the picker starts from "everything" and you uncheck. */
export function createFullItemSelection(collections: AdminCollections): ExportSelection {
  return EXPORT_DATASETS.reduce(
    (selection, dataset) => ({
      ...selection,
      [dataset.id]: { all: false, ids: dataset.items(collections).map((item) => item.id) },
    }),
    {} as ExportSelection
  );
}

export const EXPORT_FORMATS: { id: ExportFormat; label: string; description: string }[] = [
  { id: 'pretty', label: 'Readable', description: '2-space indented JSON — easy to diff and review.' },
  { id: 'minified', label: 'Compact', description: 'No whitespace — smallest possible file.' },
];

export const EXPORT_STRUCTURES: { id: ExportStructure; label: string; description: string }[] = [
  { id: 'bundle', label: 'Single bundle', description: 'One JSON file containing every selected collection.' },
  { id: 'separate', label: 'One file per collection', description: 'A separate JSON file per selected collection.' },
];

export interface ExportOptions {
  format: ExportFormat;
  structure: ExportStructure;
  /** Wrap the payload with app name, schema version and timestamp. */
  includeMeta: boolean;
}

export const DEFAULT_EXPORT_OPTIONS: ExportOptions = {
  format: 'pretty',
  structure: 'bundle',
  includeMeta: true,
};

export const EXPORT_SCHEMA_VERSION = 1;
export const EXPORT_APP_NAME = 'mahmoud-portfolio';

export interface ExportFile {
  fileName: string;
  content: string;
  bytes: number;
}

/** `2026-11-08` — stable, sorts naturally, safe on every filesystem. */
export function exportDateStamp(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function serialize(value: unknown, format: ExportFormat): string {
  return JSON.stringify(value, null, format === 'pretty' ? 2 : 0);
}

function toFile(fileName: string, value: unknown, format: ExportFormat): ExportFile {
  const content = serialize(value, format);
  return {
    fileName,
    content,
    // Byte length, not string length: accented characters would be undercounted.
    bytes: new TextEncoder().encode(content).length,
  };
}

/**
 * Build the file(s) that represent `selection`.
 * Returns an empty array when nothing is selected.
 */
export function buildExportFiles(
  collections: AdminCollections,
  selection: ExportSelection,
  options: ExportOptions
): ExportFile[] {
  const entries = EXPORT_DATASETS.flatMap((dataset) => {
    const current = selection[dataset.id];
    if (!current) return [];
    if (current.all) return [{ dataset, ids: null as string[] | null }];
    return current.ids.length > 0 ? [{ dataset, ids: current.ids }] : [];
  });

  if (entries.length === 0) return [];

  const stamp = exportDateStamp();

  if (options.structure === 'separate') {
    return entries.map(({ dataset, ids }) =>
      toFile(`${dataset.fileName}-${stamp}.json`, dataset.select(collections, ids), options.format)
    );
  }

  const data = Object.fromEntries(
    entries.map(({ dataset, ids }) => [dataset.id, dataset.select(collections, ids)])
  );

  const payload = options.includeMeta
    ? {
        app: EXPORT_APP_NAME,
        schemaVersion: EXPORT_SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        datasets: entries.map(({ dataset }) => dataset.id),
        data,
      }
    : data;

  return [toFile(`portfolio-export-${stamp}.json`, payload, options.format)];
}

/** Records actually exported for one collection. */
export function countDatasetSelection(
  collections: AdminCollections,
  id: ExportDatasetId,
  selection: DatasetSelection | undefined
): number {
  const dataset = getExportDataset(id);
  if (!dataset || !selection) return 0;
  if (selection.all) return dataset.count(collections);

  // Ignore ids that no longer exist (deleted records, old selections).
  const existing = new Set(dataset.items(collections).map((item) => item.id));
  return selection.ids.filter((itemId) => existing.has(itemId)).length;
}

/** Total size of the files an export would produce, in bytes. */
export function estimateExportBytes(
  collections: AdminCollections,
  selection: ExportSelection,
  options: ExportOptions
): number {
  return buildExportFiles(collections, selection, options).reduce((total, file) => total + file.bytes, 0);
}

/** Number of records an export would contain. */
export function countSelection(
  collections: AdminCollections,
  selection: ExportSelection
): number {
  return EXPORT_DATASETS.reduce(
    (total, dataset) => total + countDatasetSelection(collections, dataset.id, selection[dataset.id]),
    0
  );
}

/** Collections that currently contribute at least one record. */
export function describeSelection(
  collections: AdminCollections,
  selection: ExportSelection
): { label: string; count: number }[] {
  return EXPORT_DATASETS.map((dataset) => ({
    label: dataset.label,
    count: countDatasetSelection(collections, dataset.id, selection[dataset.id]),
  })).filter((entry) => entry.count > 0);
}

/** True when every collection is exported in full. */
export function isEntireSelection(selection: ExportSelection): boolean {
  return EXPORT_DATASETS.every((dataset) => selection[dataset.id]?.all);
}

/** Trigger a browser download for a single generated file. */
export function downloadFile(file: ExportFile): void {
  const blob = new Blob([file.content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');

  anchor.href = url;
  anchor.download = file.fileName;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  // Give the browser a tick to start the download before releasing the URL.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Download one or more files. Browsers throttle simultaneous downloads, so
 * each file after the first is spaced out slightly.
 */
export function downloadFiles(files: ExportFile[]): void {
  files.forEach((file, index) => {
    if (index === 0) {
      downloadFile(file);
      return;
    }
    setTimeout(() => downloadFile(file), index * 250);
  });
}

/** Copy the generated payload to the clipboard (single-file exports only). */
export async function copyExportToClipboard(file: ExportFile): Promise<void> {
  await navigator.clipboard.writeText(file.content);
}
