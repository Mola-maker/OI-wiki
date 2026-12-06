import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { catalog } from '../src/sim/catalog';
import { frameOfStep } from '../src/types';

const here = path.dirname(fileURLToPath(import.meta.url));
const project = path.resolve(here, '..');
const outDir = path.resolve(project, '../../docs/ds/images/viz');
mkdirSync(outDir, { recursive: true });

const only = process.argv.slice(2);

for (const spec of catalog) {
  if (only.length && !only.includes(spec.id)) continue;
  const frame = frameOfStep(spec, spec.posterStep);
  const out = path.join(outDir, `${spec.id}.png`);
  console.log(`still ${spec.id} frame ${frame} -> ${out}`);
  const result = spawnSync(
    'npx',
    ['remotion', 'still', 'src/index.ts', spec.id, out, `--frame=${frame}`],
    { cwd: project, stdio: 'inherit' },
  );
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}
