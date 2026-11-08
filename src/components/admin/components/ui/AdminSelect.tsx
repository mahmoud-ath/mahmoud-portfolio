import React from 'react';
import { cn } from '../../../../lib/utils/cn';

export interface AdminSelectOption {
  value: string;
  label: string;
}

export interface AdminSelectProps {
  value: string;
  options: AdminSelectOption[];
  onChange: (value: string) => void;
  ariaLabel?: string;
  className?: string;
}

/** Styled native select — accessible and dependency-free. */
export const AdminSelect: React.FC<AdminSelectProps> = ({
  value,
  options,
  onChange,
  ariaLabel,
  className,
}) => (
  <select
    value={value}
    aria-label={ariaLabel}
    onChange={(event) => onChange(event.target.value)}
    className={cn(
      'rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 outline-none dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200',
      className
    )}
  >
    {options.map((option) => (
      <option key={option.value} value={option.value}>
        {option.label}
      </option>
    ))}
  </select>
);

export default AdminSelect;
