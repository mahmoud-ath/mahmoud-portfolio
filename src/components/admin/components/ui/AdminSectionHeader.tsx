import React from 'react';

export interface AdminSectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  /** Buttons / counters aligned to the right on large screens. */
  actions?: React.ReactNode;
}

/** Page-level heading shared by every admin tab. */
export const AdminSectionHeader: React.FC<AdminSectionHeaderProps> = ({
  eyebrow = 'Content management',
  title,
  description,
  actions,
}) => (
  <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
    <div className="min-w-0">
      {eyebrow && (
        <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">{eyebrow}</p>
      )}
      <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h2>
      {description && (
        <p className="mt-1 max-w-2xl text-sm text-gray-600 dark:text-gray-400">{description}</p>
      )}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
  </div>
);

export default AdminSectionHeader;
