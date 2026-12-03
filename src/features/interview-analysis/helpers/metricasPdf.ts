/**
 * Dados de métricas, gravados no campo "Assunto" (Subject) do PDF do parecer.
 *
 * Mesmo formato da skill parecer-entrevista (parecer/metricas.py): o painel lê os PDFs da pasta
 * compartilhada e conta cada entrevista uma vez. Não leva nome, idade, salário nem contexto familiar.
 * O protocolo é calculado de candidato + vaga + dia com a MESMA fórmula do Python (FNV-1a 64 bits),
 * para que o mesmo parecer regravado (aqui ou na skill) conte uma vez só.
 */
import type { InterviewNoteData } from '@/types/interviewNote';

export const PREFIXO_METRICAS = 'briefly-metricas:';

/** Sem acento, minúsculo, sem pontuação nem espaços repetidos (igual a metricas.chave). */
export function chave(texto: string | undefined | null): string {
  return (texto ?? '')
    .normalize('NFD')
    .replace(/\p{Mn}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function fnv1a64(texto: string): string {
  let h = 0xcbf29ce484222325n;
  for (const b of new TextEncoder().encode(texto)) {
    h ^= BigInt(b);
    h = (h * 0x100000001b3n) & 0xffffffffffffffffn;
  }
  return h.toString(16).padStart(16, '0');
}

export function protocolo(candidato: string, vaga: string, dia: string): string {
  return fnv1a64(`${chave(candidato)}|${chave(vaga)}|${dia}`).slice(0, 12);
}

/** Data de hoje no horário de Brasília (AAAA-MM-DD). */
export function diaBrasilia(agora: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(agora);
}

const nota = (n: number | undefined) => (typeof n === 'number' && n > 0 ? Math.round(n) : null);

export function montarMetricas(noteData: InterviewNoteData, vaga: string | undefined, agora: Date = new Date()) {
  const dia = diaBrasilia(agora);
  const v = (vaga ?? '').trim();
  return {
    tipo: 'parecer-entrevista',
    versao_formato: 1,
    origem: 'briefly-lele',
    protocolo: protocolo(noteData.personalData?.name ?? '', v, dia),
    gerado_em: agora.toISOString(),
    data: dia,
    vaga: v,
    entrevistador: (noteData.interviewer ?? '').trim(),
    decisao: noteData.decisionStatus ?? '',
    fit_comportamental: nota(noteData.fitEvaluation?.culturalFit),
    fit_tecnico: nota(noteData.fitEvaluation?.technicalFit),
    duracao_min: null,
  };
}

/** Texto do Subject do PDF. Nunca impede o PDF de sair: em caso de erro, devolve vazio. */
export function assuntoMetricas(noteData: InterviewNoteData, vaga: string | undefined): string {
  try {
    return PREFIXO_METRICAS + JSON.stringify(montarMetricas(noteData, vaga));
  } catch {
    return '';
  }
}
