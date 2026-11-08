import React from 'react';
import { Search } from 'lucide-react';
import { cn } from '../../../../lib/utils/cn';

export interface AdminSearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
}

/** Search input used by the collection toolbars. */
export const AdminSearchField: React.FC<AdminSearchFieldProps> = ({
  value,
  onChange,
  placeholder = 'Search…',
  className,
  ariaLabel,
}) => (
  <label
    className={cn(
      'flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-3 py-2 dark:border-gray-800 dark:bg-gray-900',
      className
    )}
  >
    <Search size={16} className="flex-shrink-0 text-gray-400" />
    <input
      type="search"
      value={value}
      aria-label={ariaLabel ?? placeholder}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
      className="w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
    />
  </label>
);

export default AdminSearchField;
