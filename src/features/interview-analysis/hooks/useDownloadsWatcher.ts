import { useCallback, useEffect, useRef, useState } from 'react';
import { suggestNameFromTeamsFileName } from '../helpers/batchFileImport';

/**
 * Monitora a pasta Downloads (File System Access API, só Chrome/Edge) e avisa quando uma
 * transcrição nova do Teams (.vtt ou .docx de "Transcrição da Reunião") aparece.
 * O handle da pasta fica no IndexedDB; a permissão precisa ser reconfirmada a cada sessão.
 */

// A lib.dom do TypeScript ainda não cobre toda a File System Access API
interface DirHandle {
  name: string;
  values(): AsyncIterable<{ kind: 'file' | 'directory'; name: string; getFile?: () => Promise<File> }>;
  queryPermission(opts: { mode: 'read' }): Promise<PermissionState>;
  requestPermission(opts: { mode: 'read' }): Promise<PermissionState>;
}
type PickerWindow = Window & {
  showDirectoryPicker?: (opts?: { id?: string; mode?: 'read'; startIn?: string }) => Promise<DirHandle>;
};

export type WatcherStatus = 'unsupported' | 'idle' | 'needs-permission' | 'watching';

export interface PendingTranscript {
  key: string;
  fileName: string;
  name: string;
  file: File;
}

const DB_NAME = 'briefly';
const STORE = 'handles';
const HANDLE_KEY = 'downloads';
const SEEN_KEY = 'recruiter_downloads_seen';
const POLL_MS = 3000;
const LOOKBACK_MS = 30 * 60 * 1000;
const SEEN_LIMIT = 100;

const isSupported = () => typeof window !== 'undefined' && typeof (window as PickerWindow).showDirectoryPicker === 'function';

const TEAMS_TRANSCRIPT = /\.vtt$/i;
const TEAMS_DOCX = /(transcri[çc][ãa]o|entrevista).*\.docx$/i;
const looksLikeTranscript = (name: string) => TEAMS_TRANSCRIPT.test(name) || TEAMS_DOCX.test(name);

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idb<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  try {
    const db = await openDb();
    return await new Promise<T>((resolve, reject) => {
      const req = run(db.transaction(STORE, mode).objectStore(STORE));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return undefined;
  }
}

function loadSeen(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]') as string[]);
  } catch {
    return new Set();
  }
}

function saveSeen(seen: Set<string>) {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify([...seen].slice(-SEEN_LIMIT)));
  } catch {
    // sem localStorage: o aviso pode reaparecer após recarregar
  }
}

export function useDownloadsWatcher() {
  const [status, setStatus] = useState<WatcherStatus>(isSupported() ? 'idle' : 'unsupported');
  const [folderName, setFolderName] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingTranscript[]>([]);
  const handleRef = useRef<DirHandle | null>(null);
  const seenRef = useRef<Set<string>>(loadSeen());
  const sinceRef = useRef<number>(0);

  const markSeen = useCallback((key: string) => {
    seenRef.current.add(key);
    saveSeen(seenRef.current);
  }, []);

  const scan = useCallback(async () => {
    const dir = handleRef.current;
    if (!dir) return;
    try {
      const found: PendingTranscript[] = [];
      for await (const entry of dir.values()) {
        if (entry.kind !== 'file' || !entry.getFile || !looksLikeTranscript(entry.name)) continue;
        const file = await entry.getFile();
        const key = `${file.name}:${file.lastModified}`;
        if (file.lastModified < sinceRef.current || seenRef.current.has(key)) continue;
        found.push({ key, fileName: file.name, name: suggestNameFromTeamsFileName(file.name), file });
      }
      if (found.length === 0) return;
      setPending((prev) => {
        const known = new Set(prev.map((p) => p.key));
        const fresh = found.filter((f) => !known.has(f.key));
        return fresh.length ? [...prev, ...fresh] : prev;
      });
    } catch {
      // pasta removida ou permissão revogada: pede reconexão
      setStatus('needs-permission');
    }
  }, []);

  const start = useCallback(
    (dir: DirHandle) => {
      handleRef.current = dir;
      setFolderName(dir.name);
      setStatus('watching');
      void scan();
    },
    [scan]
  );

  // Retoma a pasta lembrada; sem gesto do usuário só dá para checar a permissão
  useEffect(() => {
    if (!isSupported()) return;
    let cancelled = false;
    void (async () => {
      const dir = await idb<DirHandle>('readonly', (s) => s.get(HANDLE_KEY));
      if (!dir || cancelled) return;
      setFolderName(dir.name);
      handleRef.current = dir;
      const perm = await dir.queryPermission({ mode: 'read' }).catch(() => 'prompt' as PermissionState);
      if (cancelled) return;
      if (perm === 'granted') {
        sinceRef.current = Date.now() - LOOKBACK_MS;
        start(dir);
      }
      else setStatus('needs-permission');
    })();
    return () => {
      cancelled = true;
    };
  }, [start]);

  useEffect(() => {
    if (status !== 'watching') return;
    const tick = () => {
      if (document.visibilityState === 'visible') void scan();
    };
    const id = window.setInterval(tick, POLL_MS);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [status, scan]);

  /** Precisa vir de um clique: abre o seletor, ou reconfirma a permissão da pasta lembrada. */
  const connect = useCallback(async () => {
    if (!isSupported()) return;
    try {
      const remembered = handleRef.current;
      if (status === 'needs-permission' && remembered) {
        if ((await remembered.requestPermission({ mode: 'read' })) === 'granted') {
          sinceRef.current = Date.now() - LOOKBACK_MS;
          start(remembered);
          return;
        }
      }
      const dir = await (window as PickerWindow).showDirectoryPicker!({
        id: 'briefly-downloads',
        mode: 'read',
        startIn: 'downloads',
      });
      await idb('readwrite', (s) => s.put(dir, HANDLE_KEY));
      sinceRef.current = Date.now() - LOOKBACK_MS;
      start(dir);
    } catch {
      // usuário cancelou o seletor
    }
  }, [status, start]);

  const disconnect = useCallback(async () => {
    handleRef.current = null;
    setFolderName(null);
    setPending([]);
    setStatus('idle');
    await idb('readwrite', (s) => s.delete(HANDLE_KEY));
  }, []);

  /** Tira o aviso da lista e lembra dele para não reaparecer. */
  const dismiss = useCallback(
    (key: string) => {
      markSeen(key);
      setPending((prev) => prev.filter((p) => p.key !== key));
    },
    [markSeen]
  );

  return { status, folderName, pending, connect, disconnect, dismiss };
}
