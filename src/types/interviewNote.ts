export type LLMProvider = 'gemini' | 'openai' | 'claude';

export interface LLMConfig {
  provider: LLMProvider;
  apiKey: string;
  model?: string;
}

export interface PersonalData {
  name: string;
  linkedin?: string;
  education: string;
  age: string;
  familyContext: string;
}

export interface InterviewSkills {
  communication: string;
  softSkills: string[];
  hardSkills: string[];
}

export type CandidateDecisionStatus = 'avancar' | 'analise' | 'banco' | 'reprovado';

export interface DecisionStatusConfig {
  id: CandidateDecisionStatus;
  label: string;
  badgeLabel: string;
  color: string;
  bgColor: string;
  borderColor: string;
  emoji: string;
}

export const DECISION_STATUS_MAP: Record<CandidateDecisionStatus, DecisionStatusConfig> = {
  avancar: {
    id: 'avancar',
    label: 'Avançar para Entrevista com Gestor',
    badgeLabel: 'Aprovado para 2ª Etapa',
    color: '#065F46',
    bgColor: '#ECFDF5',
    borderColor: '#10B981',
    emoji: '🟢',
  },
  analise: {
    id: 'analise',
    label: 'Em Análise / Avaliar com Liderança',
    badgeLabel: 'Em Análise',
    color: '#92400E',
    bgColor: '#FFFBEB',
    borderColor: '#F59E0B',
    emoji: '🟡',
  },
  banco: {
    id: 'banco',
    label: 'Banco de Talentos',
    badgeLabel: 'Banco de Talentos',
    color: '#075985',
    bgColor: '#F0F9FF',
    borderColor: '#0284C7',
    emoji: '🔵',
  },
  reprovado: {
    id: 'reprovado',
    label: 'Não Aprovado nesta Etapa',
    badgeLabel: 'Não Aprovado',
    color: '#991B1B',
    bgColor: '#FEF2F2',
    borderColor: '#EF4444',
    emoji: '🔴',
  },
};

export interface FitEvaluation {
  culturalFit: number; // 1 a 5 (0 = não avaliado)
  technicalFit: number; // 1 a 5 (0 = não avaliado)
  culturalNotes?: string;
  technicalNotes?: string;
}

export const CULTURAL_FIT_LABELS: Record<number, string> = {
  1: 'Desalinhamento com valores essenciais',
  2: 'Alinhamento parcial / pontos de atenção',
  3: 'Alinhamento condizente com a cultura da empresa',
  4: 'Forte aderência cultural e comportamental',
  5: 'Fit cultural exemplar / embaixador dos valores',
};

export const TECHNICAL_FIT_LABELS: Record<number, string> = {
  1: 'Abaixo do nível técnico mínimo exigido',
  2: 'Gaps técnicos relevantes para o nível da vaga',
  3: 'Atende com segurança aos requisitos da posição',
  4: 'Sólido domínio técnico / perfil autônomo',
  5: 'Supera expectativas / referência técnica',
};

export function renderStarString(score: number): string {
  if (!score || score < 1) return 'Não avaliado';
  const clamped = Math.min(5, Math.max(1, Math.round(score)));
  return `${'⭐'.repeat(clamped)}${'☆'.repeat(5 - clamped)} (${clamped}/5)`;
}

export interface InterviewNoteData {
  personalData: PersonalData;
  professionalExperience: string;
  currentSalary: string;
  skills: InterviewSkills;
  nextStepsSuggestions: string[];
  observations: string;
  finalVerdict: string;
  decisionStatus?: CandidateDecisionStatus;
  fitEvaluation?: FitEvaluation;
  /** Quem realizou a entrevista e redigiu o parecer. */
  interviewer?: string;
}

/**
 * Formata os dados estruturados da anotação de entrevista exatamente no modelo padronizado
 */
export function formatInterviewNoteAsText(data: InterviewNoteData, roleHint?: string): string {
  const softSkillsStr = data.skills.softSkills.length > 0 
    ? data.skills.softSkills.join(', ')
    : 'Não informado';
    
  const hardSkillsStr = data.skills.hardSkills.length > 0 
    ? data.skills.hardSkills.join(', ')
    : 'Não informado';

  const nextStepsStr = data.nextStepsSuggestions.length > 0
    ? data.nextStepsSuggestions.map(s => `- ${s}`).join('\n')
    : 'Nenhum ponto específico registrado.';

  const statusStr = data.decisionStatus 
    ? `\nDecisão do RH: ${DECISION_STATUS_MAP[data.decisionStatus]?.emoji} ${DECISION_STATUS_MAP[data.decisionStatus]?.label}\n`
    : '';

  let fitSection = '';
  if (data.fitEvaluation && (data.fitEvaluation.culturalFit > 0 || data.fitEvaluation.technicalFit > 0)) {
    const cultStr = data.fitEvaluation.culturalFit > 0 
      ? `${renderStarString(data.fitEvaluation.culturalFit)}${data.fitEvaluation.culturalNotes ? ` - Obs: ${data.fitEvaluation.culturalNotes}` : ''}`
      : 'Não avaliado';
    const techStr = data.fitEvaluation.technicalFit > 0 
      ? `${renderStarString(data.fitEvaluation.technicalFit)}${data.fitEvaluation.technicalNotes ? ` - Obs: ${data.fitEvaluation.technicalNotes}` : ''}`
      : 'Não avaliado';
    fitSection = `\nAvaliação de Fit (Recrutador):\nFit Cultural: ${cultStr}\nFit Técnico: ${techStr}\n`;
  }

  return `Dados Pessoais
Nome: ${data.personalData.name || 'Não informado'}
Vaga: ${roleHint?.trim() || 'Não especificada'}
${data.interviewer ? `Entrevistador(a): ${data.interviewer}
` : ''}${data.personalData.linkedin ? `LinkedIn: ${data.personalData.linkedin}\n` : ''}Formação: ${data.personalData.education || 'Não informada'}
Idade: ${data.personalData.age || 'Não informada'}
Contexto familiar: ${data.personalData.familyContext || 'Não informado'}
${statusStr}${fitSection}
Experiências Profissionais:
${data.professionalExperience || 'Não informado'}

Salário Atual:
${data.currentSalary || 'Não informado'}

Skills
Comunicação: ${data.skills.communication || 'Não informada'}
Soft: ${softSkillsStr}
Hard: ${hardSkillsStr}

Sugestões do que investigar na próxima etapa:
${nextStepsStr}

Obs:
${data.observations || 'Nenhuma observação adicional.'}

Parecer final:
${data.finalVerdict || 'Não informado'}`.trim();
}

/**
 * Gera um resumo executivo condensado ideal para envio direto no Microsoft Teams ou WhatsApp
 */
export function formatInterviewNoteForMessaging(data: InterviewNoteData, roleHint?: string): string {
  const statusConfig = data.decisionStatus ? DECISION_STATUS_MAP[data.decisionStatus] : null;
  const statusLine = statusConfig ? `\n🎯 *Decisão:* ${statusConfig.emoji} *${statusConfig.label}*` : '';
  const hardSkillsPreview = data.skills.hardSkills.slice(0, 6).join(', ') || 'Não especificado';
  const nextStepsPreview = data.nextStepsSuggestions.slice(0, 3).map(s => `• ${s}`).join('\n') || 'Nenhuma pendência crítica.';

  let fitLines = '';
  if (data.fitEvaluation && (data.fitEvaluation.culturalFit > 0 || data.fitEvaluation.technicalFit > 0)) {
    const cultStars = data.fitEvaluation.culturalFit > 0 ? renderStarString(data.fitEvaluation.culturalFit) : 'N/A';
    const techStars = data.fitEvaluation.technicalFit > 0 ? renderStarString(data.fitEvaluation.technicalFit) : 'N/A';
    fitLines = `\n🌟 *Fit Cultural:* ${cultStars}\n💻 *Fit Técnico:* ${techStars}`;
    if (data.fitEvaluation.culturalNotes || data.fitEvaluation.technicalNotes) {
      const notes = [
        data.fitEvaluation.culturalNotes ? `Cult: "${data.fitEvaluation.culturalNotes}"` : '',
        data.fitEvaluation.technicalNotes ? `Téc: "${data.fitEvaluation.technicalNotes}"` : '',
      ].filter(Boolean).join(' | ');
      fitLines += `\n📝 *Notas de Fit:* ${notes}`;
    }
  }

  return `📋 *PARECER DE SELEÇÃO*
👤 *Candidato:* ${data.personalData.name || 'Candidato(a)'} ${data.personalData.age ? `(${data.personalData.age})` : ''}
💼 *Vaga:* ${roleHint || 'Não especificada'}${data.interviewer ? `
🧑‍💼 *Entrevistador(a):* ${data.interviewer}` : ''}${data.personalData.linkedin ? `\n🔗 *LinkedIn:* ${data.personalData.linkedin}` : ''}
🎓 *Formação:* ${data.personalData.education || 'Não informada'}${statusLine}${fitLines}
💰 *Salário / Pretensão:* ${data.currentSalary || 'Não informado'}

🛠️ *Hard Skills:*
${hardSkillsPreview}

💬 *Comunicação:*
${data.skills.communication || 'Boa articulação geral.'}

💡 *Pontos para Validação com o Gestor:*
${nextStepsPreview}

⭐ *Parecer Final:*
${data.finalVerdict || 'Sem parecer final registrado.'}

_Documento gerado pelo Briefly Lele_`.trim();
}
