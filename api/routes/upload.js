/**
 * Upload Routes
 * Handles file uploads for projects and blogs.
 */

import { join } from 'path';
import { fileURLToPath } from 'url';
import { json, error } from '../middleware/cors.js';
import { createProjectDirectories, saveUploadedFile, saveUploadedImage, convertImageToWebp, ensureDir } from '../utils/fileHelpers.js';
import { readProjects, readBlogs, writeProjects, writeBlogs } from '../utils/store.js';

const __dirname = join(fileURLToPath(import.meta.url), '..', '..', '..');

/**
 * POST /api/upload — Upload a project file (image, doc, etc.)
 */
async function handleProjectUpload(req) {
  const formData = await req.formData();
  const file = formData.get('file');
  const projectId = formData.get('projectId') || 'temp';
  const slug = formData.get('slug') || 'new-project';
  const fileType = formData.get('fileType') || 'image';

  if (!file) {
    return error('No file provided', 400);
  }

  createProjectDirectories(projectId, slug);

  const buffer = Buffer.from(await file.arrayBuffer());
  const isImageUpload = fileType === 'image' || fileType === 'gallery' || file.type?.startsWith('image/');
  const savedPath = isImageUpload
    ? await saveUploadedImage(buffer, file.name, projectId, slug, fileType)
    : saveUploadedFile(buffer, file.name, projectId, slug, fileType);

  console.log(`✅ Uploaded ${fileType}: ${file.name} → ${savedPath}`);
  return json({ success: true, filePath: savedPath, fileName: file.name });
}

/**
 * POST /api/upload/blog — Upload a blog cover image.
 */
async function handleBlogUpload(req) {
  const formData = await req.formData();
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

/**
 * POST /api/import/json — Import projects or blogs data from a JSON file.
 */
async function handleJsonImport(req) {
  const formData = await req.formData();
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

  const records = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.projects)
      ? parsed.projects
      : Array.isArray(parsed?.blogs)
        ? parsed.blogs
        : parsed && typeof parsed === 'object'
          ? [parsed]
          : null;

  if (!records) {
    return error('JSON must contain an array of items, or a projects/blogs array property', 400);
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

  if (req.method === 'POST' && path === '/api/create-project-folders') {
    return handleCreateFolders(req);
  }

  if (req.method === 'POST' && path === '/api/import/json') {
    return handleJsonImport(req);
  }

  return null; // not an upload route
}
