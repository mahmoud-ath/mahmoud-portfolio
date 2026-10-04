/**
 * Project Stats Hook
 * Calculates statistics about filtered projects
 */

import { useMemo } from 'react';
import { Project, ProjectStats, ProjectCategory } from '../types/Project_Section';

export const useProjectStats = (projects: Project[]): ProjectStats => {
  return useMemo(() => {
    const stats: ProjectStats = {
      total: projects.length,
      featured: projects.filter(p => p.featured).length,
      byCategory: {} as Record<ProjectCategory, number>,
      byStatus: {
        completed: projects.filter(p => p.completedAt).length,
        inProgress: projects.filter(p => !p.completedAt).length,
        planned: 0 // Can be updated based on status field if added
      },
      averageDifficulty: 0,
      averageImpactScore: 0
    };

    // Count by category (custom categories included)
    for (const project of projects) {
      stats.byCategory[project.category] = (stats.byCategory[project.category] || 0) + 1;
    }

    // Calculate averages
    if (projects.length > 0) {
      const totalDifficulty = projects.reduce((sum, p) => sum + p.difficulty, 0);
      const totalImpact = projects.reduce((sum, p) => sum + p.impactScore, 0);
      stats.averageDifficulty = Math.round((totalDifficulty / projects.length) * 10) / 10;
      stats.averageImpactScore = Math.round((totalImpact / projects.length) * 10) / 10;
    }

    return stats;
  }, [projects]);
};
