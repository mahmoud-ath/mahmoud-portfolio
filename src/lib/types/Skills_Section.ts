/**
 * Skills Section Types - Single Source of Truth
 */

export type Proficiency = 'Advanced' | 'Intermediate' | 'Beginner';

export interface SkillItem {
  id: string;
  category: string;
  name: string;
  proficiency: string;
  /**
   * Optional icon override. Either an Iconify URL
   * (https://api.iconify.design/devicon/python.svg) or a local path
   * (/Skills/logos/python.svg). When empty, the icon is resolved from the
   * skill name via `getColoredIcon()` in src/lib/utils/iconify.ts.
   */
  icon?: string;
}

export const PROFICIENCY_LEVELS: Proficiency[] = ['Advanced', 'Intermediate', 'Beginner'];

/** Default categories offered in the admin skill editor. */
export const SKILL_CATEGORIES = [
  'Programming Languages',
  'Frontend',
  'Backend',
  'Databases',
  'Data & AI',
  'Data Engineering',
  'DevOps & Tools',
  'BI & Visualization',
  'Graphic Design',
  'video Editing',
];

/**
 * How source categories are grouped on the public Skills section.
 * Categories that are not listed here are appended as their own group,
 * so new categories added from the admin panel show up automatically.
 */
export const MERGED_CATEGORIES: Record<string, string[]> = {
  'Programming Languages & Frameworks': ['Programming Languages','Frontend', 'Backend'],
  // 'Frameworks & Technologies': ['Frontend', 'Backend'],
  Databases: ['Databases'],
  'AI Engineering': ['Data & AI'],
  'Data Engineering': [ 'Data Engineering', ],
  'Cloud & DevOps': ['DevOps & Tools'],
  'BI & Visualization': ['BI & Visualization',],
  'Creative Skills': ['Graphic Design', 'video Editing'],
};

export interface MergedSkillCategory {
  name: string;
  skills: { name: string; proficiency: string; icon?: string }[];
}

/**
 * Group a flat skill list into the merged categories used by the UI.
 */
export function groupSkills(items: SkillItem[]): MergedSkillCategory[] {
  const remaining = [...items];
  const result: MergedSkillCategory[] = [];

  const collect = (sourceKeys: string[]) => {
    const skills: MergedSkillCategory['skills'] = [];

    for (const key of sourceKeys) {
      for (let i = 0; i < remaining.length; i += 1) {
        if (remaining[i].category === key) {
          skills.push({
            name: remaining[i].name,
            proficiency: remaining[i].proficiency,
            icon: remaining[i].icon,
          });
          remaining.splice(i, 1);
          i -= 1;
        }
      }
    }

    return skills;
  };

  for (const [mergedName, sourceKeys] of Object.entries(MERGED_CATEGORIES)) {
    const skills = collect(sourceKeys);
    if (skills.length > 0) result.push({ name: mergedName, skills });
  }

  // Any category not covered by MERGED_CATEGORIES becomes its own group (data order).
  for (const item of remaining) {
    const existing = result.find(group => group.name === item.category);
    const entry = { name: item.name, proficiency: item.proficiency, icon: item.icon };

    if (existing) {
      existing.skills.push(entry);
    } else {
      result.push({ name: item.category, skills: [entry] });
    }
  }

  return result;
}
