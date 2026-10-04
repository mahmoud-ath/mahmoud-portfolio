import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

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
      plugins: [tailwindcss(), react()],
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
