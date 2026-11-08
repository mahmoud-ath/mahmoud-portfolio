/**
 * Admin tab registry.
 *
 * One entry per dashboard tab: the sidebar, the page header, the URL parser and
 * the section switch all read from this list, so adding a tab is a single edit.
 */

import {
  Download,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Route,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import type { ExportDatasetId } from '../lib/exportDatasets';

export type AdminTabId = 'overview' | 'projects' | 'blogs' | 'skills' | 'journey' | 'export';

export type AdminTabGroup = 'Workspace' | 'Content' | 'Data';

export interface AdminTabConfig {
  id: AdminTabId;
  /** Sidebar label. */
  label: string;
  heading: string;
  description: string;
  icon: LucideIcon;
  group: AdminTabGroup;
  /** Collection whose record count is shown as a sidebar badge. */
  counter?: ExportDatasetId;
}

export const ADMIN_TABS: AdminTabConfig[] = [
  {
    id: 'overview',
    label: 'Overview',
    heading: 'Portfolio overview',
    description: 'A live snapshot of every content collection and what needs attention.',
    icon: LayoutDashboard,
    group: 'Workspace',
  },
  {
    id: 'projects',
    label: 'Projects',
    heading: 'Project library',
    description: 'Manage projects, gallery order, links, and metadata.',
    icon: FolderKanban,
    group: 'Content',
    counter: 'projects',
  },
  {
    id: 'blogs',
    label: 'Blog posts',
    heading: 'Blog library',
    description: 'Manage posts, cover images, tags, and editorial content.',
    icon: FileText,
    group: 'Content',
    counter: 'blogs',
  },
  {
    id: 'skills',
    label: 'Skills',
    heading: 'Skills library',
    description: 'Manage skill categories, proficiency levels and ordering.',
    icon: Wrench,
    group: 'Content',
    counter: 'skills',
  },
  {
    id: 'journey',
    label: 'Journey',
    heading: 'My Journey',
    description: 'Manage work experience, education and certifications.',
    icon: Route,
    group: 'Content',
    counter: 'journey',
  },
  {
    id: 'export',
    label: 'Export & data',
    heading: 'Export & data',
    description: 'Download all of your content, a single collection, or restore a backup.',
    icon: Download,
    group: 'Data',
  },
];

export const DEFAULT_ADMIN_TAB: AdminTabId = 'overview';

/** Tabs grouped in sidebar order. */
export const ADMIN_TAB_GROUPS: { group: AdminTabGroup; tabs: AdminTabConfig[] }[] = (
  ['Workspace', 'Content', 'Data'] as AdminTabGroup[]
)
  .map((group) => ({ group, tabs: ADMIN_TABS.filter((tab) => tab.group === group) }))
  .filter((section) => section.tabs.length > 0);

export function isAdminTabId(value: unknown): value is AdminTabId {
  return typeof value === 'string' && ADMIN_TABS.some((tab) => tab.id === value);
}

export function getAdminTab(id: unknown): AdminTabConfig {
  return ADMIN_TABS.find((tab) => tab.id === id) ?? ADMIN_TABS[0];
}
