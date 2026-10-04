/**
 * Bun API Server — Thin Orchestrator
 *
 * Delegates every request to domain-specific route handlers.
 * Projects → api/routes/projects.js
 * Blogs    → api/routes/blogs.js
 * Skills   → api/routes/skills.js
 * Journey  → api/routes/journey.js
 * Project Images → api/routes/projectImages.js
 * Uploads  → api/routes/upload.js
 *
 * Start:  bun run api-server.js
 */

import { handlePreflight, json, error } from './api/middleware/cors.js';
import { handleProjectRoute } from './api/routes/projects.js';
import { handleProjectImagesRoute } from './api/routes/projectImages.js';
import { handleBlogRoute } from './api/routes/blogs.js';
import { handleSkillRoute } from './api/routes/skills.js';
import { handleJourneyRoute } from './api/routes/journey.js';
import { handleUploadRoute } from './api/routes/upload.js';

const PORT = 3001;

Bun.serve({
  port: PORT,

  // Document uploads (PDFs, decks, datasets) can take longer than Bun's default
  // 10s request timeout while the multipart body is being read, which surfaced as
  // "request timed out after 10 seconds" + AbortError on the client.
  // Bun caps idleTimeout at 255 seconds.
  idleTimeout: 120,
  maxRequestBodySize: 256 * 1024 * 1024, // 256 MB

  async fetch(req) {
    // 1. Preflight
    const preflight = handlePreflight(req);
    if (preflight) return preflight;

    const { pathname: path } = new URL(req.url);

    try {
      // 2. Health check
      if (req.method === 'GET' && path === '/api/health') {
        return json({ status: 'ok', server: 'Bun API Server', uptime: process.uptime() });
      }

      // 3. Route to the right handler
      let response;

      response = await handleUploadRoute(req, path);
      if (response) return response;

      response = await handleProjectRoute(req, path);
      if (response) return response;

      response = await handleProjectImagesRoute(req, path);
      if (response) return response;

      response = await handleBlogRoute(req, path);
      if (response) return response;

      response = await handleSkillRoute(req, path);
      if (response) return response;

      response = await handleJourneyRoute(req, path);
      if (response) return response;

      // 4. Unknown route
      return error('Not Found', 404);

    } catch (err) {
      console.error('API Error:', err);
      return error('Internal Server Error');
    }
  },
});

console.log(`🚀 Bun API Server → http://localhost:${PORT}`);