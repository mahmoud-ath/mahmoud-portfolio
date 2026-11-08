/**
 * One exportable collection with record-level selection.
 *
 * "All" exports the whole collection; "Specific" reveals a searchable checklist
 * so you can export, say, only two projects or three skills.
 */

import React, { useMemo, useState } from 'react';
import { cn } from '../../../lib/utils/cn';
import type { DatasetSelection } from '../lib/export';
import type { ExportDataset, ExportItem } from '../lib/exportDatasets';
import { pluralize } from '../lib/format';
import { AdminSearchField } from './ui';

export interface ExportDatasetCardProps {
  dataset: ExportDataset;
  items: ExportItem[];
  selection: DatasetSelection;
  onChange: (next: DatasetSelection) => void;
  disabled?: boolean;
}

export const ExportDatasetCard: React.FC<ExportDatasetCardProps> = ({
  dataset,
  items,
  selection,
  onChange,
  disabled = false,
}) => {
  const [search, setSearch] = useState('');

  const selectedIds = useMemo(() => new Set(selection.ids), [selection.ids]);
  const included = selection.all || selection.ids.length > 0;
  const selectedCount = selection.all ? items.length : items.filter((item) => selectedIds.has(item.id)).length;

  const visibleItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(query) ||
        (item.hint ?? '').toLowerCase().includes(query)
    );
  }, [items, search]);

  const toggleIncluded = () => {
    onChange(included ? { all: false, ids: [] } : { all: true, ids: [] });
  };

  const useAll = () => onChange({ all: true, ids: [] });
  const useSpecific = () => onChange({ all: false, ids: items.map((item) => item.id) });

  const toggleItem = (id: string) => {
    const next = new Set(selection.ids);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange({ all: false, ids: Array.from(next) });
  };

  return (
    <div
      className={cn(
        'rounded-xl border p-4 transition',
        included
          ? 'border-gray-900 bg-gray-50 dark:border-white dark:bg-gray-800/70'
          : 'border-gray-200 dark:border-gray-800'
      )}
    >
      <label className="flex min-w-0 cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          checked={included}
          disabled={disabled}
          onChange={toggleIncluded}
          className="mt-1 h-4 w-4 flex-shrink-0 accent-gray-900 dark:accent-white"
        />
        <span className="min-w-0">
          <span className="flex flex-wrap items-baseline gap-2">
            <span className="text-sm font-medium text-gray-900 dark:text-white">{dataset.label}</span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {selection.all || items.length === 0
                ? pluralize(items.length, 'record')
                : `${selectedCount} of ${pluralize(items.length, 'record')} selected`}
            </span>
          </span>
          <span className="mt-0.5 block text-xs text-gray-500 dark:text-gray-400">
            {dataset.description}
          </span>
        </span>
      </label>

      <div className="mt-3 flex flex-wrap items-center gap-2 pl-7">
        <div
          className="inline-flex rounded-lg border border-gray-200 p-1 dark:border-gray-800"
          role="radiogroup"
          aria-label={`${dataset.label} selection mode`}
        >
          <button
            type="button"
            role="radio"
            aria-checked={selection.all}
            onClick={useAll}
            className={cn(
              'rounded-md px-2.5 py-1 text-[11px] font-medium transition',
              selection.all
                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
            )}
          >
            All
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={!selection.all}
            onClick={useSpecific}
            className={cn(
              'rounded-md px-2.5 py-1 text-[11px] font-medium transition',
              !selection.all
                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
            )}
          >
            Specific
          </button>
        </div>

        {!selection.all && (
          <>
            <button
              type="button"
              onClick={useSpecific}
              className="text-[11px] text-gray-500 underline-offset-2 hover:text-gray-900 hover:underline dark:text-gray-400 dark:hover:text-white"
            >
              Select all
            </button>
            <button
              type="button"
              onClick={() => onChange({ all: false, ids: [] })}
              className="text-[11px] text-gray-500 underline-offset-2 hover:text-gray-900 hover:underline dark:text-gray-400 dark:hover:text-white"
            >
              Clear
            </button>
          </>
        )}
      </div>

      {!selection.all && (
        <div className="mt-3 pl-7">
          <AdminSearchField
            value={search}
            onChange={setSearch}
            placeholder={`Search ${dataset.label.toLowerCase()}…`}
            ariaLabel={`Search ${dataset.label}`}
            className="mb-2"
          />

          <ul className="max-h-56 divide-y divide-gray-200 overflow-y-auto rounded-xl border border-gray-200 bg-white dark:divide-gray-800 dark:border-gray-800 dark:bg-gray-900">
            {visibleItems.length === 0 && (
              <li className="px-3 py-4 text-center text-xs text-gray-500 dark:text-gray-400">
                {items.length === 0 ? 'This collection is empty.' : 'No records match your search.'}
              </li>
            )}

            {visibleItems.map((item) => (
              <li key={item.id}>
                <label className="flex cursor-pointer items-center gap-3 px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-800/60">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(item.id)}
                    disabled={disabled}
                    onChange={() => toggleItem(item.id)}
                    className="h-3.5 w-3.5 flex-shrink-0 accent-gray-900 dark:accent-white"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium text-gray-900 dark:text-white">
                      {item.label}
                    </span>
                    {item.hint && (
                      <span className="block truncate text-[11px] text-gray-500 dark:text-gray-400">
                        {item.hint}
                      </span>
                    )}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ExportDatasetCard;
