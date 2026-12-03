export interface ImportedTranscript {
  fileName: string;
  suggestedName: string;
  transcript: string;
}

export interface RejectedFile {
  fileName: string;
  reason: 'tipo' | 'vazio';
}

export const ACCEPTED_EXTENSION = /\.(txt|vtt|docx)$/i;

/** Valor para o atributo `accept` dos inputs de arquivo. */
export const ACCEPT_ATTR = '.txt,.vtt,.docx';

/** "lucas_silveira.vtt" -> "lucas silveira" */
export function suggestNameFromFileName(fileName: string): string {
  return fileName
    .replace(/\.[^./\\]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Nome do candidato a partir do arquivo baixado do Teams/OneDrive:
 * "Luana de Brito - Entrevista - Vaga [Suporte]-20261104_092403-Transcrição da Reunião.vtt" -> "Luana de Brito".
 * Também aceita a versão curta do OneDrive: "Luana de Brito - Entrevista - Vaga [Suporte].vtt".
 * Sem o padrão do Teams, cai no comportamento genérico.
 */
export function suggestNameFromTeamsFileName(fileName: string): string {
  const base = fileName.replace(/\.[^./\\]+$/, '');
  const isTeams =
    /-\d{8}_\d{6}/.test(base) ||
    /transcri[çc][ãa]o da reuni[ãa]o/i.test(base) ||
    /\s+-\s+(?:entrevista|interview)\b/i.test(base);
  if (!isTeams) return suggestNameFromFileName(fileName);

  const beforeStamp = base.split(/-\d{8}_\d{6}/)[0];
  const beforeKeyword = beforeStamp.split(/\s+-\s+(?:entrevista|interview)\b/i)[0];
  const name = beforeKeyword
    .replace(/transcri[çc][ãa]o da reuni[ãa]o/gi, '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return name || suggestNameFromFileName(fileName);
}

/** Lê o texto de um .txt/.vtt/.docx. .docx passa pelo mammoth (carregado sob demanda). */
export async function readTranscriptFile(file: File): Promise<string> {
  if (/\.docx$/i.test(file.name)) {
    const mammoth = await import('mammoth');
    const { value } = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return value;
  }
  return file.text();
}

/** Lê vários arquivos .txt/.vtt/.docx, preservando a ordem; separa os que não servem. */
export async function readTranscriptFiles(
  files: File[]
): Promise<{ accepted: ImportedTranscript[]; rejected: RejectedFile[] }> {
  const accepted: ImportedTranscript[] = [];
  const rejected: RejectedFile[] = [];

  const results = await Promise.all(
    files.map(async (file) => {
      if (!ACCEPTED_EXTENSION.test(file.name)) {
        return { file, kind: 'tipo' as const };
      }
      let text = '';
      try {
        text = await readTranscriptFile(file);
      } catch {
        return { file, kind: 'vazio' as const };
      }
      if (!text.trim()) return { file, kind: 'vazio' as const };
      return { file, kind: 'ok' as const, text };
    })
  );

  for (const r of results) {
    if (r.kind === 'ok') {
      accepted.push({
        fileName: r.file.name,
        suggestedName: suggestNameFromTeamsFileName(r.file.name),
        transcript: r.text,
      });
    } else {
      rejected.push({ fileName: r.file.name, reason: r.kind });
    }
  }

  return { accepted, rejected };
}
