/**
 * App-wide content store.
 *
 * During SSR / prerender the server reads the JSON files in `public/data/`
 * and hands the parsed content to the app as `initialData`, so every route is
 * rendered with its real projects, blog posts, skills and journey entries.
 * The HTML embeds the same payload (`window.__INITIAL_DATA__`) so the client
 * hydrates with identical data, then refreshes it in the background to pick
 * up admin edits.
 */

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Project } from '../types/Project_Section';
import type { SkillItem } from '../types/Skills_Section';
import type { BlogPost } from '../data/blogs';
import type { JourneyData } from '../api/journeyAPI';
import { JOURNEY_FALLBACK, getJourney } from '../api/journeyAPI';
import { FALLBACK_SKILLS } from '../data/skills';
import { getAllProjects } from '../api/projectsAPI';
import { getAllBlogs } from '../api/blogsAPI';
import { getAllSkills } from '../api/skillsAPI';

export interface AppData {
  projects: Project[];
  blogs: BlogPost[];
  skills: SkillItem[];
  journey: JourneyData;
}

export const EMPTY_APP_DATA: AppData = {
  projects: [],
  blogs: [],
  skills: FALLBACK_SKILLS,
  journey: JOURNEY_FALLBACK,
};

interface AppDataContextValue {
  data: AppData;
  /** True while the initial client-side load is in flight (never true with SSR data). */
  loading: boolean;
}

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

function hasJourneyItems(journey: JourneyData | undefined): boolean {
  if (!journey) return false;
  return journey.experience.length + journey.education.length + journey.certifications.length > 0;
}

const pickList = <T,>(next: T[], previous: T[]): T[] => (next.length > 0 ? next : previous);

export const AppDataProvider: React.FC<{
  initialData?: AppData | null;
  children: React.ReactNode;
}> = ({ initialData, children }) => {
  const [data, setData] = useState<AppData>(() => initialData ?? EMPTY_APP_DATA);
  const [loading, setLoading] = useState(!initialData);

  useEffect(() => {
    let cancelled = false;

    Promise.allSettled([getAllProjects(), getAllBlogs(), getAllSkills(), getJourney()])
      .then(([projects, blogs, skills, journey]) => {
        if (cancelled) return;
        setData((prev) => ({
          projects:
            projects.status === 'fulfilled' ? pickList(projects.value, prev.projects) : prev.projects,
          blogs: blogs.status === 'fulfilled' ? pickList(blogs.value, prev.blogs) : prev.blogs,
          skills: skills.status === 'fulfilled' ? pickList(skills.value, prev.skills) : prev.skills,
          journey:
            journey.status === 'fulfilled' && hasJourneyItems(journey.value)
              ? journey.value
              : prev.journey,
        }));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(() => ({ data, loading }), [data, loading]);

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
};

export function useAppData(): AppDataContextValue {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error('useAppData must be used within an AppDataProvider');
  }
  return context;
}
