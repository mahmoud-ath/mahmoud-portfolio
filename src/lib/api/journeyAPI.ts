/**
 * Journey API Service
 * Client-side operations for the "My Journey" section
 * (work experience, education, certifications).
 * Talks to the Bun API server, with static JSON / bundle fallbacks.
 */

import {
  Certification,
  Education,
  Experience,
  TabType,
} from '../types/Experience_Section';
import {
  certificationsData,
  educationData,
  experienceData,
} from '../data/Experience';

const API_BASE_URL = import.meta.env.DEV ? 'http://localhost:3001/api' : '/api';

export type JourneyType = TabType;
export type JourneyItem = Experience | Education | Certification;

export interface JourneyData {
  experience: Experience[];
  education: Education[];
  certifications: Certification[];
}

export const JOURNEY_FALLBACK: JourneyData = {
  experience: experienceData,
  education: educationData,
  certifications: certificationsData,
};

/* ── Latest-entry detection ─────────────────────────────────── */

const MONTH_NAMES = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];

/**
 * Score a free-text date like "April 2025 - June 2025" or "2021 – 2024"
 * by its most recent point in time, so ranges compare by their end.
 * Returns 0 when nothing usable is found.
 */
export function dateScore(value?: string | null): number {
  if (!value) return 0;

  const text = String(value).toLowerCase();
  let best = 0;

  for (const match of text.matchAll(/(\d{4})/g)) {
    const year = Number(match[1]);
    if (year < 1900 || year > 2100) continue;

    let month = 0;

    // Month name before the year: "april 2025"
    const before = text.slice(Math.max(0, (match.index ?? 0) - 12), match.index ?? 0);
    for (let i = 0; i < MONTH_NAMES.length; i += 1) {
      if (before.includes(MONTH_NAMES[i])) month = i + 1;
    }

    // Numeric month after the year: "2025-06", "2025/6"
    if (!month) {
      const after = text.slice((match.index ?? 0) + 4, (match.index ?? 0) + 10);
      const numeric = after.match(/(\d{1,2})/);
      if (numeric) {
        const parsed = Number(numeric[1]);
        if (parsed >= 1 && parsed <= 12) month = parsed;
      }
    }

    best = Math.max(best, year * 100 + month);
  }

  return best;
}

/**
 * Id of the most recent entry (the "latest experience" / newest degree).
 * Entries with an equal score keep the stored order, so the admin's manual
 * ordering still decides between ties.
 */
export function pickLatestJourneyId<T extends { id: string; date?: string }>(
  items: T[]
): string {
  if (!Array.isArray(items) || items.length === 0) return '';

  let bestId = items[0].id;
  let bestScore = dateScore(items[0].date);

  for (const item of items.slice(1)) {
    const score = dateScore(item.date);
    if (score > bestScore) {
      bestScore = score;
      bestId = item.id;
    }
  }

  return bestId;
}

function normalizeJourney(data: any): JourneyData {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return JOURNEY_FALLBACK;

  return {
    experience: Array.isArray(data.experience) ? data.experience : [],
    education: Array.isArray(data.education) ? data.education : [],
    certifications: Array.isArray(data.certifications) ? data.certifications : [],
  };
}

async function loadJourneyFromAPI(): Promise<JourneyData> {
  try {
    const response = await fetch(`${API_BASE_URL}/journey`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    if (data && typeof data === 'object') return normalizeJourney(data);
  } catch (error) {
    console.error('Error loading journey from API:', error);
  }

  try {
    const response = await fetch('/data/journey.json');
    if (response.ok) {
      const data = await response.json();
      if (data && typeof data === 'object') return normalizeJourney(data);
    }
  } catch (fallbackError) {
    console.error('Static journey JSON fallback failed:', fallbackError);
  }

  return JOURNEY_FALLBACK;
}

export async function getJourney(): Promise<JourneyData> {
  return loadJourneyFromAPI();
}

export async function createJourneyItem<T extends JourneyItem>(
  type: JourneyType,
  item: Partial<T>
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}/journey/${type}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item),
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || `HTTP error! status: ${response.status}`);
  }

  return await response.json();
}

export async function updateJourneyItem<T extends JourneyItem>(
  type: JourneyType,
  id: string,
  updates: Partial<T>
): Promise<T> {
  const response = await fetch(
    `${API_BASE_URL}/journey/${type}/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    }
  );

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || `HTTP error! status: ${response.status}`);
  }

  return await response.json();
}

export async function deleteJourneyItem(type: JourneyType, id: string): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/journey/${type}/${encodeURIComponent(id)}`,
    { method: 'DELETE' }
  );

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || `HTTP error! status: ${response.status}`);
  }
}

/**
 * Replace the whole journey document — used for bulk import.
 */
export async function replaceJourney(data: JourneyData): Promise<JourneyData> {
  const response = await fetch(`${API_BASE_URL}/journey`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || `HTTP error! status: ${response.status}`);
  }

  const result = await response.json();
  return normalizeJourney(result?.data ?? data);
}

/**
 * Replace the whole list for one journey type — used for reordering.
 */
export async function replaceJourneyType<T extends JourneyItem>(
  type: JourneyType,
  items: T[]
): Promise<T[]> {
  const response = await fetch(`${API_BASE_URL}/journey/${type}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(items),
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || `HTTP error! status: ${response.status}`);
  }

  const result = await response.json();
  return Array.isArray(result?.data) ? result.data : items;
}

/**
 * Upload a certificate image (badge or scan).
 * Returns the public path to store in `image` or `credentialUrl`.
 */
export async function uploadCertificationImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('slug', file.name);

  const response = await fetch(`${API_BASE_URL}/upload/certification`, {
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
  getJourney,
  createJourneyItem,
  updateJourneyItem,
  deleteJourneyItem,
  replaceJourney,
  replaceJourneyType,
  uploadCertificationImage,
};
