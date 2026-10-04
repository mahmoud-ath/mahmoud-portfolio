/**
 * Skills API Service
 * Client-side operations for managing the Skills section content.
 * Talks to the Bun API server, with static JSON / bundle fallbacks.
 */

import { SkillItem } from '../types/Skills_Section';
import { FALLBACK_SKILLS } from '../data/skills';

const API_BASE_URL = import.meta.env.DEV ? 'http://localhost:3001/api' : '/api';

/**
 * Load skills via the API, falling back to the static JSON file
 * and finally to the bundled defaults.
 */
async function loadSkillsFromAPI(): Promise<SkillItem[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/skills`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    if (Array.isArray(data)) return data;
  } catch (error) {
    console.error('Error loading skills from API:', error);
  }

  try {
    const response = await fetch('/data/skills.json');
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data)) return data;
    }
  } catch (fallbackError) {
    console.error('Static skills JSON fallback failed:', fallbackError);
  }

  return FALLBACK_SKILLS;
}

export async function getAllSkills(): Promise<SkillItem[]> {
  return loadSkillsFromAPI();
}

export async function createSkill(skillData: Omit<SkillItem, 'id'>): Promise<SkillItem> {
  const response = await fetch(`${API_BASE_URL}/skills`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(skillData),
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || `HTTP error! status: ${response.status}`);
  }

  return await response.json();
}

export async function updateSkill(id: string, updates: Partial<SkillItem>): Promise<SkillItem> {
  const response = await fetch(`${API_BASE_URL}/skills/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || `HTTP error! status: ${response.status}`);
  }

  return await response.json();
}

export async function deleteSkill(id: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/skills/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || `HTTP error! status: ${response.status}`);
  }
}

/**
 * Replace the whole skill list — used for reordering (drag up/down).
 */
export async function replaceSkills(skills: SkillItem[]): Promise<SkillItem[]> {
  const response = await fetch(`${API_BASE_URL}/skills`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(skills),
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || `HTTP error! status: ${response.status}`);
  }

  const result = await response.json();
  return result?.data ?? skills;
}

/**
 * Upload an icon (SVG or image) for a skill.
 * Returns the public path to store in the skill's `icon` field.
 */
export async function uploadSkillIcon(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/upload/skill-icon`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || `HTTP error! status: ${response.status}`);
  }

  const result = await response.json();
  return result.filePath as string;
}

export default {
  getAllSkills,
  createSkill,
  updateSkill,
  deleteSkill,
  replaceSkills,
  uploadSkillIcon,
};
