/**
 * File & Directory Helpers
 * Functions for generating project folder names, creating directory structures,
 * and saving uploaded files to the correct location.
 */

import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { join, dirname, parse } from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECTS_ROOT = join(__dirname, '..', '..', 'public', 'Projects');

/**
 * Generate project folder name from ID and slug (e.g. "10.dragon-tasks")
 */
export function generateProjectFolderName(projectId, slug) {
  return `${projectId}.${slug}`;
}

/**
 * Create the full directory tree for a project (images/, videos/, docs/)
 */
export function createProjectDirectories(projectId, slug) {
  const folderName = generateProjectFolderName(projectId, slug);
  const basePath = join(PROJECTS_ROOT, folderName);

  if (!existsSync(basePath)) {
    mkdirSync(basePath, { recursive: true });
  }

  for (const sub of ['images', 'videos', 'docs']) {
    const subPath = join(basePath, sub);
    if (!existsSync(subPath)) {
      mkdirSync(subPath, { recursive: true });
    }
  }

  return basePath;
}

/**
 * Map a fileType string to its target subfolder name.
 */
function targetDirForType(fileType) {
  switch (fileType) {
    case 'image':
    case 'gallery':
      return 'images';
    case 'video':
      return 'videos';
    case 'doc':
    case 'documentation':
      return 'docs';
    default:
      throw new Error(`Invalid file type: ${fileType}`);
  }
}

function normalizeImageBaseName(fileName) {
  const parsed = parse(fileName);
  const baseName = parsed.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return baseName || 'image';
}

export function toWebpFileName(fileName) {
  return `${normalizeImageBaseName(fileName)}.webp`;
}

/**
 * Turn an uploaded file name into a safe, URL-friendly name.
 * Keeps the (sanitized) extension so documents stay openable, and strips any
 * path segments so a crafted name cannot escape the target directory.
 */
export function normalizeFileName(fileName) {
  const parsed = parse(String(fileName || ''));
  const baseName = normalizeImageBaseName(parsed.name);
  const extension = parsed.ext
    .toLowerCase()
    .replace(/[^a-z0-9.]/g, '')
    .slice(0, 10);

  return `${baseName}${extension}`;
}

export async function convertImageToWebp(fileBuffer) {
  return sharp(fileBuffer).webp({ quality: 82 }).toBuffer();
}

/**
 * Save a file buffer to the correct project subfolder.
 * Returns the public-facing relative path (e.g. /Projects/10.slug/images/photo.jpg).
 */
export function saveUploadedFile(fileBuffer, fileName, projectId, slug, fileType) {
  const folder = generateProjectFolderName(projectId, slug);
  const subDir = targetDirForType(fileType);
  const targetDir = join(PROJECTS_ROOT, folder, subDir);

  if (!existsSync(targetDir)) {
    mkdirSync(targetDir, { recursive: true });
  }

  const safeName = normalizeFileName(fileName);
  const filePath = join(targetDir, safeName);
  writeFileSync(filePath, fileBuffer);

  return `/Projects/${folder}/${subDir}/${safeName}`;
}

/**
 * Save an uploaded image as WebP to the correct project subfolder.
 */
export async function saveUploadedImage(fileBuffer, fileName, projectId, slug, fileType) {
  const folder = generateProjectFolderName(projectId, slug);
  const subDir = targetDirForType(fileType);
  const targetDir = join(PROJECTS_ROOT, folder, subDir);

  if (!existsSync(targetDir)) {
    mkdirSync(targetDir, { recursive: true });
  }

  const webpBuffer = await convertImageToWebp(fileBuffer);
  const webpFileName = toWebpFileName(fileName);
  const filePath = join(targetDir, webpFileName);
  writeFileSync(filePath, webpBuffer);

  return `/Projects/${folder}/${subDir}/${webpFileName}`;
}

/**
 * Ensure a directory exists, creating it recursively if needed.
 */
export function ensureDir(dirPath) {
  if (!existsSync(dirPath)) {
    mkdirSync(dirPath, { recursive: true });
  }
}
