import React from 'react';
import { cn } from '../../../../lib/utils/cn';

/** Card surface used by every dashboard panel. */
export const AdminPanel: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...rest
}) => (
  <div
    {...rest}
    className={cn(
      'rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900',
      className
    )}
  >
    {children}
  </div>
);

export default AdminPanel;
