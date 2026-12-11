import fs from 'fs/promises';
import path from 'path';
import { env } from '../config/env.js';
import { buildInitialSeedData } from './seedData.js';

const COLLECTIONS = [
  'users',
  'projects',
  'baselines',
  'scopeChanges',
  'historicalBriefs',
  'auditLogs',
  'reviews',
  'shareTokens',
];

const writeQueues = new Map();

function filePathFor(collection) {
  if (!COLLECTIONS.includes(collection)) {
    throw new Error(`Unsupported JSON collection: ${collection}`);
  }
  return path.join(env.dataDir, `${collection}.json`);
}

async function atomicWrite(targetPath, data) {
  const tmpPath = `${targetPath}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}.tmp`;
  const json = JSON.stringify(data, null, 2);
  await fs.writeFile(tmpPath, json, 'utf8');
  await fs.rename(tmpPath, targetPath);
}

function enqueueWrite(collection, taskFn) {
  const prev = writeQueues.get(collection) || Promise.resolve();
  const next = prev.then(taskFn, taskFn);
  writeQueues.set(collection, next.catch(() => {}));
  return next;
}

export async function initJsonStorage() {
  await fs.mkdir(env.dataDir, { recursive: true });
  const seed = buildInitialSeedData();

  for (const col of COLLECTIONS) {
    const fp = filePathFor(col);
    try {
      await fs.access(fp);
    } catch {
      await atomicWrite(fp, seed[col] || []);
    }
  }
}

export async function readCollection(collection) {
  const fp = filePathFor(collection);
  try {
    const raw = await fs.readFile(fp, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === 'ENOENT') {
      await initJsonStorage();
      const raw = await fs.readFile(fp, 'utf8');
      return JSON.parse(raw);
    }
    throw err;
  }
}

export function mutateCollection(collection, mutatorFn) {
  return enqueueWrite(collection, async () => {
    const current = await readCollection(collection);
    const result = await mutatorFn(current);
    const nextData = Array.isArray(result) ? result : result?.data;
    if (!Array.isArray(nextData)) {
      throw new Error(`mutatorFn for ${collection} must return an array or { data, value }`);
    }
    await atomicWrite(filePathFor(collection), nextData);
    return Array.isArray(result) ? nextData : result.value;
  });
}

export async function getStorageDiagnostics() {
  const counts = {};
  for (const col of COLLECTIONS) {
    const rows = await readCollection(col);
    counts[col] = rows.length;
  }
  return {
    engine: 'Persistent Atomic JSON Files (fs/promises)',
    dataDir: env.dataDir,
    collections: counts,
  };
}
