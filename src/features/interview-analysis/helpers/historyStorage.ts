import type { InterviewNoteData } from '@/types/interviewNote';
import type { InterviewHistoryItem } from '../types/history';

const STORAGE_KEY = 'recruiter_candidate_history_v1';
export const MAX_HISTORY_ITEMS = 50;

/**
 * Recupera o histórico de entrevistas salvas no localStorage
 */
export function getInterviewHistory(): InterviewHistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [];
  } catch (error) {
    console.error('Falha ao ler histórico de entrevistas do localStorage:', error);
    return [];
  }
}

/**
 * Salva ou atualiza uma análise de candidato no histórico local
 */
export function saveInterviewToHistory(
  noteData: InterviewNoteData,
  roleHint?: string,
  options: { skipDedupe?: boolean } = {}
): InterviewHistoryItem {
  const currentHistory = getInterviewHistory();
  const candidateName = noteData.personalData.name?.trim() || 'Candidato(a)';
  
  // Resumo breve para o snippet
  const snippet = noteData.finalVerdict?.slice(0, 120) ||
    noteData.professionalExperience?.slice(0, 120) ||
    'Análise concluída';

  const newItem: InterviewHistoryItem = {
    id: `interview_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    createdAt: new Date().toISOString(),
    timestamp: Date.now(),
    candidateName,
    roleHint: roleHint?.trim() || undefined,
    decisionStatus: noteData.decisionStatus,
    summarySnippet: snippet,
    noteData,
  };

  // Evita duplicar se acabou de salvar o mesmo candidato com mesmo nome há menos de 1 minuto
  // (o lote desliga isso: candidatos distintos podem ter o mesmo nome)
  const filtered = options.skipDedupe
    ? currentHistory
    : currentHistory.filter(
        (item) =>
          !(item.candidateName.toLowerCase() === candidateName.toLowerCase() && Date.now() - item.timestamp < 60000)
      );

  const updatedHistory = [newItem, ...filtered].slice(0, MAX_HISTORY_ITEMS);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedHistory));
  } catch (error) {
    console.error('Falha ao persistir histórico no localStorage:', error);
  }

  return newItem;
}

/**
 * Atualiza os dados de uma anotação já salva (ex.: após edição do parecer)
 */
export function updateInterviewInHistory(id: string, noteData: InterviewNoteData): InterviewHistoryItem[] {
  const current = getInterviewHistory();
  const updated = current.map((item) =>
    item.id === id
      ? {
          ...item,
          decisionStatus: noteData.decisionStatus,
          summarySnippet:
            noteData.finalVerdict?.slice(0, 120) || noteData.professionalExperience?.slice(0, 120) || item.summarySnippet,
          noteData,
        }
      : item
  );
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('Falha ao atualizar histórico após edição:', error);
  }
  return updated;
}

/**
 * Remove um item específico do histórico
 */
export function deleteInterviewFromHistory(id: string): InterviewHistoryItem[] {
  const current = getInterviewHistory();
  const updated = current.filter((item) => item.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('Falha ao atualizar histórico após exclusão:', error);
  }
  return updated;
}

/**
 * Limpa todo o histórico de candidatos locais
 */
export function clearInterviewHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Falha ao limpar histórico:', error);
  }
}
