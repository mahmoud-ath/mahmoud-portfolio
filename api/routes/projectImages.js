/**
 * Project Images Routes (Bun Server)
 *
 * Read-only helpers that let the admin browse the images that already live in
 * `public/Projects/<folder>/images/`, so they can be reused without uploading
 * the same file again.
 *
 * GET /api/project-images              → { folders: [{ folder, imageCount }] }
 * GET /api/project-images?folder=<f>   → { folder, images: ['/Projects/<f>/images/x.webp'] }
 */

import { existsSync, readdirSync, statSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { json, error } from '../middleware/cors.js';

const __dirname = join(fileURLToPath(import.meta.url), '..', '..', '..');
const PROJECTS_ROOT = join(__dirname, 'public', 'Projects');

const IMAGE_EXTENSIONS = new Set(['.webp', '.png', '.jpg', '.jpeg', '.gif', '.avif', '.svg', '.bmp']);

/** Reject anything that could escape the Projects root. */
function isSafeFolderName(folder) {
  return (
    typeof folder === 'string' &&
    folder.length > 0 &&
    folder.length < 200 &&
    !folder.includes('..') &&
    !folder.includes('/') &&
    !folder.includes('\\')
  );
}

function isImageFile(fileName) {
  const dot = fileName.lastIndexOf('.');
  if (dot === -1) return false;
  return IMAGE_EXTENSIONS.has(fileName.slice(dot).toLowerCase());
}

/** List image file names inside a project folder's images/ directory. */
function readFolderImages(folder) {
  const imagesDir = join(PROJECTS_ROOT, folder, 'images');
  if (!existsSync(imagesDir)) return [];

  try {
    if (!statSync(imagesDir).isDirectory()) return [];
  } catch {
    return [];
  }

  return readdirSync(imagesDir)
    .filter(isImageFile)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
}

/**
 * GET /api/project-images
 */
function handleGet(url) {
  const folder = url.searchParams.get('folder');

  if (folder) {
    if (!isSafeFolderName(folder)) return error('Invalid folder name', 400);

    const images = readFolderImages(folder).map(name => `/Projects/${folder}/images/${name}`);
    return json({ folder, images });
  }

  if (!existsSync(PROJECTS_ROOT)) return json({ folders: [] });

  const folders = readdirSync(PROJECTS_ROOT)
    .filter(name => {
      try {
        return statSync(join(PROJECTS_ROOT, name)).isDirectory();
      } catch {
        return false;
      }
    })
    .map(name => ({ folder: name, imageCount: readFolderImages(name).length }))
    .filter(entry => entry.imageCount > 0)
    .sort((a, b) => a.folder.localeCompare(b.folder, undefined, { numeric: true, sensitivity: 'base' }));

  return json({ folders });
}

/**
 * Route project image requests to the correct handler.
 * Returns null if the path doesn't match.
 */
export async function handleProjectImagesRoute(req, path) {
  if (path !== '/api/project-images') return null;

  if (req.method !== 'GET') return error('Method not allowed', 405);

  return handleGet(new URL(req.url));
}
