import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';

const packages = ['packages/shared', 'packages/core'];
const destination = mkdtempSync(join(tmpdir(), 'child-agent-foundation-pack-'));

try {
  for (const packageDir of packages) {
    const result = spawnSync(
      'pnpm',
      ['pack', '--json', '--pack-destination', destination],
      {
        cwd: join(process.cwd(), packageDir),
        encoding: 'utf8',
      },
    );

    if (result.status !== 0) {
      process.stderr.write(result.stderr);
      process.exit(result.status ?? 1);
    }

    process.stdout.write(result.stdout);

    const packed = JSON.parse(result.stdout);
    if (existsSync(packed.filename)) {
      unlinkSync(packed.filename);
    }
  }
} finally {
  rmSync(destination, { force: true, recursive: true });
}
