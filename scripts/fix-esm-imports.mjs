import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import process from 'node:process';

const targetDir = process.argv[2];

if (!targetDir) {
  throw new Error('Usage: node scripts/fix-esm-imports.mjs <dist-dir>');
}

const rootDir = normalize(join(process.cwd(), targetDir));
const importExportPattern =
  /(\b(?:import|export)\s+(?:type\s+)?(?:[^'"]*?\s+from\s+)?['"])(\.[^'"]+)(['"])/gs;

async function pathExists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

async function resolveSpecifier(filePath, specifier) {
  if (extname(specifier) || specifier.endsWith('/')) {
    return specifier;
  }

  const basePath = normalize(join(dirname(filePath), specifier));

  if (await pathExists(`${basePath}.js`)) {
    return `${specifier}.js`;
  }

  if (await pathExists(join(basePath, 'index.js'))) {
    return `${specifier}/index.js`;
  }

  return specifier;
}

async function collectFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const path = join(dir, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await collectFiles(path)));
      continue;
    }

    if (entry.isFile() && (entry.name.endsWith('.js') || entry.name.endsWith('.d.ts'))) {
      files.push(path);
    }
  }

  return files;
}

async function rewriteFile(filePath) {
  const source = await readFile(filePath, 'utf8');
  const matches = [...source.matchAll(importExportPattern)];

  if (matches.length === 0) {
    return;
  }

  let output = '';
  let cursor = 0;

  for (const match of matches) {
    const [fullMatch, prefix, specifier, suffix] = match;
    const index = match.index ?? 0;
    const rewrittenSpecifier = await resolveSpecifier(filePath, specifier);

    output += source.slice(cursor, index);
    output += `${prefix}${rewrittenSpecifier}${suffix}`;
    cursor = index + fullMatch.length;
  }

  output += source.slice(cursor);

  if (output !== source) {
    await writeFile(filePath, output);
  }
}

for (const file of await collectFiles(rootDir)) {
  await rewriteFile(file);
}
