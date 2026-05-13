import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';

const packages = [
  {
    dir: 'packages/shared',
    requiredFiles: ['dist/constants.js', 'dist/types.js'],
  },
  {
    dir: 'packages/core',
    requiredFiles: [
      'dist/audio/index.js',
      'dist/audio-realization/index.js',
      'dist/bundle/index.js',
      'dist/catalog/index.js',
      'dist/conversation/index.js',
      'dist/render/index.js',
      'dist/text/index.js',
      'dist/text-realization/index.js',
    ],
  },
];
const destination = mkdtempSync(join(tmpdir(), 'child-agent-foundation-pack-'));

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function exportedFiles(manifest) {
  const files = new Set();

  for (const entry of [manifest.main, manifest.types]) {
    if (entry) {
      files.add(entry.replace(/^\.\//, ''));
    }
  }

  for (const target of Object.values(manifest.exports ?? {})) {
    if (typeof target === 'string') {
      files.add(target.replace(/^\.\//, ''));
      continue;
    }

    for (const entry of [target.import, target.types]) {
      if (entry) {
        files.add(entry.replace(/^\.\//, ''));
      }
    }
  }

  return [...files];
}

function extractPackedManifest(filename) {
  const result = spawnSync('tar', ['-xOf', filename, 'package/package.json'], {
    encoding: 'utf8',
  });

  if (result.status !== 0) {
    throw new Error(`Could not inspect packed manifest: ${result.stderr}`);
  }

  return JSON.parse(result.stdout);
}

function assertPackageContents({ packageDir, sourceManifest, packed, requiredFiles }) {
  const files = packed.files.map((file) => file.path);
  const fileSet = new Set(files);
  const expectedFiles = [
    'LICENSE',
    'README.md',
    'package.json',
    ...exportedFiles(sourceManifest),
    ...requiredFiles,
  ];
  const missing = expectedFiles.filter((file) => !fileSet.has(file));
  const leaked = files.filter(
    (file) =>
      file.startsWith('src/') ||
      file.includes('.test.') ||
      file.includes('__tests__/') ||
      file.startsWith('tsconfig') ||
      file.startsWith('node_modules/'),
  );

  if (missing.length > 0 || leaked.length > 0) {
    throw new Error(
      [
        `${sourceManifest.name} package contents are not release-ready.`,
        missing.length > 0 ? `Missing: ${missing.join(', ')}` : '',
        leaked.length > 0 ? `Unexpected files: ${leaked.join(', ')}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    );
  }

  const packedManifest = extractPackedManifest(packed.filename);
  const dependencies = packedManifest.dependencies ?? {};
  const localDependencies = Object.entries(dependencies).filter(([, specifier]) =>
    /^(workspace|file|link):/.test(String(specifier)),
  );

  if (localDependencies.length > 0) {
    throw new Error(
      `${sourceManifest.name} packed manifest still contains local dependencies: ${localDependencies
        .map(([name, specifier]) => `${name}@${specifier}`)
        .join(', ')}`,
    );
  }

  process.stdout.write(
    `${sourceManifest.name}@${packed.version}: verified ${files.length} package files from ${packageDir}\n`,
  );
}

try {
  for (const { dir: packageDir, requiredFiles } of packages) {
    const sourceManifest = readJson(join(process.cwd(), packageDir, 'package.json'));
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

    const packed = JSON.parse(result.stdout);
    assertPackageContents({ packageDir, sourceManifest, packed, requiredFiles });

    if (existsSync(packed.filename)) {
      unlinkSync(packed.filename);
    }
  }
} finally {
  rmSync(destination, { force: true, recursive: true });
}
