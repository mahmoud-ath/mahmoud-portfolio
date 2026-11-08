/**
 * JSON import hook.
 *
 * Wraps the whole "open a file picker → POST /api/import/json → refresh" flow
 * so the Projects/Blogs toolbars and the Export & data restore panel share one
 * implementation.
 */

import { useCallback, useRef, useState } from 'react';
import {
  IMPORT_TARGET_LABELS,
  importJsonFile,
  type ImportResult,
  type ImportTarget,
} from '../../../lib/api/importAPI';
import { pluralize } from '../lib/format';
import type { AdminNotify } from '../lib/notifications';

export interface UseJsonImportOptions {
  target: ImportTarget;
  notify: AdminNotify;
  /** Called after a successful merge, e.g. to reload the collection. */
  onImported?: (result: ImportResult) => void;
}

export interface UseJsonImportResult {
  importing: boolean;
  /** Opens the hidden file picker. */
  open: () => void;
  /** Props for the hidden `<input type="file">`. */
  inputProps: {
    ref: React.RefObject<HTMLInputElement | null>;
    type: 'file';
    accept: string;
    className: string;
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  };
}

export function useJsonImport({ target, notify, onImported }: UseJsonImportOptions): UseJsonImportResult {
  const inputRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);

  const open = useCallback(() => inputRef.current?.click(), []);

  const handleFile = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      setImporting(true);
      try {
        const result = await importJsonFile(file, target);
        notify({
          tone: 'success',
          title: 'Import complete',
          message: `${pluralize(result.importedCount, 'record')} merged into ${IMPORT_TARGET_LABELS[target].toLowerCase()}.`,
        });
        onImported?.(result);
      } catch (error) {
        notify({
          tone: 'error',
          title: 'Import failed',
          message: error instanceof Error ? error.message : 'Could not import that file.',
        });
      } finally {
        setImporting(false);
        if (inputRef.current) inputRef.current.value = '';
      }
    },
    [notify, onImported, target]
  );

  return {
    importing,
    open,
    inputProps: {
      ref: inputRef,
      type: 'file',
      accept: 'application/json,.json',
      className: 'hidden',
      onChange: handleFile,
    },
  };
}
