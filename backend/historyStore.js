import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const HISTORY_FILE = path.resolve(DATA_DIR, 'history.json');
const MAX_HISTORY_ITEMS = 100;

// Path confinement guard
if (!HISTORY_FILE.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid history storage path configuration');
}

function ensureStorageReady() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(HISTORY_FILE)) {
    fs.writeFileSync(HISTORY_FILE, JSON.stringify([], null, 2), 'utf8');
  }
}

function readHistoryFromDisk() {
  ensureStorageReady();
  try {
    const raw = fs.readFileSync(HISTORY_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === 'string' &&
        typeof item.expression === 'string' &&
        typeof item.result === 'string' &&
        typeof item.createdAt === 'string'
    );
  } catch {
    return [];
  }
}

function writeHistoryToDisk(items) {
  ensureStorageReady();
  const bounded = items.slice(0, MAX_HISTORY_ITEMS);
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(bounded, null, 2), 'utf8');
}

/**
 * Returns all persisted calculation history entries, newest first.
 */
export function getHistory() {
  return readHistoryFromDisk();
}

/**
 * Adds a calculation record to history and persists to disk.
 * @param {{ expression: string, result: string }} payload
 */
export function addHistoryEntry({ expression, result }) {
  const current = readHistoryFromDisk();
  const entry = {
    id: crypto.randomUUID(),
    expression: String(expression).trim(),
    result: String(result).trim(),
    createdAt: new Date().toISOString(),
  };
  const updated = [entry, ...current].slice(0, MAX_HISTORY_ITEMS);
  writeHistoryToDisk(updated);
  return { entry, history: updated };
}

/**
 * Deletes a single calculation entry by ID.
 * @param {string} id
 */
export function deleteHistoryEntry(id) {
  if (typeof id !== 'string' || !id.trim()) {
    return { deleted: false, history: readHistoryFromDisk() };
  }
  const current = readHistoryFromDisk();
  const next = current.filter((item) => item.id !== id);
  const deleted = next.length !== current.length;
  if (deleted) {
    writeHistoryToDisk(next);
  }
  return { deleted, history: next };
}

/**
 * Clears all calculation history entries.
 */
export function clearHistory() {
  writeHistoryToDisk([]);
  return [];
}
