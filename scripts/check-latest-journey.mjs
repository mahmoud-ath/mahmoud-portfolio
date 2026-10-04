/**
 * Sanity check for the "latest entry" date scoring used by the Journey section.
 * Run: bun scripts/check-latest-journey.mjs
 */
import { pickLatestJourneyId, dateScore } from '../src/lib/api/journeyAPI.ts';

const cases = [
  ['April 2025 - June 2025', 'June 2026 - September 2026'],
  ['2021 – 2024', '2024 – 2025', '2025 – 2027'],
  ['2021', '2025-06', 'April 2025'],
  ['Jan 2020 - Dec 2020', '2020 – 2021'],
];

let failures = 0;

for (const dates of cases) {
  const items = dates.map((date, i) => ({ id: `id-${i}`, date }));
  const latest = pickLatestJourneyId(items);
  const expectedIndex = dates
    .map((d, i) => [dateScore(d), i])
    .sort((a, b) => b[0] - a[0] || a[1] - b[1])[0][1];
  const expected = `id-${expectedIndex}`;
  const ok = latest === expected;
  if (!ok) failures += 1;
  console.log(`${ok ? '✅' : '❌'} ${JSON.stringify(dates)} => ${latest} (expected ${expected})`);
}

const real = [
  { id: 'exp-2', date: 'June 2026 - September 2026' },
  { id: 'exp-1', date: 'April 2025 - June 2025' },
];
const realLatest = pickLatestJourneyId(real);
const realOk = realLatest === 'exp-2';
if (!realOk) failures += 1;
console.log(`${realOk ? '✅' : '❌'} real experience data => ${realLatest} (expected exp-2)`);

const noDates = pickLatestJourneyId([{ id: 'a' }, { id: 'b' }]);
const noDateOk = noDates === 'a';
if (!noDateOk) failures += 1;
console.log(`${noDateOk ? '✅' : '❌'} unparseable dates keep stored order => ${noDates} (expected a)`);

const empty = pickLatestJourneyId([]);
console.log(`${empty === '' ? '✅' : '❌'} empty list => ${empty === '' ? 'empty string' : empty}`);

console.log(failures === 0 ? '\nALL CHECKS PASSED' : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
