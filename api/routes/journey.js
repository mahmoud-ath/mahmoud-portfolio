/**
 * Journey Routes (Bun Server)
 * CRUD operations for the "My Journey" section data
 * (work experience, education, certifications).
 *
 * GET    /api/journey                → { experience, education, certifications }
 * PUT    /api/journey                → replace the whole journey document
 * GET    /api/journey/:type          → array for one type
 * POST   /api/journey/:type          → create an item
 * PUT    /api/journey/:type          → replace the array for one type
 * PUT    /api/journey/:type/:id      → update an item
 * DELETE /api/journey/:type/:id      → delete an item
 */

import { json, error } from '../middleware/cors.js';
import { readJourney, writeJourney, isJourneyType, generateNextPrefixedId } from '../utils/store.js';

const ID_PREFIX = {
  experience: 'exp',
  education: 'edu',
  certifications: 'cert',
};

const LABELS = {
  experience: 'Experience',
  education: 'Education',
  certifications: 'Certification',
};

const SINGULAR = {
  experience: 'experience',
  education: 'education entry',
  certifications: 'certification',
};

/* ── Normalizers ── */

const asText = (value) => String(value ?? '').trim();

const asTextArray = (value) => {
  if (Array.isArray(value)) return value.map(asText).filter(Boolean);
  if (typeof value === 'string') {
    return value
      .split(/[,\n]/)
      .map(part => part.trim())
      .filter(Boolean);
  }
  return [];
};

function normalizeItem(type, input) {
  if (type === 'experience') {
    return {
      company: asText(input?.company),
      role: asText(input?.role),
      date: asText(input?.date),
      location: asText(input?.location),
      description: asText(input?.description),
      skills: asTextArray(input?.skills),
    };
  }

  if (type === 'education') {
    const status = asText(input?.status) === 'in-progress' ? 'in-progress' : 'completed';
    return {
      degree: asText(input?.degree),
      field: asText(input?.field),
      institution: asText(input?.institution),
      location: asText(input?.location),
      date: asText(input?.date),
      status,
      description: asText(input?.description),
      focusAreas: asTextArray(input?.focusAreas),
    };
  }

  // certifications
  const status = ['active', 'expired', 'in-progress'].includes(asText(input?.status))
    ? asText(input?.status)
    : 'active';

  const rawCredential = input?.credentialUrl;
  const credentialUrl = asTextArray(rawCredential);

  return {
    name: asText(input?.name),
    issuer: asText(input?.issuer),
    date: asText(input?.date),
    status,
    description: asText(input?.description),
    credentialUrl,
    credentialId: asText(input?.credentialId),
    skills: asTextArray(input?.skills),
    image: asText(input?.image),
  };
}

/**
 * Validate a normalized item and return an error message when invalid.
 */
function validateItem(type, item) {
  if (type === 'experience') {
    if (!item.company) return 'Company is required';
    if (!item.role) return 'Role is required';
  }

  if (type === 'education') {
    if (!item.degree) return 'Degree is required';
    if (!item.field) return 'Field of study is required';
    if (!item.institution) return 'Institution is required';
  }

  if (type === 'certifications' && !item.name) {
    return 'Certification name is required';
  }

  return null;
}

/* ── Handlers ── */

/**
 * GET /api/journey or GET /api/journey/:type
 */
function handleGet(type) {
  const journey = readJourney();
  if (!type) return json(journey);
  return json(journey[type]);
}

/**
 * PUT /api/journey — Replace the whole journey document.
 */
async function handleReplaceAll(req) {
  const payload = await req.json();

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return error('Expected a journey object with experience, education and certifications arrays', 400);
  }

  const next = {
    experience: Array.isArray(payload.experience) ? payload.experience : [],
    education: Array.isArray(payload.education) ? payload.education : [],
    certifications: Array.isArray(payload.certifications) ? payload.certifications : [],
  };

  if (!writeJourney(next)) return error('Failed to save journey data');

  const total = next.experience.length + next.education.length + next.certifications.length;
  console.log(`✅ Replaced journey data (${total} entries)`);
  return json({ success: true, totalCount: total, data: next });
}

/**
 * PUT /api/journey/:type — Replace the whole array for one type (bulk reorder / import).
 */
async function handleReplaceType(req, type) {
  const payload = await req.json();

  if (!Array.isArray(payload)) {
    return error(`Expected an array of ${type} items`, 400);
  }

  const journey = readJourney();
  const prefix = ID_PREFIX[type];

  journey[type] = payload
    .map((item, index) => {
      const normalized = normalizeItem(type, item);
      return { ...normalized, id: asText(item?.id) || `${prefix}-${index + 1}` };
    })
    .filter(item => !validateItem(type, item));

  if (!writeJourney(journey)) return error('Failed to save journey data');

  console.log(`✅ Replaced ${type} list (${journey[type].length} entries)`);
  return json({ success: true, totalCount: journey[type].length, data: journey[type] });
}

/**
 * POST /api/journey/:type — Create an item.
 */
async function handleCreate(req, type) {
  const journey = readJourney();
  const payload = await req.json().catch(() => null);

  const item = normalizeItem(type, payload);
  const validationError = validateItem(type, item);
  if (validationError) return error(validationError, 400);

  const prefix = ID_PREFIX[type];
  const requestedId = asText(payload?.id);

  item.id = requestedId || generateNextPrefixedId(journey[type], prefix);

  if (journey[type].some(entry => String(entry.id) === item.id)) {
    return error(`${LABELS[type]} ID ${item.id} already exists`, 400);
  }

  journey[type].push(item);

  if (!writeJourney(journey)) return error('Failed to save journey data');
  console.log(`✅ Created ${SINGULAR[type]}: ${item.name || item.company || item.degree} (ID: ${item.id})`);
  return json(item, 201);
}

/**
 * PUT /api/journey/:type/:id — Update an item.
 */
async function handleUpdate(req, type, id) {
  const journey = readJourney();
  const idx = journey[type].findIndex(entry => String(entry.id) === id);
  if (idx === -1) return error(`${LABELS[type]} not found`, 404);

  const payload = await req.json().catch(() => null);
  const item = normalizeItem(type, payload);
  const validationError = validateItem(type, item);
  if (validationError) return error(validationError, 400);

  journey[type][idx] = { ...journey[type][idx], ...item, id: journey[type][idx].id };

  if (!writeJourney(journey)) return error('Failed to save journey data');
  console.log(`✅ Updated ${SINGULAR[type]}: ${journey[type][idx].name || journey[type][idx].company || journey[type][idx].degree}`);
  return json(journey[type][idx]);
}

/**
 * DELETE /api/journey/:type/:id — Delete an item.
 */
function handleDelete(type, id) {
  const journey = readJourney();
  const target = journey[type].find(entry => String(entry.id) === id);
  if (!target) return error(`${LABELS[type]} not found`, 404);

  journey[type] = journey[type].filter(entry => String(entry.id) !== id);

  if (!writeJourney(journey)) return error('Failed to save journey data');
  console.log(`🗑️  Deleted ${SINGULAR[type]}: ${target.name || target.company || target.degree}`);
  return json({ message: `${LABELS[type]} deleted successfully` });
}

/**
 * Route journey requests to the correct handler.
 * Returns null if the path doesn't match.
 */
export async function handleJourneyRoute(req, path) {
  if (!path.startsWith('/api/journey')) return null;

  const rest = path.replace('/api/journey', '').replace(/^\//, '');
  const [rawType, rawId] = rest ? rest.split('/') : [];
  const type = rawType || null;

  if (type && !isJourneyType(type)) {
    return error(`Unknown journey type "${type}"`, 404);
  }

  if (req.method === 'GET') {
    return handleGet(type);
  }

  if (req.method === 'PUT' && !type) {
    return handleReplaceAll(req);
  }

  if (req.method === 'PUT' && type && !rawId) {
    return handleReplaceType(req, type);
  }

  if (req.method === 'POST' && type) {
    return handleCreate(req, type);
  }

  if (req.method === 'PUT' && type && rawId) {
    return handleUpdate(req, type, decodeURIComponent(rawId));
  }

  if (req.method === 'DELETE' && type && rawId) {
    return handleDelete(type, decodeURIComponent(rawId));
  }

  return error('Method not allowed for journey route', 405);
}
