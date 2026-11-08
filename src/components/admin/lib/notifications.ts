/**
 * Shared admin notification types.
 *
 * `AdminNotify` is the callback shape every section uses to report results, so
 * the dashboard shell stays the only place that renders notifications.
 */

export type AdminNoticeTone = 'success' | 'error' | 'info' | 'warning';

export interface AdminNotification {
  tone: AdminNoticeTone;
  message: string;
  title?: string;
}

export type AdminNotify = (notice: AdminNotification) => void;
