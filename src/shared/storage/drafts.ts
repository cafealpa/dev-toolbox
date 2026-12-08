import type { ToolData } from '../types';

const DATABASE = 'dev-toolbox';
const STORE = 'drafts';

function isToolData(value: unknown): value is ToolData {
  if (typeof value !== 'object' || !value || !('input' in value) || !('options' in value)) return false;
  const options = value.options;
  return typeof value.input === 'string' && typeof options === 'object' && options !== null
    && !Array.isArray(options) && Object.values(options).every(item => typeof item === 'string');
}

function completed(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? new Error('Draft transaction aborted'));
  });
}

export class DraftStorage {
  private database: IDBDatabase | null = null;
  private opening: Promise<IDBDatabase> | null = null;

  private connect(): Promise<IDBDatabase> {
    if (this.opening) return this.opening;
    const opening = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(DATABASE, 1);
      let blocked = false;
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE);
      };
      request.onerror = () => reject(request.error);
      request.onblocked = () => {
        blocked = true;
        reject(new Error('Draft database is busy'));
      };
      request.onsuccess = () => {
        const db = request.result;
        if (blocked) {
          db.close();
          return;
        }
        db.onclose = () => { if (this.database === db) this.database = null; };
        db.onversionchange = () => {
          db.close();
          if (this.database === db) this.database = null;
        };
        this.database = db;
        resolve(db);
      };
    });
    this.opening = opening.finally(() => { this.opening = null; });
    return this.opening;
  }

  private async withDatabase<T>(action: (db: IDBDatabase) => Promise<T>): Promise<T> {
    // With an open connection, start the transaction synchronously even during pagehide.
    return action(this.database ?? await this.connect());
  }

  read(ids: string[]): Promise<Map<string, ToolData>> {
    return this.withDatabase(async db => {
      const transaction = db.transaction(STORE);
      const done = completed(transaction);
      const store = transaction.objectStore(STORE);
      const records = new Map<string, ToolData>();
      for (const id of ids) {
        const request = store.get(id);
        request.onsuccess = () => {
          if (isToolData(request.result)) records.set(id, request.result);
        };
      }
      await done;
      return records;
    });
  }

  private write(action: (store: IDBObjectStore) => void): Promise<void> {
    return this.withDatabase(db => {
      const tx = db.transaction(STORE, 'readwrite', { durability: 'strict' });
      action(tx.objectStore(STORE));
      const done = completed(tx);
      // Submit all queued writes before the page's event loop is suspended.
      tx.commit?.();
      return done;
    });
  }

  put(id: string, data: ToolData): Promise<void> {
    return this.write(store => { store.put(data, id); });
  }

  remove(id: string): Promise<void> {
    return this.write(store => { store.delete(id); });
  }

  clear(): Promise<void> {
    return this.write(store => { store.clear(); });
  }

  close(): void {
    this.database?.close();
    this.database = null;
  }
}
