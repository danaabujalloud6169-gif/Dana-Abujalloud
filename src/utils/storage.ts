import { PortfolioWork } from '../types/portfolio';

const DB_NAME = 'folio27_archive_db';
const DB_VERSION = 1;
const STORE_NAME = 'kv';
const WORKS_KEY = 'portfolio_works_v3';
const SAVED_KEY = 'portfolio_saved_v1';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(key);
    req.onsuccess = () => resolve((req.result as T) ?? null);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet<T>(key: string, value: T): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(value, key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function loadPersistedWorks(): Promise<PortfolioWork[] | null> {
  try {
    return await idbGet<PortfolioWork[]>(WORKS_KEY);
  } catch {
    return null;
  }
}

export async function savePersistedWorks(works: PortfolioWork[]): Promise<void> {
  try {
    await idbSet(WORKS_KEY, works);
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export async function loadSavedIds(): Promise<string[]> {
  try {
    const saved = await idbGet<string[]>(SAVED_KEY);
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export async function saveSavedIds(ids: string[]): Promise<void> {
  try {
    await idbSet(SAVED_KEY, ids);
  } catch {
    // Ignore storage quota errors
  }
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image file.'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('File read error.'));
    reader.readAsDataURL(file);
  });
}
