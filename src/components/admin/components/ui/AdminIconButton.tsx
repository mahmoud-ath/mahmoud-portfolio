import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../../../lib/utils/cn';

type IconButtonTone = 'default' | 'danger' | 'accent';

const TONES: Record<IconButtonTone, string> = {
  default:
    'border border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white',
  accent:
    'border border-amber-200 text-amber-600 hover:bg-amber-50 dark:border-amber-900 dark:text-amber-300 dark:hover:bg-amber-900/20',
  danger:
    'border border-transparent text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20',
};

export interface AdminIconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  label: string;
  tone?: IconButtonTone;
  active?: boolean;
}

/** Square icon action used in dense table rows. `label` doubles as the tooltip. */
export const AdminIconButton: React.FC<AdminIconButtonProps> = ({
  icon: Icon,
  label,
  tone = 'default',
  active = false,
  className,
  type = 'button',
  ...rest
}) => (
  <button
    {...rest}
    type={type}
    title={label}
    aria-label={label}
    className={cn(
      'inline-flex h-8 w-8 items-center justify-center rounded-lg transition disabled:cursor-not-allowed disabled:opacity-40',
      TONES[tone],
      active && 'bg-amber-50 dark:bg-amber-900/20',
      className
    )}
  >
    <Icon size={15} />
  </button>
);

export default AdminIconButton;
