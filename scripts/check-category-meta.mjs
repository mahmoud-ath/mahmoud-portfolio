/**
 * Verifies getCategoryMeta never returns undefined (the old
 * `PROJECT_CATEGORIES[project.category].label` crashed for custom categories).
 * Run: bun scripts/check-category-meta.mjs
 */
import { getCategoryMeta, PROJECT_CATEGORIES } from '../src/lib/data/projects/projectConfig.ts';

let failures = 0;

const check = (key) => {
  const meta = getCategoryMeta(key);
  const ok = !!(meta && typeof meta.label === 'string' && meta.label.length > 0 && meta.color);
  if (!ok) failures += 1;
  console.log(`${ok ? '✅' : '❌'} ${JSON.stringify(key)} → label: "${meta?.label}", color: "${meta?.color}"`);
};

console.log('presets:');
Object.keys(PROJECT_CATEGORIES).forEach(check);

console.log('\ncustom / edge cases:');
['data-engineering', 'devops', 'mobile-apps', 'a', '', 'weird__key-here'].forEach(check);

console.log(failures === 0 ? '\nALL CHECKS PASSED' : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
