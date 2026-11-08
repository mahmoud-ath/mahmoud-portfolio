import React from 'react';
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';
import { cn } from '../../../../lib/utils/cn';

export type AdminAlertTone = 'error' | 'success' | 'warning' | 'info';

const TONES: Record<AdminAlertTone, { wrapper: string; icon: string; title: string; body: string }> = {
  error: {
    wrapper: 'border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-900/20',
    icon: 'text-red-500',
    title: 'text-red-800 dark:text-red-200',
    body: 'text-red-700 dark:text-red-300',
  },
  success: {
    wrapper: 'border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-900/20',
    icon: 'text-green-600 dark:text-green-400',
    title: 'text-green-800 dark:text-green-200',
    body: 'text-green-700 dark:text-green-300',
  },
  warning: {
    wrapper: 'border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-900/20',
    icon: 'text-amber-600 dark:text-amber-400',
    title: 'text-amber-900 dark:text-amber-200',
    body: 'text-amber-800 dark:text-amber-300',
  },
  info: {
    wrapper: 'border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-900/20',
    icon: 'text-blue-600 dark:text-blue-400',
    title: 'text-blue-900 dark:text-blue-200',
    body: 'text-blue-800 dark:text-blue-300',
  },
};

const ICONS = {
  error: AlertCircle,
  success: CheckCircle2,
  warning: TriangleAlert,
  info: Info,
} as const;

export interface AdminAlertProps {
  tone?: AdminAlertTone;
  title?: string;
  children: React.ReactNode;
  onDismiss?: () => void;
  className?: string;
}

/** Consistent inline feedback for errors, saves and hints. */
export const AdminAlert: React.FC<AdminAlertProps> = ({
  tone = 'info',
  title,
  children,
  onDismiss,
  className,
}) => {
  const styles = TONES[tone];
  const Icon = ICONS[tone];

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('flex items-start gap-3 rounded-xl border p-4', styles.wrapper, className)}
    >
      <Icon size={18} className={cn('mt-0.5 flex-shrink-0', styles.icon)} />
      <div className="min-w-0 flex-1 text-sm">
        {title && <p className={cn('font-semibold', styles.title)}>{title}</p>}
        <div className={cn(!title && 'font-medium', styles.body)}>{children}</div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className={cn('rounded-lg p-1 transition hover:bg-black/5 dark:hover:bg-white/10', styles.icon)}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
};

export default AdminAlert;
