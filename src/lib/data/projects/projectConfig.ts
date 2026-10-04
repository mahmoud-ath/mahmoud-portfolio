/**
 * Project Configuration
 * Defines categories, project types and other static configurations
 */

export const PROJECT_CATEGORIES = {
  'web-dev': {
    label: 'Web Development',
    icon: 'globe',
    description: 'Full-stack and frontend web applications',
    color: 'bg-blue-500'
  },
  'machine-learning': {
    label: 'Artificial Intelligence',
    icon: 'brain',
    description: 'AI and machine learning projects',
    color: 'bg-purple-500'
  },
  'data-analyst': {
    label: 'Data Analytics',
    icon: 'bar-chart-2',
    description: 'Data analysis and visualization',
    color: 'bg-green-500'
  },
  
} as const;

export interface ProjectCategoryMeta {
  label: string;
  icon: string;
  description: string;
  color: string;
}

/** Colours cycled through for categories created from the admin. */
const FALLBACK_CATEGORY_COLORS = [
  'bg-indigo-500',
  'bg-teal-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-cyan-500',
  'bg-violet-500',
];

/** "data-engineering" → "Data Engineering" */
export const humanizeCategory = (key: string): string =>
  key
    .replace(/[-_]+/g, ' ')
    .trim()
    .replace(/\b\w/g, char => char.toUpperCase());

/**
 * Metadata for any category key. Custom categories added from the admin panel
 * get a generated label, a default icon and a rotating colour.
 */
export const getCategoryMeta = (key: string): ProjectCategoryMeta => {
  const preset = (PROJECT_CATEGORIES as Record<string, ProjectCategoryMeta>)[key];
  if (preset) return preset;

  const hash = Array.from(key).reduce((sum, char) => sum + char.charCodeAt(0), 0);

  return {
    label: humanizeCategory(key) || key || 'Uncategorized',
    icon: 'folder',
    description: '',
    color: FALLBACK_CATEGORY_COLORS[hash % FALLBACK_CATEGORY_COLORS.length],
  };
};

export const PROJECT_TYPES = {
  'case-study': { label: 'Case Study', icon: 'award' },
  'client': { label: 'Client Work', icon: 'briefcase' },
  'personal': { label: 'Personal Project', icon: 'user' },
  'Academic': { label: 'Academic Project', icon: 'book' },
  'Hackathon': { label: 'Hackathon Project', icon: 'trophy' },

} as const;

export const DIFFICULTY_LEVELS = {
  1: { label: 'Beginner', color: 'text-green-500' },
  2: { label: 'Intermediate', color: 'text-blue-500' },
  3: { label: 'Advanced', color: 'text-orange-500' },
  4: { label: 'Expert', color: 'text-red-500' },
  5: { label: 'Master', color: 'text-purple-500' }
} as const;

export const SORT_OPTIONS = {
  'date-newest': { label: 'Newest First', value: 'date-newest' },
  'date-oldest': { label: 'Oldest First', value: 'date-oldest' },
  'name-asc': { label: 'Name (A-Z)', value: 'name-asc' },
  'name-desc': { label: 'Name (Z-A)', value: 'name-desc' },
  'impact-high': { label: 'Highest Impact', value: 'impact-high' },
  'impact-low': { label: 'Lowest Impact', value: 'impact-low' }
} as const;

export const VIEW_MODES = {
  grid: 'grid',
  list: 'list'
} as const;

// Export types
export type ProjectCategory = string;
export type ProjectType = keyof typeof PROJECT_TYPES;
export type DifficultyLevel = keyof typeof DIFFICULTY_LEVELS;
export type SortOption = keyof typeof SORT_OPTIONS;
export type ViewMode = keyof typeof VIEW_MODES;
