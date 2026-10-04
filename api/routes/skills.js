/**
 * Skills Routes (Bun Server)
 * CRUD operations for the skills shown in the Skills section.
 *
 * GET    /api/skills        → list all skills
 * POST   /api/skills        → create a skill
 * PUT    /api/skills        → replace the whole list (bulk reorder / import)
 * PUT    /api/skills/:id    → update a skill
 * DELETE /api/skills/:id    → delete a skill
 */

import { json, error } from '../middleware/cors.js';
import { readSkills, writeSkills, generateNextId } from '../utils/store.js';

const DEFAULT_PROFICIENCY = 'Intermediate';

/**
 * Normalize an incoming skill payload.
 */
function normalizeSkill(input) {
  const category = String(input?.category ?? '').trim();
  const name = String(input?.name ?? '').trim();
  const proficiency = String(input?.proficiency ?? '').trim() || DEFAULT_PROFICIENCY;
  const icon = String(input?.icon ?? '').trim();

  return { category, name, proficiency, icon };
}

/**
 * GET /api/skills or GET /api/skills/:id
 */
function handleGet(path) {
  const skills = readSkills();
  const idMatch = path.match(/\/api\/skills\/(.+)/);

  if (idMatch) {
    const skill = skills.find(s => String(s.id) === idMatch[1]);
    if (!skill) return error('Skill not found', 404);
    return json(skill);
  }

  return json(skills);
}

/**
 * POST /api/skills — Create a new skill.
 */
async function handleCreate(req) {
  const all = readSkills();
  const payload = normalizeSkill(await req.json());

  if (!payload.category) return error('Skill category is required', 400);
  if (!payload.name) return error('Skill name is required', 400);

  const duplicate = all.some(
    s => String(s.name).toLowerCase() === payload.name.toLowerCase()
      && String(s.category).toLowerCase() === payload.category.toLowerCase()
  );
  if (duplicate) return error(`Skill "${payload.name}" already exists in ${payload.category}`, 400);

  const requestedId = payload.id ? String(payload.id) : '';
  const newSkill = { ...payload, id: requestedId || generateNextId(all) };

  if (all.some(s => String(s.id) === newSkill.id)) {
    return error(`Skill ID ${newSkill.id} already exists`, 400);
  }

  all.push(newSkill);

  if (!writeSkills(all)) return error('Failed to save skill');
  console.log(`✅ Created skill: ${newSkill.name} (${newSkill.category})`);
  return json(newSkill, 201);
}

/**
 * PUT /api/skills — Replace the entire skill list (order preserved).
 */
async function handleReplace(req) {
  const payload = await req.json();

  if (!Array.isArray(payload)) {
    return error('Expected an array of skills', 400);
  }

  const normalized = payload
    .map((item, index) => {
      const skill = normalizeSkill(item);
      return { ...skill, id: item?.id != null && String(item.id).trim() ? String(item.id) : String(index + 1) };
    })
    .filter(skill => skill.category && skill.name);

  if (!writeSkills(normalized)) return error('Failed to save skills');

  console.log(`✅ Replaced skill list (${normalized.length} skills)`);
  return json({ success: true, totalCount: normalized.length, data: normalized });
}

/**
 * PUT /api/skills/:id — Update an existing skill.
 */
async function handleUpdate(req, id) {
  const all = readSkills();
  const idx = all.findIndex(s => String(s.id) === id);
  if (idx === -1) return error('Skill not found', 404);

  const payload = normalizeSkill(await req.json());
  if (!payload.category) return error('Skill category is required', 400);
  if (!payload.name) return error('Skill name is required', 400);

  all[idx] = { ...all[idx], ...payload, id: all[idx].id };

  if (!writeSkills(all)) return error('Failed to update skill');
  console.log(`✅ Updated skill: ${all[idx].name}`);
  return json(all[idx]);
}

/**
 * DELETE /api/skills/:id — Delete a skill.
 */
function handleDelete(id) {
  const all = readSkills();
  const target = all.find(s => String(s.id) === id);
  if (!target) return error('Skill not found', 404);

  const filtered = all.filter(s => String(s.id) !== id);
  if (!writeSkills(filtered)) return error('Failed to delete skill');

  console.log(`🗑️  Deleted skill: ${target.name}`);
  return json({ message: 'Skill deleted successfully' });
}

/**
 * Route skill requests to the correct handler.
 * Returns null if the path doesn't match.
 */
export async function handleSkillRoute(req, path) {
  const idMatch = path.match(/\/api\/skills\/(.+)/);
  const id = idMatch ? idMatch[1] : null;

  if (req.method === 'GET' && path.startsWith('/api/skills')) {
    return handleGet(path);
  }

  if (req.method === 'POST' && path === '/api/skills') {
    return handleCreate(req);
  }

  if (req.method === 'PUT' && path === '/api/skills') {
    return handleReplace(req);
  }

  if (req.method === 'PUT' && id) {
    return handleUpdate(req, id);
  }

  if (req.method === 'DELETE' && id) {
    return handleDelete(id);
  }

  return null;
}
