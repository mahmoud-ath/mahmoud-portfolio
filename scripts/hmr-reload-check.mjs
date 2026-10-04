/**
 * HMR reload check
 *
 * Verifies that writes performed by the admin (public/data/*.json and uploads)
 * no longer trigger a Vite full page reload, while real source edits still do.
 *
 * Usage:  bun scripts/hmr-reload-check.mjs [port]
 */

import { writeFileSync, rmSync, readFileSync } from 'fs';
import { join } from 'path';

const PORT = process.argv[2] || '3004';
const root = process.cwd();

const messages = [];
const socket = new WebSocket(`ws://localhost:${PORT}/`, 'vite-hmr');

socket.addEventListener('message', (event) => {
  try {
    messages.push(JSON.parse(event.data));
  } catch {
    messages.push({ type: 'raw', data: String(event.data) });
  }
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const summarise = () => messages.map((m) => m.type);

const results = [];

async function scenario(name, mutate, expectReload) {
  const before = messages.length;
  await mutate();
  await sleep(1200);

  const produced = messages.slice(before);
  const reloaded = produced.some((m) => m.type === 'full-reload');
  const passed = reloaded === expectReload;

  results.push({ name, passed, reloaded, expectReload, types: produced.map((m) => m.type) });
  console.log(
    `${passed ? '✅' : '❌'} ${name} — full-reload: ${reloaded} (expected ${expectReload})` +
      (produced.length ? ` · messages: ${produced.map((m) => m.type).join(', ')}` : ' · no messages')
  );
}

async function main() {
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve);
    socket.addEventListener('error', reject);
  });

  console.log(`connected to vite HMR on :${PORT}\n`);

  // 1. Admin writing content JSON (public/data) — must NOT reload.
  const tmpData = join(root, 'public', 'data', '.hmr-check.json');
  await scenario(
    'write public/data/*.json (admin saves content)',
    () => writeFileSync(tmpData, JSON.stringify({ ok: true })),
    false
  );
  rmSync(tmpData, { force: true });

  // 2. Admin uploading an image (public/Projects) — must NOT reload.
  const tmpUpload = join(root, 'public', 'Projects', '.hmr-check.webp');
  await scenario(
    'write public/Projects/* (admin uploads media)',
    () => writeFileSync(tmpUpload, Buffer.from('x')),
    false
  );
  rmSync(tmpUpload, { force: true });

  // 3. Updating an existing file inside public/data — must NOT reload either.
  //    Uses a throwaway file so no real content is touched.
  const tmpExisting = join(root, 'public', 'data', '.hmr-check-existing.json');
  writeFileSync(tmpExisting, JSON.stringify({ first: true }));
  await sleep(300);
  await scenario(
    'update an existing public/data file',
    () => writeFileSync(tmpExisting, JSON.stringify({ first: true, second: true })),
    false
  );
  rmSync(tmpExisting, { force: true });

  // 4. Control: a real source edit must still be picked up by the watcher.
  const control = join(root, 'src', 'lib', 'types', 'Skills_Section.ts');
  const original = readFileSync(control, 'utf-8');
  const beforeControl = messages.length;
  writeFileSync(control, `${original}\n`); // byte change, so chokidar must emit
  await sleep(1200);
  const controlMessages = messages.slice(beforeControl).map((m) => m.type);
  writeFileSync(control, original);

  const controlOk = controlMessages.length > 0;
  results.push({ name: 'control: src edit emits HMR update', passed: controlOk });
  console.log(
    `${controlOk ? '✅' : '❌'} control: src edit emits HMR update — messages: ${
      controlMessages.join(', ') || 'none'
    }`
  );

  socket.close();

  const failed = results.filter((r) => !r.passed);
  console.log(`\n${failed.length === 0 ? 'ALL CHECKS PASSED' : `${failed.length} CHECK(S) FAILED`}`);
  console.log(`observed message types: ${[...new Set(summarise())].join(', ') || 'none'}`);

  process.exit(failed.length === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error('hmr check failed:', error);
  process.exit(1);
});
