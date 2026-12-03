/**
 * Salva PDFs numa pasta escolhida pelo usuário (ex.: pasta sincronizada do OneDrive)
 * usando a File System Access API (Chrome/Edge). O handle da pasta fica no IndexedDB.
 */

import type { InterviewNoteData } from '@/types/interviewNote';

const DB_NAME = 'briefly_fs';
const STORE = 'handles';
const KEY = 'pareceres_dir';

type PermMode = { mode: 'readwrite' };
type DirHandle = FileSystemDirectoryHandle & {
  queryPermission(d: PermMode): Promise<PermissionState>;
  requestPermission(d: PermMode): Promise<PermissionState>;
};

export const isFolderSaveSupported = (): boolean =>
  typeof window !== 'undefined' && 'showDirectoryPicker' in window;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet<T>(): Promise<T | undefined> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE).objectStore(STORE).get(KEY);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(value: FileSystemDirectoryHandle): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(value, KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getStoredHandle(): Promise<DirHandle | null> {
  try {
    return ((await idbGet<DirHandle>()) ?? null);
  } catch {
    return null;
  }
}

/** Nome da pasta configurada (ou null). Não exige permissão. */
export async function getSavedFolderName(): Promise<string | null> {
  return (await getStoredHandle())?.name ?? null;
}

/** Abre o seletor de pastas e guarda a escolha. Precisa de clique do usuário. */
export async function pickFolder(): Promise<string | null> {
  const picker = (window as unknown as {
    showDirectoryPicker: (o?: object) => Promise<FileSystemDirectoryHandle>;
  }).showDirectoryPicker;
  try {
    const handle = await picker({ id: 'briefly-pareceres', mode: 'readwrite' });
    await idbSet(handle);
    return handle.name;
  } catch (err) {
    if ((err as DOMException)?.name === 'AbortError') return null;
    throw err;
  }
}

/**
 * Devolve o handle com permissão de escrita.
 * `interactive=false` nunca abre prompt (serve para o salvamento automático).
 */
async function getWritableHandle(interactive: boolean): Promise<DirHandle | null> {
  const handle = await getStoredHandle();
  if (!handle) return null;
  const opts: PermMode = { mode: 'readwrite' };
  if ((await handle.queryPermission(opts)) === 'granted') return handle;
  if (!interactive) return null;
  return (await handle.requestPermission(opts)) === 'granted' ? handle : null;
}

export type FolderAccess = 'ok' | 'no-folder' | 'no-permission';

/** Garante permissão de escrita. Em modo interativo, chame logo no clique (antes de qualquer await longo). */
export async function ensureFolderAccess(interactive: boolean): Promise<FolderAccess> {
  if (!(await getStoredHandle())) return 'no-folder';
  return (await getWritableHandle(interactive)) ? 'ok' : 'no-permission';
}

async function uniqueName(dir: FileSystemDirectoryHandle, filename: string): Promise<string> {
  const base = filename.replace(/\.pdf$/i, '');
  let candidate = filename;
  for (let i = 2; i < 1000; i++) {
    try {
      await dir.getFileHandle(candidate);
      candidate = `${base} (${i}).pdf`;
    } catch {
      return candidate; // NotFoundError → nome livre
    }
  }
  return candidate;
}

export type SaveResult =
  | { status: 'saved'; filename: string; folder: string }
  | { status: 'no-folder' }
  | { status: 'no-permission' };

/**
 * Grava o PDF na pasta configurada, sem sobrescrever arquivos existentes.
 * Com `subfolder`, grava numa subpasta (criada se não existir) dentro da pasta configurada.
 */
export async function savePdfToFolder(
  blob: Blob,
  filename: string,
  interactive: boolean,
  subfolder?: string,
): Promise<SaveResult> {
  const stored = await getStoredHandle();
  if (!stored) return { status: 'no-folder' };
  const root = await getWritableHandle(interactive);
  if (!root) return { status: 'no-permission' };

  const dir = subfolder ? await root.getDirectoryHandle(subfolder, { create: true }) : root;
  const finalName = await uniqueName(dir, filename);
  const file = await dir.getFileHandle(finalName, { create: true });
  const writable = await file.createWritable();
  await writable.write(blob);
  await writable.close();
  return { status: 'saved', filename: finalName, folder: subfolder ? `${root.name}/${subfolder}` : root.name };
}

/** Nome da subpasta de um lote: "Lote - <vaga> - AAAA-MM-DD" (a vaga é opcional). */
export function buildBatchFolderName(role?: string, date: Date = new Date()): string {
  const clean = (role || '').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();
  const pad = (n: number) => String(n).padStart(2, '0');
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  // Windows não aceita nome terminado em ponto ou espaço
  return ['Lote', clean, day].filter(Boolean).join(' - ').replace(/[. ]+$/, '');
}

export function buildPdfFileName(candidate?: string, role?: string): string {
  const clean = (v?: string) => (v || '').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();
  return `${['Parecer', clean(candidate), clean(role)].filter(Boolean).join(' - ')}.pdf`;
}

/** Gera o PDF (texto real) do parecer. Carrega o renderizador só na hora de salvar. */
export async function renderNoteToPdfBlob(noteData: InterviewNoteData, roleHint?: string): Promise<Blob> {
  const [{ pdf }, { createElement }, { PdfInterviewReport }] = await Promise.all([
    import('@react-pdf/renderer'),
    import('react'),
    import('../components/PdfInterviewReport'),
  ]);
  // O componente devolve um <Document>, mas o TS só vê o wrapper
  return pdf(createElement(PdfInterviewReport, { noteData, roleHint }) as never).toBlob();
}
