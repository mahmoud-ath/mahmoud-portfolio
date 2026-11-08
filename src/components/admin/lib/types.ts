/**
 * Admin data model.
 *
 * The whole dashboard works against a single `AdminCollections` snapshot, so
 * the overview, the sidebar badges and the export tab always agree with each
 * other instead of each one re-fetching and re-counting on its own.
 */

import type { BlogPost } from '../../../lib/data/blogs';
import type { JourneyData } from '../../../lib/api/journeyAPI';
import type { Project } from '../../../lib/types/Project_Section';
import type { SkillItem } from '../../../lib/types/Skills_Section';

export interface AdminCollections {
  projects: Project[];
  blogs: BlogPost[];
  skills: SkillItem[];
  journey: JourneyData;
}

export const EMPTY_COLLECTIONS: AdminCollections = {
  projects: [],
  blogs: [],
  skills: [],
  journey: { experience: [], education: [], certifications: [] },
};

export type AdminLoadStatus = 'idle' | 'loading' | 'ready' | 'error';
