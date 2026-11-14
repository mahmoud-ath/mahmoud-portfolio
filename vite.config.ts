import path from 'path';
import { createReadStream, statSync } from 'fs';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Vite only serves files from `publicDir` that it knew about when the server
 * started (it keeps a `publicFiles` set that is updated by the file watcher).
 * Because `server.watch.ignored` below deliberately excludes `public/`, a file
 * uploaded *while* the dev server is running (new project folder, admin upload)
 * is never added to that set: the request falls through to the SPA fallback and
 * the browser receives `index.html` instead of the image (broken <img>).
 *
 * This middleware serves those files straight from disk so new uploads are
 * visible without restarting the dev server. Only dev (`apply: 'serve'`) and
 * only plain GET/HEAD requests for known static extensions are affected.
 */
const PUBLIC_MIME: Record<string, string> = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.pdf': 'application/pdf',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

function serveFreshPublicFiles(): Plugin {
  return {
    name: 'serve-fresh-public-files',
    apply: 'serve',
    configureServer(server) {
      const publicDir = server.config.publicDir;
      if (!publicDir) return;

      server.middlewares.use((req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        const rawUrl = req.url || '';
        // Skip Vite internals, import/asset queries (?url, ?raw, ?import…) and the API.
        if (
          !rawUrl.startsWith('/') ||
          rawUrl.startsWith('/@') ||
          rawUrl.startsWith('/__') ||
          rawUrl.startsWith('/api/') ||
          rawUrl.includes('?')
        ) {
          return next();
        }

        let pathname: string;
        try {
          pathname = decodeURIComponent(rawUrl.split('#')[0]);
        } catch {
          return next();
        }
        if (pathname.endsWith('/') || pathname.includes('\0')) return next();

        const type = PUBLIC_MIME[path.extname(pathname).toLowerCase()];
        if (!type) return next();

        const filePath = path.join(publicDir, pathname);
        if (!filePath.startsWith(publicDir + path.sep)) return next();

        let stat;
        try {
          stat = statSync(filePath);
        } catch {
          return next();
        }
        if (!stat.isFile()) return next();

        res.setHeader('Content-Type', type);
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Accept-Ranges', 'bytes');

        // Byte ranges keep <video>/<audio> seeking working.
        const range = req.headers.range;
        const match = range && /^bytes=(\d*)-(\d*)$/.exec(range);
        if (match && (match[1] || match[2])) {
          const size = stat.size;
          let start = match[1] ? Number(match[1]) : size - Number(match[2]);
          let end = match[1] && match[2] ? Number(match[2]) : size - 1;
          start = Math.max(0, start);
          end = Math.min(end, size - 1);
          if (start > end) {
            res.statusCode = 416;
            res.setHeader('Content-Range', `bytes */${size}`);
            return res.end();
          }
          res.statusCode = 206;
          res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
          res.setHeader('Content-Length', String(end - start + 1));
          if (req.method === 'HEAD') return res.end();
          return createReadStream(filePath, { start, end }).pipe(res);
        }

        res.setHeader('Content-Length', String(stat.size));
        if (req.method === 'HEAD') return res.end();
        createReadStream(filePath).pipe(res);
      });
    },
  };
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3004,
        host: '0.0.0.0',
        // Vite forces a full page reload for any change inside publicDir. The
        // admin writes its content (JSON data + uploads) straight into public/,
        // so watching those paths would wipe the form you are editing.
        watch: {
          ignored: [
            '**/public/data/**',
            '**/public/Projects/**',
            '**/public/blog/**',
            '**/public/Skills/**',
            '**/public/Experience/**',
            '**/public/General/**',
            '**/public/archive/**',
          ],
        },
        proxy: {
          // Proxy all API requests to the consolidated server
          '/api': {
            target: 'http://localhost:3001',
            changeOrigin: true,
            secure: false,
          }
        }
      },
      plugins: [tailwindcss(), react(), serveFreshPublicFiles()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      build: {
        target: 'esnext',
        cssMinify: 'lightningcss',
        cssCodeSplit: true,
        chunkSizeWarningLimit: 300,
        rollupOptions: {
          output: {
            manualChunks: {
              'react-vendor': ['react', 'react-dom', 'react-dom/client'],
              'animation': ['framer-motion', 'gsap'],
              'icons': ['lucide-react'],
              'radix': ['@radix-ui/react-scroll-area', '@radix-ui/react-separator', '@radix-ui/react-slot', '@radix-ui/react-tabs'],
            },
          },
        },
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
