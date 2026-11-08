/**
 * Dashboard notifications.
 *
 * A tiny queue replacing the old `error` / `success` strings that every handler
 * used to set by hand. Success notices auto-dismiss; errors stay until closed.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type { AdminNotification, AdminNotify } from '../lib/notifications';

export interface AdminNotice extends AdminNotification {
  id: number;
}

const SUCCESS_TIMEOUT = 5000;

export interface UseAdminNoticesResult {
  notices: AdminNotice[];
  notify: AdminNotify;
  dismiss: (id: number) => void;
  clear: () => void;
}

export function useAdminNotices(): UseAdminNoticesResult {
  const [notices, setNotices] = useState<AdminNotice[]>([]);
  const nextIdRef = useRef(1);
  const timersRef = useRef<number[]>([]);

  const dismiss = useCallback((id: number) => {
    setNotices((current) => current.filter((notice) => notice.id !== id));
  }, []);

  const notify = useCallback(
    (notice: AdminNotification) => {
      const id = nextIdRef.current++;
      setNotices((current) => [...current, { ...notice, id }]);

      if (notice.tone === 'success' || notice.tone === 'info') {
        const timer = window.setTimeout(() => dismiss(id), SUCCESS_TIMEOUT);
        timersRef.current.push(timer);
      }
    },
    [dismiss]
  );

  const clear = useCallback(() => setNotices([]), []);

  useEffect(
    () => () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
    },
    []
  );

  return { notices, notify, dismiss, clear };
}
