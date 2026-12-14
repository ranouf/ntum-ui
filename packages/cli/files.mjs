import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';

export function inside(root, path) {
  const base = resolve(root);
  const target = resolve(base, path);
  const offset = relative(base, target);
  if (offset === '..' || offset.startsWith(`..${sep}`) || isAbsolute(offset)) {
    throw new Error(`Path escapes the Angular workspace: ${path}`);
  }
  return target;
}

export async function readOptional(path) {
  try {
    return await readFile(path, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

async function writeAtomic(path, content) {
  await mkdir(dirname(path), { recursive: true });
  const temporary = `${path}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporary, content, 'utf8');
    await rename(temporary, path);
  } catch (error) {
    try {
      await unlink(temporary);
    } catch {
      // The temporary file may have been renamed already.
    }
    throw error;
  }
}

export async function applyChanges(changes) {
  const originals = new Map();
  for (const change of changes) {
    if (originals.has(change.path)) throw new Error(`Duplicate file change: ${change.path}`);
    originals.set(change.path, await readOptional(change.path));
  }

  const applied = [];
  try {
    for (const change of changes) {
      if (change.content === originals.get(change.path)) continue;
      if (change.content === null) {
        if (originals.get(change.path) !== null) await unlink(change.path);
      } else {
        await writeAtomic(change.path, change.content);
      }
      applied.push(change.path);
    }
  } catch (error) {
    for (const path of applied.reverse()) {
      const original = originals.get(path);
      if (original === null) {
        if ((await readOptional(path)) !== null) await unlink(path);
      } else {
        await writeAtomic(path, original);
      }
    }
    throw error;
  }
}
