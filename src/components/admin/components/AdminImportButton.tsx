/**
 * Import JSON button.
 *
 * Drop it into any admin toolbar to merge a previously exported file into one
 * collection. Keeps the hidden file input, the loading state and the success /
 * error notifications consistent across every tab.
 */

import React from 'react';
import { Upload } from 'lucide-react';
import type { ImportTarget } from '../../../lib/api/importAPI';
import { useJsonImport } from '../hooks/useJsonImport';
import type { AdminNotify } from '../lib/notifications';
import { AdminButton } from './ui';

export interface AdminImportButtonProps {
  target: ImportTarget;
  notify: AdminNotify;
  onImported?: () => void;
  label?: string;
  size?: 'sm' | 'md';
}

export const AdminImportButton: React.FC<AdminImportButtonProps> = ({
  target,
  notify,
  onImported,
  label = 'Import JSON',
  size = 'md',
}) => {
  const { importing, open, inputProps } = useJsonImport({ target, notify, onImported });

  return (
    <>
      <AdminButton icon={Upload} onClick={open} loading={importing} size={size}>
        {importing ? 'Importing…' : label}
      </AdminButton>
      <input {...inputProps} />
    </>
  );
};

export default AdminImportButton;
