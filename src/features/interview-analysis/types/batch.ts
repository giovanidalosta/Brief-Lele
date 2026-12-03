import type { FitEvaluation, InterviewNoteData, LLMConfig } from '@/types/interviewNote';

export type BatchStatus = 'pendente' | 'gerando' | 'pronto' | 'erro';

export type BatchPhase = 'preparando' | 'gerando' | 'concluido';

/** Quantas entrevistas são processadas ao mesmo tempo (baixo para respeitar o limite do Gemini gratuito). */
export const BATCH_CONCURRENCY = 2;

export interface BatchCandidate {
  id: string;
  name: string;
  linkedin: string;
  transcript: string;
  fitEvaluation: FitEvaluation;
  sourceFileName?: string;
  /** Nome sugerido a partir do arquivo; some quando a pessoa edita o campo. */
  nameIsSuggestion?: boolean;
  status: BatchStatus;
  noteData?: InterviewNoteData;
  historyId?: string;
  /** Pasta onde o PDF foi gravado, ex.: "Pareceres/Lote - Vaga - 2026-11-04". */
  pdfFolder?: string;
  error?: string;
}

/** Dados compartilhados por todos os candidatos do lote. */
export interface BatchShared {
  roleHint: string;
  interviewer: string;
  config: LLMConfig;
}

export type MissingField = 'nome' | 'transcrição' | 'fit cultural' | 'fit técnico';

export function getMissingFields(c: BatchCandidate): MissingField[] {
  const missing: MissingField[] = [];
  if (!c.name.trim()) missing.push('nome');
  if (!c.transcript.trim()) missing.push('transcrição');
  if (!(c.fitEvaluation.culturalFit > 0)) missing.push('fit cultural');
  if (!(c.fitEvaluation.technicalFit > 0)) missing.push('fit técnico');
  return missing;
}

export function isCandidateComplete(c: BatchCandidate): boolean {
  return getMissingFields(c).length === 0;
}

let candidateCounter = 0;

export function createEmptyCandidate(partial: Partial<BatchCandidate> = {}): BatchCandidate {
  candidateCounter += 1;
  return {
    id: `batch_${Date.now()}_${candidateCounter}_${Math.random().toString(36).substring(2, 7)}`,
    name: '',
    linkedin: '',
    transcript: '',
    fitEvaluation: { culturalFit: 0, technicalFit: 0, culturalNotes: '', technicalNotes: '' },
    status: 'pendente',
    ...partial,
  };
}
