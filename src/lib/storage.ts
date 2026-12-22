import type { IchnaeaState, YearData } from '../types/ichnaea';

const DB_NAME = 'ichnaea-db';
const DB_VERSION = 1;
const STORE_STATE = 'state';
const STORE_MEDIA = 'media';
const STATE_KEY = 'root';
const LOCAL_FALLBACK_KEY = 'ichnaea_state_v1';

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_STATE)) {
          db.createObjectStore(STORE_STATE);
        }
        if (!db.objectStoreNames.contains(STORE_MEDIA)) {
          db.createObjectStore(STORE_MEDIA);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

export async function loadState(): Promise<IchnaeaState | null> {
  const db = await openDb();
  if (db) {
    try {
      const fromIdb = await new Promise<IchnaeaState | undefined>((resolve, reject) => {
        const tx = db.transaction(STORE_STATE, 'readonly');
        const req = tx.objectStore(STORE_STATE).get(STATE_KEY);
        req.onsuccess = () => resolve(req.result as IchnaeaState | undefined);
        req.onerror = () => reject(req.error);
      });
      if (fromIdb) return fromIdb;
    } catch {
      // Fallback below
    }
  }
  try {
    const raw = localStorage.getItem(LOCAL_FALLBACK_KEY);
    if (raw) return JSON.parse(raw) as IchnaeaState;
  } catch {
    // Ignore storage errors
  }
  return null;
}

export async function saveState(state: IchnaeaState): Promise<void> {
  try {
    localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(state));
  } catch {
    // Quota or private mode
  }
  const db = await openDb();
  if (!db) return;
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_STATE, 'readwrite');
      tx.objectStore(STORE_STATE).put(state, STATE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Best effort
  }
}

export async function saveMedia(id: string, dataUrl: string): Promise<void> {
  const db = await openDb();
  if (db) {
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_MEDIA, 'readwrite');
        tx.objectStore(STORE_MEDIA).put(dataUrl, id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      return;
    } catch {
      // Fallback below
    }
  }
  try {
    localStorage.setItem(`ichnaea_media_${id}`, dataUrl);
  } catch {
    throw new Error('Could not save image. Try a smaller file.');
  }
}

export async function loadMedia(id: string): Promise<string | null> {
  const db = await openDb();
  if (db) {
    try {
      const res = await new Promise<string | undefined>((resolve, reject) => {
        const tx = db.transaction(STORE_MEDIA, 'readonly');
        const req = tx.objectStore(STORE_MEDIA).get(id);
        req.onsuccess = () => resolve(req.result as string | undefined);
        req.onerror = () => reject(req.error);
      });
      if (res) return res;
    } catch {
      // Fallback below
    }
  }
  try {
    return localStorage.getItem(`ichnaea_media_${id}`);
  } catch {
    return null;
  }
}

export async function deleteMedia(id: string): Promise<void> {
  const db = await openDb();
  if (db) {
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_MEDIA, 'readwrite');
        tx.objectStore(STORE_MEDIA).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // Ignore
    }
  }
  try {
    localStorage.removeItem(`ichnaea_media_${id}`);
  } catch {
    // Ignore
  }
}

export async function collectAllMedia(state: IchnaeaState): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  const ids = Object.values(state.years)
    .map((y) => y.visionBoardMediaId)
    .filter((id): id is string => Boolean(id));
  for (const id of ids) {
    const data = await loadMedia(id);
    if (data) result[id] = data;
  }
  return result;
}

export function createEmptyYear(year: number): YearData {
  return {
    year,
    themeTitle: '',
    themeSubtitle: '',
    visionBoardCaption: '',
    brainstormScratch: '',
    brainstormNotes: [],
    tags: [
      { id: `tag_health_${year}`, label: 'Health', color: 'mint' },
      { id: `tag_craft_${year}`, label: 'Craft', color: 'yellow' },
      { id: `tag_learning_${year}`, label: 'Learning', color: 'lilac' },
      { id: `tag_priority_${year}`, label: 'High Priority', color: 'coral' },
    ],
    yearlyGoals: [],
    quarterlySteps: [],
    monthlyGoals: [],
    weeklyGoals: [],
    dailyTasks: [],
    dailyNotes: {},
    dailyTimeBlocks: {},
    futureItems: [],
  };
}
