/**
 * JSON File Store
 * Generic read/write helpers for the project's JSON data files.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DATA_DIR = join(__dirname, '..', '..', 'public', 'data');

/* ── Generic helpers ── */

function resolvePath(filename) {
  return join(DATA_DIR, filename);
}

export function readJSON(filename) {
  try {
    const filePath = resolvePath(filename);
    if (!existsSync(filePath)) return [];
    return JSON.parse(readFileSync(filePath, 'utf-8'));
  } catch (err) {
    console.error(`Error reading ${filename}:`, err);
    return [];
  }
}

export function writeJSON(filename, data) {
  try {
    const dir = DATA_DIR;
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    writeFileSync(resolvePath(filename), JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error(`Error writing ${filename}:`, err);
    return false;
  }
}

/* ── Domain-specific aliases ── */

export function readProjects() {
  return readJSON('projects.json');
}

export function writeProjects(projects) {
  return writeJSON('projects.json', projects);
}

export function readBlogs() {
  return readJSON('blogs.json');
}

export function writeBlogs(blogs) {
  return writeJSON('blogs.json', blogs);
}

export function readSkills() {
  return readJSON('skills.json');
}

export function writeSkills(skills) {
  return writeJSON('skills.json', skills);
}

/* ── Journey (experience / education / certifications) ── */

const JOURNEY_TYPES = ['experience', 'education', 'certifications'];
const EMPTY_JOURNEY = { experience: [], education: [], certifications: [] };

export function isJourneyType(type) {
  return JOURNEY_TYPES.includes(type);
}

export function readJourney() {
  const data = readJSON('journey.json');

  if (Array.isArray(data)) return { ...EMPTY_JOURNEY, experience: data };
  if (!data || typeof data !== 'object') return { ...EMPTY_JOURNEY };

  return {
    experience: Array.isArray(data.experience) ? data.experience : [],
    education: Array.isArray(data.education) ? data.education : [],
    certifications: Array.isArray(data.certifications) ? data.certifications : [],
  };
}

export function writeJourney(journey) {
  const normalized = {
    experience: Array.isArray(journey?.experience) ? journey.experience : [],
    education: Array.isArray(journey?.education) ? journey.education : [],
    certifications: Array.isArray(journey?.certifications) ? journey.certifications : [],
  };

  return writeJSON('journey.json', normalized);
}

/**
 * Generate the next id for a namespaced collection (e.g. exp-7, edu-3, cert-2).
 */
export function generateNextPrefixedId(items, prefix) {
  const pattern = new RegExp(`^${prefix}-(\\d+)$`);
  const maxId = items.reduce((max, item) => {
    const match = pattern.exec(String(item?.id ?? ''));
    return match ? Math.max(max, parseInt(match[1], 10)) : max;
  }, 0);

  return `${prefix}-${maxId + 1}`;
}

/* ── ID generation ── */

export function generateNextId(items) {
  const maxId = items.reduce((max, item) => {
    const num = parseInt(item.id, 10);
    return isNaN(num) ? max : Math.max(max, num);
  }, 0);
  return (maxId + 1).toString();
}
