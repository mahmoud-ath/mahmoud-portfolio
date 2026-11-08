import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../../../lib/utils/cn';

export type StatTone = 'default' | 'accent' | 'success' | 'warning';

const TONE_STYLES: Record<StatTone, { icon: string; value: string }> = {
  default: {
    icon: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200',
    value: 'text-gray-900 dark:text-white',
  },
  accent: {
    icon: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-200',
    value: 'text-gray-900 dark:text-white',
  },
  success: {
    icon: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-200',
    value: 'text-gray-900 dark:text-white',
  },
  warning: {
    icon: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-200',
    value: 'text-gray-900 dark:text-white',
  },
};

export interface AdminStatCardProps {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: LucideIcon;
  tone?: StatTone;
  /** Turn the card into a shortcut to the matching tab. */
  onClick?: () => void;
}

/** Compact KPI tile used by the overview. */
export const AdminStatCard: React.FC<AdminStatCardProps> = ({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'default',
  onClick,
}) => {
  const styles = TONE_STYLES[tone];
  const interactive = Boolean(onClick);

  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-gray-500 dark:text-gray-400">
          {label}
        </p>
        {Icon && (
          <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl', styles.icon)}>
            <Icon size={18} />
          </span>
        )}
      </div>
      <p className={cn('mt-3 text-3xl font-semibold tracking-tight', styles.value)}>{value}</p>
      {hint && <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{hint}</p>}
    </>
  );

  const baseClass = cn(
    'rounded-2xl border border-gray-200 bg-white p-5 text-left shadow-sm dark:border-gray-800 dark:bg-gray-900',
    interactive && 'transition hover:border-gray-300 hover:shadow-md dark:hover:border-gray-700'
  );

  if (!interactive) return <div className={baseClass}>{content}</div>;

  return (
    <button type="button" onClick={onClick} className={cn(baseClass, 'w-full')}>
      {content}
    </button>
  );
};

export default AdminStatCard;
