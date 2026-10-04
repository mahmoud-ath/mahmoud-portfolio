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
