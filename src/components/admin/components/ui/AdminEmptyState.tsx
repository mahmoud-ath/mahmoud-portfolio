import React from 'react';
import { Inbox, type LucideIcon } from 'lucide-react';

export interface AdminEmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

/** Shown when a filter matches nothing or a collection is still empty. */
export const AdminEmptyState: React.FC<AdminEmptyStateProps> = ({
  icon: Icon = Inbox,
  title,
  description,
  action,
}) => (
  <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center dark:border-gray-700 dark:bg-gray-900">
    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-300">
      <Icon size={22} />
    </span>
    <p className="text-base font-semibold text-gray-900 dark:text-white">{title}</p>
    {description && <p className="max-w-md text-sm text-gray-600 dark:text-gray-400">{description}</p>}
    {action && <div className="mt-2">{action}</div>}
  </div>
);

export default AdminEmptyState;
