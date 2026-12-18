import { GAME_VERSION } from '../data/config';
import { GameState } from '../types/game';

const DB_NAME = 'monde_cultivation_db';
const DB_VERSION = 1;
const STORE_SAVES = 'saves';
const AUTO_KEY = 'autosave';

export interface SaveSlotRecord {
  key: string;
  label: string;
  savedAt: number;
  version: number;
  realmName: string;
  playerName: string;
  state: GameState;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB indisponible'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_SAVES)) {
        db.createObjectStore(STORE_SAVES, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveGameToIndexedDB(
  state: GameState,
  slotKey: string = AUTO_KEY,
  label = 'Sauvegarde Automatique'
): Promise<void> {
  const stamped: GameState = {
    ...state,
    version: GAME_VERSION,
    lastRealTimestamp: Date.now(),
  };
  const record: SaveSlotRecord = {
    key: slotKey,
    label,
    savedAt: Date.now(),
    version: GAME_VERSION,
    realmName: `Royaume ${stamped.player.realmIndex + 1} · Niv.${stamped.player.realmLevel}`,
    playerName: stamped.player.name,
    state: stamped,
  };

  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVES, 'readwrite');
      tx.objectStore(STORE_SAVES).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Repli localStorage en environnement sans IndexedDB
    try {
      localStorage.setItem(`mdc_${slotKey}`, JSON.stringify(record));
    } catch {
      // Ignore quota errors
    }
  }
}

export async function loadGameFromIndexedDB(
  slotKey: string = AUTO_KEY
): Promise<SaveSlotRecord | null> {
  try {
    const db = await openDatabase();
    const record = await new Promise<SaveSlotRecord | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVES, 'readonly');
      const req = tx.objectStore(STORE_SAVES).get(slotKey);
      req.onsuccess = () => resolve(req.result as SaveSlotRecord | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (record && record.state) return migrateSaveState(record);
  } catch {
    // Repli localStorage
  }

  try {
    const raw = localStorage.getItem(`mdc_${slotKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SaveSlotRecord;
    return migrateSaveState(parsed);
  } catch {
    return null;
  }
}

export async function listSaveSlots(): Promise<SaveSlotRecord[]> {
  try {
    const db = await openDatabase();
    const records = await new Promise<SaveSlotRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVES, 'readonly');
      const req = tx.objectStore(STORE_SAVES).getAll();
      req.onsuccess = () => resolve((req.result as SaveSlotRecord[]) || []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return records.sort((a, b) => b.savedAt - a.savedAt);
  } catch {
    return [];
  }
}

export async function deleteSaveSlot(slotKey: string): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVES, 'readwrite');
      tx.objectStore(STORE_SAVES).delete(slotKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    localStorage.removeItem(`mdc_${slotKey}`);
  }
}

function migrateSaveState(record: SaveSlotRecord): SaveSlotRecord {
  const s = record.state;
  return {
    ...record,
    version: GAME_VERSION,
    state: {
      ...s,
      version: GAME_VERSION,
      currentSectLocationId: s.currentSectLocationId || 'chambre_cultivation',
      player: {
        ...s.player,
        gender: s.player.gender || 'homme',
        bonusPhysicalTraining: s.player.bonusPhysicalTraining ?? 0,
        bonusSwordTraining: s.player.bonusSwordTraining ?? 0,
      },
    },
  };
}

export function exportSaveAsJson(state: GameState): string {
  const payload = {
    app: 'monde-de-la-cultivation-2d',
    version: GAME_VERSION,
    exportedAt: new Date().toISOString(),
    state,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseImportedSaveJson(rawText: string): {
  valid: boolean;
  state?: GameState;
  error?: string;
} {
  try {
    const parsed = JSON.parse(rawText);
    const candidate = parsed?.state ? parsed.state : parsed;
    if (
      !candidate ||
      typeof candidate !== 'object' ||
      !candidate.player ||
      typeof candidate.player.name !== 'string' ||
      !candidate.wallet ||
      !candidate.regions ||
      !candidate.calendar
    ) {
      return { valid: false, error: 'Structure de sauvegarde invalide ou incomplète.' };
    }
    if (!candidate.player.alive) {
      return {
        valid: false,
        error: 'Cette sauvegarde correspond à une destinée achevée par mort définitive.',
      };
    }
    return {
      valid: true,
      state: {
        ...candidate,
        version: GAME_VERSION,
        lastRealTimestamp: Date.now(),
        phase: 'PLAYING',
        currentSectLocationId: candidate.currentSectLocationId || 'chambre_cultivation',
        player: {
          ...candidate.player,
          gender: candidate.player.gender || 'homme',
          bonusPhysicalTraining: candidate.player.bonusPhysicalTraining ?? 0,
          bonusSwordTraining: candidate.player.bonusSwordTraining ?? 0,
        },
      } as GameState,
    };
  } catch {
    return { valid: false, error: 'Fichier JSON illisible ou corrompu.' };
  }
}
