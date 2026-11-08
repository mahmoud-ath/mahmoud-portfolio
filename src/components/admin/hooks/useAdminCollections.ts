/**
 * Loads every content collection once and shares it across the dashboard.
 *
 * The overview, the sidebar badges and the export tab all read from this
 * snapshot, and `refresh()` lets a CRUD action (or a tab change) keep it in
 * sync without each section firing its own duplicated requests.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { getAllBlogs } from '../../../lib/api/blogsAPI';
import { getJourney, type JourneyData } from '../../../lib/api/journeyAPI';
import { getAllProjects } from '../../../lib/api/projectsAPI';
import { getAllSkills } from '../../../lib/api/skillsAPI';
import { EMPTY_COLLECTIONS, type AdminCollections, type AdminLoadStatus } from '../lib/types';

export interface UseAdminCollectionsResult {
  collections: AdminCollections;
  status: AdminLoadStatus;
  error: string | null;
  lastLoadedAt: number | null;
  /** Reload everything. `silent` keeps the current UI instead of showing a spinner. */
  refresh: (options?: { silent?: boolean }) => Promise<void>;
}

export function useAdminCollections(): UseAdminCollectionsResult {
  const [collections, setCollections] = useState<AdminCollections>(EMPTY_COLLECTIONS);
  const [status, setStatus] = useState<AdminLoadStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [lastLoadedAt, setLastLoadedAt] = useState<number | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const refresh = useCallback(async (options?: { silent?: boolean }) => {
    if (!options?.silent) setStatus('loading');

    try {
      const [projects, blogs, skills, journey] = await Promise.all([
        getAllProjects(),
        getAllBlogs(),
        getAllSkills(),
        getJourney(),
      ]);

      if (!mountedRef.current) return;

      setCollections({
        projects: Array.isArray(projects) ? projects : [],
        blogs: Array.isArray(blogs) ? blogs : [],
        skills: Array.isArray(skills) ? skills : [],
        journey: normalizeJourney(journey),
      });
      setStatus('ready');
      setError(null);
      setLastLoadedAt(Date.now());
    } catch (err) {
      if (!mountedRef.current) return;
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Failed to load content');
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { collections, status, error, lastLoadedAt, refresh };
}

function normalizeJourney(journey: JourneyData | undefined): JourneyData {
  return {
    experience: Array.isArray(journey?.experience) ? journey.experience : [],
    education: Array.isArray(journey?.education) ? journey.education : [],
    certifications: Array.isArray(journey?.certifications) ? journey.certifications : [],
  };
}
