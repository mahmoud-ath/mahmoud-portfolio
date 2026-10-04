// process to add new skill
// 1.add category in skills.tsx : const categoryOrder
// 2.go to dat/skill.ts add your skills 
// 3.go to utils/iconify.ts to add icons of the skills 

import { SkillItem } from '../types/Skills_Section';

// Skills with proficiency levels
export const SKILLS_BY_CATEGORY_WITH_PROFICIENCY = {
  'Programming Languages': [
    { name: 'Python', proficiency: 'Advanced' },
    { name: 'JavaScript', proficiency: 'Intermediate' },
    { name: 'TypeScript', proficiency: 'Intermediate' },
    { name: 'C++', proficiency: 'Intermediate' },
    { name: 'C', proficiency: 'Advanced' }
  ],
  'Frontend': [
    { name: 'React', proficiency: 'Advanced' },
    { name: 'Next.js', proficiency: 'Advanced' },
    { name: 'Tailwind CSS', proficiency: 'Advanced' },
    { name: 'Framer Motion', proficiency: 'Intermediate' }
  ],
  'Backend': [
    // { name: 'Node.js', proficiency: 'Advanced' },
    { name: 'Django', proficiency: 'Advanced' },
    { name: 'FastAPI', proficiency: 'Intermediate' },
    // { name: 'Express.js', proficiency: 'Advanced' }
  ],
  'Databases': [
    { name: 'PostgreSQL', proficiency: 'Advanced' },
    // { name: 'MongoDB', proficiency: 'Intermediate' },
    { name: 'Redis', proficiency: 'Intermediate' },
    { name: 'mysql', proficiency: 'Intermediate' },
  ],
  'Data & AI': [
    { name: 'Machine Learning', proficiency: 'Advanced' },
    // { name: 'TensorFlow', proficiency: 'Intermediate' },
    { name: 'Pandas', proficiency: 'Advanced' },
    { name: 'NumPy', proficiency: 'Advanced' },
    { name: 'Scikit-learn', proficiency: 'Advanced' }
  ],
  'DevOps & Tools': [
    { name: 'Docker', proficiency: 'Intermediate' },
    { name: 'Git', proficiency: 'Advanced' },
    { name: 'GitHub', proficiency: 'Advanced' },
    // { name: 'AWS', proficiency: 'Intermediate' },
    { name: 'Linux', proficiency: 'Advanced' },
    { name: 'VS Code', proficiency: 'Advanced' }
  ],
    'Graphic Design': [
    { name: 'Adobe Photoshop', proficiency: 'Intermediate' },
    { name: 'Adobe Illustrator', proficiency: 'Intermediate' },
    { name: 'Figma', proficiency: 'Intermediate' },
     { name: 'canva', proficiency: 'expert' }
    ],
    'video Editing': [
    { name: 'Adobe Premiere Pro', proficiency: 'Intermediate' },
    { name: 'adobe after effect', proficiency: 'Beginner' },
    { name: 'DaVinci Resolve', proficiency: 'Beginner' },
    ]
};

/**
 * Flattened fallback used when `public/data/skills.json` cannot be loaded
 * (e.g. the Bun API is not running and the static JSON is unavailable).
 */
export const FALLBACK_SKILLS: SkillItem[] = Object.entries(
  SKILLS_BY_CATEGORY_WITH_PROFICIENCY
).flatMap(([category, skills], categoryIndex) =>
  skills.map((skill, skillIndex) => ({
    id: `${categoryIndex + 1}-${skillIndex + 1}`,
    category,
    name: skill.name,
    proficiency: skill.proficiency,
  }))
);

