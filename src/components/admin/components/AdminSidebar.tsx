/**
 * Admin sidebar navigation.
 *
 * Tabs come from the tab registry and their badges from the export dataset
 * registry, so a new collection shows up here without any extra wiring.
 */

import React from 'react';
import { LogOut, ShieldCheck } from 'lucide-react';
import { cn } from '../../../lib/utils/cn';
import { ADMIN_TAB_GROUPS, type AdminTabId } from '../config/adminTabs';
import type { ExportDatasetId } from '../lib/exportDatasets';

export interface AdminSidebarProps {
  activeTab: AdminTabId;
  counts: Record<ExportDatasetId, number>;
  loading?: boolean;
  onTabChange: (tab: AdminTabId) => void;
  onLogout?: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  counts,
  loading = false,
  onTabChange,
  onLogout,
}) => (
  <aside className="border-b border-gray-200 bg-white/95 backdrop-blur dark:border-gray-800 dark:bg-gray-900/95 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:flex-col lg:border-b-0 lg:border-r">
    <div className="flex items-center gap-3 px-4 pt-3 pb-2 lg:pb-4">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-900 text-white dark:bg-white dark:text-gray-900">
        <ShieldCheck size={18} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Admin</p>
        <h1 className="truncate text-base font-semibold leading-tight">Workspace</h1>
      </div>
      {onLogout && (
        <button
          type="button"
          onClick={onLogout}
          aria-label="Logout"
          className="rounded-xl border border-red-200 bg-red-50 p-2 text-red-700 transition hover:bg-red-100 dark:border-red-900 dark:bg-red-900/20 dark:text-red-200 lg:hidden"
        >
          <LogOut size={16} />
        </button>
      )}
    </div>

    <nav
      aria-label="Admin sections"
      className="flex gap-2 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:gap-0 lg:overflow-visible lg:pb-4"
    >
      {ADMIN_TAB_GROUPS.map((section) => (
        <div key={section.group} className="contents lg:block lg:pb-3">
          <p className="hidden px-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-400 dark:text-gray-500 lg:block">
            {section.group}
          </p>
          <div className="contents lg:block lg:space-y-1">
            {section.tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeTab;
              const count = tab.counter ? counts[tab.counter] : undefined;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex flex-shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-3 py-2.5 text-sm transition lg:w-full lg:justify-between',
                    isActive
                      ? 'border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900'
                      : 'border-gray-200 bg-transparent text-gray-700 hover:bg-gray-100 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800'
                  )}
                >
                  <span className="flex items-center gap-2">
                    <Icon size={16} />
                    {tab.label}
                  </span>
                  {count !== undefined && (
                    <span className="text-xs opacity-70">{loading ? '–' : count}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>

    {onLogout && (
      <div className="hidden px-3 pb-4 lg:block">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700 transition hover:bg-red-100 dark:border-red-900 dark:bg-red-900/20 dark:text-red-200 dark:hover:bg-red-900/30"
        >
          <LogOut size={16} /> Logout
        </button>
      </div>
    )}
  </aside>
);

export default AdminSidebar;
