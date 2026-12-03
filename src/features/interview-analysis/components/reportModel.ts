import type { CandidateDecisionStatus } from '@/types/interviewNote';

/**
 * Textos e cores do modelo de parecer. Compartilhado por PrintableInterviewReport
 * (impressão) e PdfInterviewReport (PDF salvo na pasta) para os dois não divergirem.
 */

export const REPORT_COLORS = {
  ink: '#101720',
  hint: '#4E709B',
  border: '#DAE2EC',
  labelBg: '#F5FAFC',
  cyan: '#09A8C9',
} as const;

export const REPORT_TITLE = 'Parecer de Entrevista';
/** Cidade que aparece antes da data no fim do parecer. Vazio = só a data. */
export const REPORT_CITY = '';

export const REPORT_HINTS = {
  culturalFit: 'Aderência aos valores e à cultura da empresa.',
  technicalFit: 'Aderência aos requisitos técnicos da vaga.',
  experience: 'Histórico relatado na entrevista.',
  communication: 'Clareza, fluência e articulação.',
  softSkills: 'Competências comportamentais observadas.',
  hardSkills: 'Ferramentas, tecnologias e conhecimentos.',
  nextSteps: 'Sugestões para a entrevista com o gestor.',
  observations: 'Modelo de trabalho, disponibilidade e outros.',
  decision: 'Decisão do RH nesta etapa.',
  finalVerdict: 'Síntese do recrutador sobre o candidato.',
} as const;

export const DECISION_OPTIONS: { id: CandidateDecisionStatus; label: string }[] = [
  { id: 'avancar', label: 'Avançar' },
  { id: 'analise', label: 'Em análise' },
  { id: 'banco', label: 'Banco de talentos' },
  { id: 'reprovado', label: 'Não aprovado' },
];

/** "6 de novembro de 2026." (com REPORT_CITY: "Cidade, 6 de novembro de 2026.") */
export function reportPlaceAndDate(date: Date = new Date()): string {
  const long = date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  return REPORT_CITY ? `${REPORT_CITY}, ${long}.` : `${long}.`;
}

/** Estrelas em texto: "★★★★☆". */
export function starsText(score: number): string {
  const n = Math.min(5, Math.max(0, Math.round(score || 0)));
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}

export function linkedinHref(raw?: string): string | undefined {
  if (!raw) return undefined;
  return raw.startsWith('http') ? raw : `https://${raw}`;
}
