/**
 * Export & data tab.
 *
 * The single place to leave the CMS with your content:
 *  - pick any combination of collections,
 *  - choose readable or compact JSON,
 *  - download one bundle or one file per collection,
 *  - restore a previous export by importing it back into a collection.
 *
 * Everything is generated in the browser from the current snapshot, so this
 * keeps working on the static deployment (no `/api` round-trip for exports).
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  ClipboardCopy,
  Download,
  FileJson,
  FolderArchive,
  RefreshCw,
  Upload,
} from 'lucide-react';
import {
  AdminAlert,
  AdminButton,
  AdminPanel,
  AdminSectionHeader,
  AdminSelect,
} from '../components/ui';
import ExportDatasetCard from '../components/ExportDatasetCard';
import {
  IMPORT_TARGETS,
  IMPORT_TARGET_LABELS,
  type ImportTarget,
} from '../../../lib/api/importAPI';
import { useJsonImport } from '../hooks/useJsonImport';
import { cn } from '../../../lib/utils/cn';
import {
  DEFAULT_EXPORT_OPTIONS,
  EXPORT_FORMATS,
  EXPORT_STRUCTURES,
  buildExportFiles,
  copyExportToClipboard,
  countSelection,
  createDefaultSelection,
  createEmptySelection,
  describeSelection,
  downloadFiles,
  isEntireSelection,
  type ExportFormat,
  type ExportSelection,
  type ExportStructure,
} from '../lib/export';
import {
  EXPORT_DATASETS,
  getDatasetItems,
  type ExportDatasetId,
  type ExportItem,
} from '../lib/exportDatasets';
import { formatBytes, pluralize } from '../lib/format';
import type { AdminNotify } from '../lib/notifications';
import type { AdminCollections, AdminLoadStatus } from '../lib/types';

export interface ExportSectionProps {
  collections: AdminCollections;
  status: AdminLoadStatus;
  lastLoadedAt: number | null;
  onRefresh: () => void;
  /** Called after a successful import so the shell can reload everything. */
  onImported: () => void;
  onNotify: AdminNotify;
}

interface OptionCardProps {
  checked: boolean;
  label: string;
  description: string;
  onSelect: () => void;
}

/** Radio-style card used for the format and structure choices. */
const OptionCard: React.FC<OptionCardProps> = ({ checked, label, description, onSelect }) => (
  <button
    type="button"
    role="radio"
    aria-checked={checked}
    onClick={onSelect}
    className={cn(
      'flex w-full items-start gap-3 rounded-xl border p-3 text-left transition',
      checked
        ? 'border-gray-900 bg-gray-50 dark:border-white dark:bg-gray-800/70'
        : 'border-gray-200 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/40'
    )}
  >
    <span
      className={cn(
        'mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full border',
        checked
          ? 'border-gray-900 bg-gray-900 dark:border-white dark:bg-white'
          : 'border-gray-300 dark:border-gray-600'
      )}
    >
      {checked && <Check size={10} className="text-white dark:text-gray-900" />}
    </span>
    <span className="min-w-0">
      <span className="block text-sm font-medium text-gray-900 dark:text-white">{label}</span>
      <span className="block text-xs text-gray-500 dark:text-gray-400">{description}</span>
    </span>
  </button>
);

const ExportSection: React.FC<ExportSectionProps> = ({
  collections,
  status,
  lastLoadedAt,
  onRefresh,
  onImported,
  onNotify,
}) => {
  const [selection, setSelection] = useState<ExportSelection>(createDefaultSelection);
  const [format, setFormat] = useState<ExportFormat>(DEFAULT_EXPORT_OPTIONS.format);
  const [structure, setStructure] = useState<ExportStructure>(DEFAULT_EXPORT_OPTIONS.structure);
  const [includeMeta, setIncludeMeta] = useState(DEFAULT_EXPORT_OPTIONS.includeMeta);
  const [importTarget, setImportTarget] = useState<ImportTarget>('projects');

  const {
    importing,
    open: openImportPicker,
    inputProps: importInputProps,
  } = useJsonImport({ target: importTarget, notify: onNotify, onImported });

  /** Records of every collection, so the pickers can list them individually. */
  const datasetItems = useMemo(
    () =>
      EXPORT_DATASETS.reduce(
        (items, dataset) => ({ ...items, [dataset.id]: getDatasetItems(collections, dataset.id) }),
        {} as Record<ExportDatasetId, ExportItem[]>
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
  const isLoading = status === 'loading';
  const canExport = files.length > 0 && !isLoading;

  /** True when every record of every collection is included. */
  const isEverything = isEntireSelection(selection);

  const selectedGroups = describeSelection(collections, selection);
  const selectionLabel =
    selectedGroups.length === 0
      ? 'Nothing selected'
      : selectedGroups.map((group) => `${group.label} (${group.count})`).join(', ');

  const updateDataset = (id: ExportDatasetId, next: ExportSelection[ExportDatasetId]) => {
    setSelection((current) => ({ ...current, [id]: next }));
  };

  const handleExport = () => {
    if (!canExport) return;
    downloadFiles(files);
    onNotify({
      tone: 'success',
      title: 'Export started',
      message: `${pluralize(files.length, 'file')} · ${formatBytes(totalBytes)} · ${pluralize(recordCount, 'record')}`,
    });
  };

  const handleCopy = async () => {
    if (files.length !== 1) return;
    try {
      await copyExportToClipboard(files[0]);
      onNotify({ tone: 'success', message: 'JSON copied to the clipboard.' });
    } catch {
      onNotify({ tone: 'error', message: 'Your browser blocked clipboard access.' });
    }
  };

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        eyebrow="Data & backups"
        title="Export & data"
        description="Export everything, or drill into a collection and tick only the records you need — no external service involved."
        actions={
          <>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {lastLoadedAt ? `Snapshot ${new Date(lastLoadedAt).toLocaleTimeString()}` : 'Not loaded yet'}
            </span>
            <AdminButton icon={RefreshCw} onClick={onRefresh} loading={isLoading}>
              Refresh
            </AdminButton>
            <AdminButton variant="primary" icon={Download} onClick={handleExport} disabled={!canExport}>
              {isEverything ? 'Export everything' : `Export ${pluralize(recordCount, 'record')}`}
            </AdminButton>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* Collection selection */}
        <AdminPanel className="p-5 xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">What to export</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {selectionLabel} · {pluralize(recordCount, 'record')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <AdminButton size="sm" onClick={() => setSelection(createDefaultSelection())}>
                Select everything
              </AdminButton>
              <AdminButton
                size="sm"
                onClick={() => setSelection(createEmptySelection())}
                disabled={recordCount === 0}
              >
                Clear
              </AdminButton>
            </div>
          </div>

          <p className="mb-3 text-xs text-gray-500 dark:text-gray-400">
            Every collection is set to{' '}
            <span className="font-medium text-gray-700 dark:text-gray-200">All</span> by default.
            Switch one to{' '}
            <span className="font-medium text-gray-700 dark:text-gray-200">Specific</span> to tick
            individual records — e.g. just two projects.
          </p>

          <div className="grid grid-cols-1 gap-3">
            {EXPORT_DATASETS.map((dataset) => (
              <ExportDatasetCard
                key={dataset.id}
                dataset={dataset}
                items={datasetItems[dataset.id]}
                selection={selection[dataset.id]}
                onChange={(next) => updateDataset(dataset.id, next)}
                disabled={isLoading}
              />
            ))}
          </div>

          <AdminAlert tone="info" className="mt-4">
            Exports contain the content records (JSON). Uploaded images, videos and PDFs live in
            <code className="mx-1 rounded bg-black/5 px-1 dark:bg-white/10">public/</code>
            and are not bundled — back them up from the repository.
          </AdminAlert>
        </AdminPanel>

        {/* Export options */}
        <AdminPanel className="p-5">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Format</h3>
          <div className="mt-2 space-y-2" role="radiogroup" aria-label="Export format">
            {EXPORT_FORMATS.map((option) => (
              <OptionCard
                key={option.id}
                checked={format === option.id}
                label={option.label}
                description={option.description}
                onSelect={() => setFormat(option.id)}
              />
            ))}
          </div>

          <h3 className="mt-5 text-sm font-semibold text-gray-900 dark:text-white">Structure</h3>
          <div className="mt-2 space-y-2" role="radiogroup" aria-label="Export structure">
            {EXPORT_STRUCTURES.map((option) => (
              <OptionCard
                key={option.id}
                checked={structure === option.id}
                label={option.label}
                description={option.description}
                onSelect={() => setStructure(option.id)}
              />
            ))}
          </div>

          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-3 dark:border-gray-800">
            <input
              type="checkbox"
              checked={includeMeta}
              onChange={(event) => setIncludeMeta(event.target.checked)}
              className="mt-1 h-4 w-4 flex-shrink-0 accent-gray-900 dark:accent-white"
            />
            <span>
              <span className="block text-sm font-medium text-gray-900 dark:text-white">
                Include export metadata
              </span>
              <span className="block text-xs text-gray-500 dark:text-gray-400">
                App name, schema version, timestamp and the dataset list.
              </span>
            </span>
          </label>

          <div className="mt-5 rounded-xl bg-gray-50 p-4 text-sm dark:bg-gray-950/60">
            <div className="flex items-center justify-between gap-3">
              <span className="text-gray-600 dark:text-gray-300">Collections</span>
              <span className="truncate text-right font-medium text-gray-900 dark:text-white">
                {selectionLabel}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-300">Files</span>
              <span className="font-medium text-gray-900 dark:text-white">{files.length}</span>
            </div>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-300">Records</span>
              <span className="font-medium text-gray-900 dark:text-white">{recordCount}</span>
            </div>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-300">Estimated size</span>
              <span className="font-medium text-gray-900 dark:text-white">{formatBytes(totalBytes)}</span>
            </div>
            {files.length === 1 && (
              <p className="mt-3 truncate font-mono text-xs text-gray-500 dark:text-gray-400">
                {files[0].fileName}
              </p>
            )}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2">
            <AdminButton variant="primary" icon={Download} onClick={handleExport} disabled={!canExport}>
              {files.length > 1 ? 'Download files' : 'Download JSON'}
            </AdminButton>
            <AdminButton
              icon={ClipboardCopy}
              onClick={handleCopy}
              disabled={files.length !== 1 || !canExport}
            >
              Copy to clipboard
            </AdminButton>
          </div>
        </AdminPanel>
      </div>

      {/* Import / restore */}
      <AdminPanel className="p-5">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Restore from a backup</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Merge a previously exported JSON file into one collection. Records are matched by id,
              so existing entries are updated instead of duplicated.
            </p>
          </div>
          <FolderArchive size={20} className="text-gray-400" />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-center">
          <AdminSelect
            value={importTarget}
            onChange={(value) => setImportTarget(value as ImportTarget)}
            ariaLabel="Import target collection"
            options={IMPORT_TARGETS.map((target) => ({
              value: target,
              label: IMPORT_TARGET_LABELS[target],
            }))}
          />
          <p className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            <FileJson size={14} /> JSON files only
          </p>
          <AdminButton icon={Upload} onClick={openImportPicker} loading={importing}>
            {importing ? 'Importing…' : 'Choose JSON file'}
          </AdminButton>
        </div>

        <input {...importInputProps} />
      </AdminPanel>
    </div>
  );
};

export default ExportSection;
