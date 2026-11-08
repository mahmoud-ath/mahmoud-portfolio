/**
 * Overview statistics.
 *
 * Pure derivation from the `AdminCollections` snapshot — no fetching, so the
 * numbers are trivially testable and always consistent with the export counts.
 */

import { dateScore, type JourneyItem } from '../../../lib/api/journeyAPI';
import { getCategoryMeta } from '../../../lib/data/projects/projectConfig';
import type { BlogPost } from '../../../lib/data/blogs';
import { PROFICIENCY_LEVELS } from '../../../lib/types/Skills_Section';
import type { Project } from '../../../lib/types/Project_Section';
import { toTimestamp } from './format';
import type { AdminCollections } from './types';

export interface CountBucket {
  label: string;
  count: number;
}

export interface HealthCheck {
  id: string;
  label: string;
  detail: string;
  count: number;
  severity: 'ok' | 'warning';
}

export interface LatestEntry {
  id: string;
  title: string;
  subtitle: string;
  date?: string;
  kind: 'project' | 'blog' | 'journey';
}

export interface OverviewStats {
  totals: {
    records: number;
    projects: number;
    blogs: number;
    skills: number;
    journey: number;
    categories: number;
  };
  projects: {
    total: number;
    featured: number;
    averageImpact: number;
    averageDifficulty: number;
    byCategory: CountBucket[];
  };
  blogs: {
    total: number;
    featured: number;
    tags: number;
    latestDate?: string;
  };
  skills: {
    total: number;
    categories: number;
    byProficiency: CountBucket[];
  };
  journey: {
    experience: number;
    education: number;
    certifications: number;
  };
  latest: LatestEntry[];
  health: HealthCheck[];
}

const sum = (values: number[]): number => values.reduce((total, value) => total + value, 0);

const average = (values: number[]): number =>
  values.length === 0 ? 0 : Math.round((sum(values) / values.length) * 10) / 10;

/** Count occurrences, optionally keeping a fixed order for known keys. */
function countBy(values: string[], knownOrder: string[] = []): CountBucket[] {
  const counts = new Map<string, number>();

  for (const value of values) {
    const key = value?.trim() || 'Uncategorised';
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const ordered = knownOrder.filter((key) => counts.has(key));
  const rest = Array.from(counts.keys())
    .filter((key) => !knownOrder.includes(key))
    .sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0) || a.localeCompare(b));

  return [...ordered, ...rest].map((label) => ({ label, count: counts.get(label) ?? 0 }));
}

function latestProject(projects: Project[]): LatestEntry | null {
  if (projects.length === 0) return null;

  const [project] = [...projects].sort(
    (a, b) => toTimestamp(b.createdAt) - toTimestamp(a.createdAt) || a.title.localeCompare(b.title)
  );

  return {
    id: `project-${project.id}`,
    title: project.title,
    subtitle: getCategoryMeta(project.category).label,
    date: project.createdAt ?? undefined,
    kind: 'project',
  };
}

function latestBlog(blogs: BlogPost[]): LatestEntry | null {
  if (blogs.length === 0) return null;

  const [blog] = [...blogs].sort(
    (a, b) => toTimestamp(b.date) - toTimestamp(a.date) || a.title.localeCompare(b.title)
  );

  return {
    id: `blog-${blog.id}`,
    title: blog.title,
    subtitle: blog.readTime ? `${blog.readTime} read` : 'Blog post',
    date: blog.date,
    kind: 'blog',
  };
}

interface JourneyEntryWithType {
  item: JourneyItem;
  type: 'Experience' | 'Education' | 'Certification';
  title: string;
  subtitle: string;
}

function flattenJourney(journey: AdminCollections['journey']): JourneyEntryWithType[] {
  return [
    ...journey.experience.map((item) => ({
      item,
      type: 'Experience' as const,
      title: item.role,
      subtitle: item.company,
    })),
    ...journey.education.map((item) => ({
      item,
      type: 'Education' as const,
      title: item.degree,
      subtitle: item.institution,
    })),
    ...journey.certifications.map((item) => ({
      item,
      type: 'Certification' as const,
      title: item.name,
      subtitle: item.issuer,
    })),
  ];
}

function latestJourney(journey: AdminCollections['journey']): LatestEntry | null {
  const entries = flattenJourney(journey);
  if (entries.length === 0) return null;

  const latest = entries.reduce((best, entry) =>
    dateScore(entry.item.date) > dateScore(best.item.date) ? entry : best
  );

  return {
    id: `journey-${latest.item.id}`,
    title: latest.title,
    subtitle: `${latest.type} · ${latest.subtitle}`,
    date: latest.item.date,
    kind: 'journey',
  };
}

function buildHealthChecks(collections: AdminCollections): HealthCheck[] {
  const { projects, blogs, skills, journey } = collections;

  const check = (
    id: string,
    label: string,
    detail: string,
    offenders: unknown[]
  ): HealthCheck => ({
    id,
    label,
    detail,
    count: offenders.length,
    severity: offenders.length === 0 ? 'ok' : 'warning',
  });

  const journeyItems = flattenJourney(journey).map((entry) => entry.item);

  return [
    check(
      'project-media',
      'Projects missing a cover image',
      'The public card and detail hero need an image.',
      projects.filter((project) => !project.image)
    ),
    check(
      'project-tags',
      'Projects without tags',
      'Tags power the public filters and related projects.',
      projects.filter((project) => !project.tags || project.tags.length === 0)
    ),
    check(
      'project-slug',
      'Projects without a slug',
      'Slugs build the /projects/:slug URL of the detail page.',
      projects.filter((project) => !project.slug)
    ),
    check(
      'blog-content',
      'Blog posts without content',
      'Posts render empty until they have at least one content block.',
      blogs.filter((blog) => !blog.content || blog.content.length === 0)
    ),
    check(
      'blog-excerpt',
      'Blog posts without an excerpt',
      'The excerpt is used on the blog list and in search results.',
      blogs.filter((blog) => !blog.excerpt)
    ),
    check(
      'skill-level',
      'Skills with a non-standard proficiency',
      'Should be one of Advanced, Intermediate or Beginner.',
      skills.filter(
        (skill) => !PROFICIENCY_LEVELS.includes(skill.proficiency as (typeof PROFICIENCY_LEVELS)[number])
      )
    ),
    check(
      'journey-date',
      'Journey entries without a date',
      'Dates drive the "latest entry" defaults on the public page.',
      journeyItems.filter((item) => !item.date)
    ),
  ];
}

export function computeOverviewStats(collections: AdminCollections): OverviewStats {
  const { projects, blogs, skills, journey } = collections;

  const journeyTotal = journey.experience.length + journey.education.length + journey.certifications.length;
  const projectCategories = countBy(projects.map((project) => project.category));
  const skillCategories = countBy(skills.map((skill) => skill.category));

  const latest = [latestProject(projects), latestBlog(blogs), latestJourney(journey)].filter(
    (entry): entry is LatestEntry => entry !== null
  );

  return {
    totals: {
      records: projects.length + blogs.length + skills.length + journeyTotal,
      projects: projects.length,
      blogs: blogs.length,
      skills: skills.length,
      journey: journeyTotal,
      categories: projectCategories.length + skillCategories.length,
    },
    projects: {
      total: projects.length,
      featured: projects.filter((project) => project.featured).length,
      averageImpact: average(projects.map((project) => project.impactScore)),
      averageDifficulty: average(projects.map((project) => project.difficulty)),
      byCategory: projectCategories.map((bucket) => ({
        label: getCategoryMeta(bucket.label).label,
        count: bucket.count,
      })),
    },
    blogs: {
      total: blogs.length,
      featured: blogs.filter((blog) => blog.featured).length,
      tags: new Set(blogs.flatMap((blog) => blog.tags ?? [])).size,
      latestDate: [...blogs].sort((a, b) => toTimestamp(b.date) - toTimestamp(a.date))[0]?.date,
    },
    skills: {
      total: skills.length,
      categories: skillCategories.length,
      byProficiency: countBy(
        skills.map((skill) => skill.proficiency),
        PROFICIENCY_LEVELS
      ),
    },
    journey: {
      experience: journey.experience.length,
      education: journey.education.length,
      certifications: journey.certifications.length,
    },
    latest,
    health: buildHealthChecks(collections),
  };
}
