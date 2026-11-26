/**
 * Upload Routes
 * Handles file uploads for projects, blogs, skill icons and certifications.
 */

import { join, extname } from 'path';
import { existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { json, error } from '../middleware/cors.js';
import { createProjectDirectories, saveUploadedFile, saveUploadedImage, convertImageToWebp, ensureDir } from '../utils/fileHelpers.js';
import { readProjects, readBlogs, writeProjects, writeBlogs, readSkills, writeSkills, readJourney, writeJourney } from '../utils/store.js';

const __dirname = join(fileURLToPath(import.meta.url), '..', '..', '..');

/** Largest accepted project document (PDF, deck, dataset). */
const MAX_DOCUMENT_BYTES = 64 * 1024 * 1024; // 64 MB

/**
 * Parse a multipart body without throwing.
 * A truncated or aborted body used to bubble up as an unhandled DOMException
 * (`AbortError: The connection was closed`), which the client only saw as a
 * proxy error. Returning null lets the caller answer with a real message.
 */
async function readFormData(req) {
  try {
    return await req.formData();
  } catch (err) {
    console.error('Multipart parse failed:', err?.message || err);
    return null;
  }
}

const UPLOAD_READ_ERROR =
  'The upload was interrupted before the file could be read. Large files need more time — check your connection and try again.';

/**
 * POST /api/upload — Upload a project file (image, doc, etc.)
 */
async function handleProjectUpload(req) {
  const formData = await readFormData(req);
  if (!formData) return error(UPLOAD_READ_ERROR, 408);

  const file = formData.get('file');
  const projectId = formData.get('projectId') || 'temp';
  const slug = formData.get('slug') || 'new-project';
  const fileType = formData.get('fileType') || 'image';

  if (!file) {
    return error('No file provided', 400);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const isImageUpload = fileType === 'image' || fileType === 'gallery' || file.type?.startsWith('image/');

  if (!isImageUpload && buffer.byteLength > MAX_DOCUMENT_BYTES) {
    return error('This document is larger than 64 MB. Please compress it or upload it in smaller parts.', 413);
  }

  createProjectDirectories(projectId, slug);

  const savedPath = isImageUpload
    ? await saveUploadedImage(buffer, file.name, projectId, slug, fileType)
    : saveUploadedFile(buffer, file.name, projectId, slug, fileType);

  const sizeMb = (buffer.byteLength / (1024 * 1024)).toFixed(1);
  console.log(`✅ Uploaded ${fileType}: ${file.name} (${sizeMb} MB) → ${savedPath}`);
  return json({ success: true, filePath: savedPath, fileName: file.name, bytes: buffer.byteLength });
}

/**
 * POST /api/upload/blog — Upload a blog cover image.
 */
async function handleBlogUpload(req) {
  const formData = await readFormData(req);
  if (!formData) return error(UPLOAD_READ_ERROR, 408);

  const file = formData.get('file');
  const slug = formData.get('slug') || 'new-post';

  if (!file) {
    return error('No file provided', 400);
  }

  const blogDir = join(__dirname, 'public', 'blog');
  ensureDir(blogDir);

  const fileName = `${slug}.webp`;
  const filePath = join(blogDir, fileName);
  const buffer = Buffer.from(await file.arrayBuffer());
  const webpBuffer = await convertImageToWebp(buffer);

  const { writeFileSync } = await import('fs');
  writeFileSync(filePath, webpBuffer);

  console.log(`✅ Uploaded blog image: ${fileName}`);
  return json({ success: true, filePath: `/blog/${fileName}`, fileName });
}

/** Largest accepted skill icon size. */
const MAX_ICON_BYTES = 1024 * 1024; // 1 MB

/** Largest accepted blog document (paper, deck, dataset). */
const MAX_BLOG_DOCUMENT_BYTES = 32 * 1024 * 1024; // 32 MB

/** Extensions accepted for a blog document attachment. */
const BLOG_DOCUMENT_EXTENSIONS = new Set([
  '.pdf',
  '.doc',
  '.docx',
  '.ppt',
  '.pptx',
  '.xls',
  '.xlsx',
  '.csv',
  '.md',
  '.txt',
  '.ipynb',
]);

/**
 * POST /api/upload/blog-document — Upload the document attached to a blog post.
 * Stored as `public/blog/documents/{slug}{ext}` so a re-upload replaces it.
 */
async function handleBlogDocumentUpload(req) {
  const formData = await readFormData(req);
  if (!formData) return error(UPLOAD_READ_ERROR, 408);

  const file = formData.get('file');
  const slug = slugifyIconName(formData.get('slug') || 'new-post');

  if (!file) {
    return error('No file provided', 400);
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  if (buffer.byteLength > MAX_BLOG_DOCUMENT_BYTES) {
    return error('This document is larger than 32 MB. Please compress it and try again.', 413);
  }

  const extension = extname(String(file.name || '')).toLowerCase().replace(/[^a-z0-9.]/g, '');

  if (!BLOG_DOCUMENT_EXTENSIONS.has(extension)) {
    return error(
      'Unsupported document type. Use PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX, CSV, MD, TXT or IPYNB.',
      400
    );
  }

  const docsDir = join(__dirname, 'public', 'blog', 'documents');
  ensureDir(docsDir);

  const { writeFileSync } = await import('fs');
  const fileName = `${slug}${extension}`;
  writeFileSync(join(docsDir, fileName), buffer);

  const sizeMb = (buffer.byteLength / (1024 * 1024)).toFixed(2);
  console.log(`✅ Uploaded blog document: ${fileName} (${sizeMb} MB)`);

  return json({
    success: true,
    filePath: `/blog/documents/${fileName}`,
    fileName: file.name || fileName,
    storedName: fileName,
    bytes: buffer.byteLength,
  });
}

/** Turn an uploaded file name into a safe slug (e.g. "React Logo.svg" → "react-logo"). */
function slugifyIconName(fileName) {
  return (
    String(fileName)
      .replace(/\.[^.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'icon'
  );
}

/**
 * Harden an uploaded SVG before it is written to disk.
 * Icons are served from the site origin, so scripting surfaces are stripped
 * to avoid stored XSS through the admin upload flow.
 */
function sanitizeSvg(svg) {
  return svg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*"[^"]*"/gi, '')
    .replace(/\son[a-z]+\s*=\s*'[^']*'/gi, '')
    .replace(/(href|xlink:href)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '');
}

/**
 * POST /api/upload/skill-icon — Upload an icon for a skill.
 * SVGs are stored as-is under public/Skills/logos/; raster images are
 * converted to .webp in the same folder.
 */
async function handleSkillIconUpload(req) {
  const formData = await readFormData(req);
  if (!formData) return error(UPLOAD_READ_ERROR, 408);

  const file = formData.get('file');

  if (!file) {
    return error('No file provided', 400);
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  if (buffer.byteLength > MAX_ICON_BYTES) {
    return error('Icon file is too large (max 1 MB)', 400);
  }

  const lowerName = String(file.name || '').toLowerCase();
  const isSvg = file.type === 'image/svg+xml' || lowerName.endsWith('.svg');
  const isRaster = file.type?.startsWith('image/') || /\.(png|jpe?g|webp|gif|avif)$/.test(lowerName);

  if (!isSvg && !isRaster) {
    return error('Icon must be an .svg or an image file (.png, .jpg, .webp)', 400);
  }

  const logosDir = join(__dirname, 'public', 'Skills', 'logos');
  ensureDir(logosDir);

  const { writeFileSync } = await import('fs');
  const baseName = slugifyIconName(file.name);

  let fileName;

  if (isSvg) {
    fileName = `${baseName}.svg`;
    writeFileSync(join(logosDir, fileName), sanitizeSvg(buffer.toString('utf-8')), 'utf-8');
  } else {
    fileName = `${baseName}.webp`;
    writeFileSync(join(logosDir, fileName), await convertImageToWebp(buffer));
  }

  console.log(`✅ Uploaded skill icon: ${fileName}`);
  return json({ success: true, filePath: `/Skills/logos/${fileName}`, fileName });
}

/**
 * POST /api/upload/certification — Upload a certificate image (badge or scan).
 * Stored as .webp under public/Experience/certifications/.
 */
async function handleCertificationUpload(req) {
  const formData = await readFormData(req);
  if (!formData) return error(UPLOAD_READ_ERROR, 408);

  const file = formData.get('file');
  const nameHint = formData.get('slug');

  if (!file) {
    return error('No file provided', 400);
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  if (buffer.byteLength > MAX_ICON_BYTES * 8) {
    return error('Image is too large (max 8 MB)', 400);
  }

  const lowerName = String(file.name || '').toLowerCase();
  const isImage = file.type?.startsWith('image/') || /\.(png|jpe?g|webp|gif|avif|bmp|tiff?)$/.test(lowerName);

  if (!isImage) {
    return error('Certificate image must be an image file (.png, .jpg, .webp)', 400);
  }

  const certDir = join(__dirname, 'public', 'Experience', 'certifications');
  ensureDir(certDir);

  const { writeFileSync } = await import('fs');
  const baseName = slugifyIconName(nameHint || file.name);

  // Avoid overwriting an existing certificate image.
  let fileName = `${baseName}.webp`;
  let counter = 2;
  while (existsSync(join(certDir, fileName))) {
    fileName = `${baseName}-${counter}.webp`;
    counter += 1;
  }

  writeFileSync(join(certDir, fileName), await convertImageToWebp(buffer));

  console.log(`✅ Uploaded certificate image: ${fileName}`);
  return json({ success: true, filePath: `/Experience/certifications/${fileName}`, fileName });
}

/**
 * POST /api/import/json — Import projects, blogs, skills or journey data from a JSON file.
 */
async function handleJsonImport(req) {
  const formData = await readFormData(req);
  if (!formData) return error(UPLOAD_READ_ERROR, 408);

  const file = formData.get('file');
  const target = String(formData.get('target') || 'projects');

  if (!file) {
    return error('No file provided', 400);
  }

  let parsed;
  try {
    parsed = JSON.parse(await file.text());
  } catch {
    return error('Invalid JSON file', 400);
  }

  /* ── Journey accepts an object with typed arrays (or a bare array = experience) ── */
  if (target === 'journey') {
    const incoming = Array.isArray(parsed) ? { experience: parsed } : parsed;

    if (!incoming || typeof incoming !== 'object') {
      return error('Journey JSON must be an object with experience, education and certifications arrays', 400);
    }

    const current = readJourney();
    const mergeList = (existing, additions) => {
      if (!Array.isArray(additions)) return existing;

      const byId = new Map(existing.map(item => [String(item.id), item]));

      for (const item of additions) {
        const id = item?.id != null && String(item.id).trim() ? String(item.id) : '';

        if (!id) {
          byId.set(`imported-${byId.size + 1}`, item);
          continue;
        }

        byId.set(id, { ...(byId.get(id) || {}), ...item, id });
      }

      return Array.from(byId.values());
    };

    const merged = {
      experience: mergeList(current.experience, incoming.experience),
      education: mergeList(current.education, incoming.education),
      certifications: mergeList(current.certifications, incoming.certifications),
    };

    if (!writeJourney(merged)) {
      return error('Failed to import journey JSON', 500);
    }

    const importedCount = (incoming.experience?.length || 0)
      + (incoming.education?.length || 0)
      + (incoming.certifications?.length || 0);

    console.log(`✅ Imported ${importedCount} journey entries`);
    return json({ success: true, target: 'journey', importedCount });
  }

  const records = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.projects)
      ? parsed.projects
      : Array.isArray(parsed?.blogs)
        ? parsed.blogs
        : Array.isArray(parsed?.skills)
          ? parsed.skills
          : parsed && typeof parsed === 'object'
            ? [parsed]
            : null;

  if (!records) {
    return error('JSON must contain an array of items, or a projects/blogs/skills array property', 400);
  }

  const mergeById = (existing, incoming) => {
    const byId = new Map(existing.map(item => [String(item.id), item]));

    for (const item of incoming) {
      const id = item?.id != null ? String(item.id) : '';

      if (!id) {
        byId.set(String(byId.size + 1), item);
        continue;
      }

      byId.set(id, { ...(byId.get(id) || {}), ...item, id });
    }

    return Array.from(byId.values());
  };

  if (target === 'projects') {
    const mergedProjects = mergeById(readProjects(), records);

    if (!writeProjects(mergedProjects)) {
      return error('Failed to import projects JSON', 500);
    }

    console.log(`✅ Imported ${records.length} projects into existing project data`);
    return json({ success: true, target: 'projects', importedCount: records.length, totalCount: mergedProjects.length });
  }

  if (target === 'blogs') {
    const mergedBlogs = mergeById(readBlogs(), records);

    if (!writeBlogs(mergedBlogs)) {
      return error('Failed to import blogs JSON', 500);
    }

    console.log(`✅ Imported ${records.length} blogs into existing blog data`);
    return json({ success: true, target: 'blogs', importedCount: records.length, totalCount: mergedBlogs.length });
  }

  if (target === 'skills') {
    const mergedSkills = mergeById(readSkills(), records);

    if (!writeSkills(mergedSkills)) {
      return error('Failed to import skills JSON', 500);
    }

    console.log(`✅ Imported ${records.length} skills into existing skill data`);
    return json({ success: true, target: 'skills', importedCount: records.length, totalCount: mergedSkills.length });
  }

  return error('Invalid import target', 400);
}

/**
 * POST /api/create-project-folders — Create folder structure for a project.
 */
async function handleCreateFolders(req) {
  const { projectId, slug } = await req.json();

  if (!projectId || !slug) {
    return error('Project ID and slug are required', 400);
  }

  createProjectDirectories(projectId, slug);
  const folderName = `${projectId}.${slug}`;

  console.log(`✅ Created project directories: ${folderName}`);
  return json({ success: true, projectPath: `/Projects/${folderName}` });
}

/**
 * Route upload requests to the correct handler based on path.
 */
export async function handleUploadRoute(req, path) {
  if (req.method === 'POST' && path === '/api/upload') {
    return handleProjectUpload(req);
  }

  if (req.method === 'POST' && path === '/api/upload/blog') {
    return handleBlogUpload(req);
  }

  if (req.method === 'POST' && path === '/api/upload/blog-document') {
    return handleBlogDocumentUpload(req);
  }

  if (req.method === 'POST' && path === '/api/upload/skill-icon') {
    return handleSkillIconUpload(req);
  }

  if (req.method === 'POST' && path === '/api/upload/certification') {
    return handleCertificationUpload(req);
  }

  if (req.method === 'POST' && path === '/api/create-project-folders') {
    return handleCreateFolders(req);
  }

  if (req.method === 'POST' && path === '/api/import/json') {
    return handleJsonImport(req);
  }

  return null; // not an upload route
}
