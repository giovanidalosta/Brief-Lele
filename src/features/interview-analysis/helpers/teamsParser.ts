import type { TranscriptTurn } from '~types/recruiter';

/**
 * Utilitário para limpeza e estruturação de transcrições do Microsoft Teams (.vtt, .docx ou texto).
 */
export function parseTeamsTranscript(
  rawText: string,
  interviewerHint?: string,
  _candidateHint?: string
): { turns: TranscriptTurn[]; cleanedText: string; detectedSpeakers: string[] } {
  if (!rawText || !rawText.trim()) {
    return { turns: [], cleanedText: '', detectedSpeakers: [] };
  }

  // 1. Normaliza quebras de linha
  let text = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // 2. Remove cabeçalhos e metadados do WebVTT (somente linhas inteiras, ancoradas no início)
  text = text
    .replace(/^﻿?WEBVTT[^\n]*\n+/i, '')
    .replace(/^NOTE(?:[ \t][^\n]*)?\n(?:[^\n]+\n)*\n*/gm, '')
    .replace(/^X-TIMESTAMP-MAP=[^\n]*\n+/gim, '');

  const lines = text.split('\n');
  const turns: TranscriptTurn[] = [];
  const speakersSet = new Set<string>();

  // Expressões regulares para timestamps e identificadores de locutor
  // VTT timestamp: 00:00:01.000 --> 00:00:04.000
  const vttTimestampRegex = /^\d{2}:\d{2}(?::\d{2})?(?:\.\d{1,3})?\s*-->\s*\d{2}:\d{2}(?::\d{2})?(?:\.\d{1,3})?/;
  // Timestamp simples: [00:14] ou 14:22
  const inlineTimestampRegex = /^(?:\[)?\d{1,2}:\d{2}(?::\d{2})?(?:\])?/;
  // VTT speaker: <v Nome do Locutor>Texto...
  const vttVoiceTagRegex = /<v\s+([^>]+)>(.*)/i;
  // Speaker com dois pontos: Nome: Texto...
  const colonSpeakerRegex = /^([A-ZÀ-Ú][A-Za-zÀ-ÿ'.-]*(?:\s+[A-ZÀ-Úa-zà-ÿ][A-Za-zÀ-ÿ'.-]*){0,3}):\s*(.*)/;

  // Pré-passo: um "Nome:" só conta como locutor se aparecer ao menos 2 vezes na transcrição.
  // Evita tratar falas como "Resumindo: ..." ou "Exemplo: ..." como troca de falante.
  const colonCandidateCounts = new Map<string, number>();
  for (const line of lines) {
    const m = line.trim().match(colonSpeakerRegex);
    if (m && !m[1].toLowerCase().startsWith('http')) {
      const key = m[1].trim().toLowerCase();
      colonCandidateCounts.set(key, (colonCandidateCounts.get(key) || 0) + 1);
    }
  }
  const isColonSpeaker = (name: string) => (colonCandidateCounts.get(name.trim().toLowerCase()) || 0) >= 2;

  let currentSpeaker = '';
  let currentTimestamp = '';
  let currentTextBuffer: string[] = [];

  const flushCurrentTurn = () => {
    if (currentTextBuffer.length > 0) {
      const turnContent = currentTextBuffer.join(' ').trim();
      if (turnContent) {
        // Determina se é entrevistador ou candidato
        const isInterviewer =
          (interviewerHint && currentSpeaker.toLowerCase().includes(interviewerHint.toLowerCase())) ||
          (!interviewerHint && turns.length === 0); // Primeiro falante costuma ser entrevistador

        const role: 'interviewer' | 'candidate' = isInterviewer ? 'interviewer' : 'candidate';

        turns.push({
          speaker: role,
          speakerName: currentSpeaker || (role === 'interviewer' ? 'Entrevistador' : 'Candidato'),
          text: turnContent,
          timestamp: currentTimestamp || undefined,
        });
      }
      currentTextBuffer = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i].trim();

    if (!rawLine) continue;

    // Ignora linha se for apenas numeração sequencial do VTT (ex: "1", "2")
    if (/^\d+$/.test(rawLine)) continue;

    // Ignora identificadores de bloco/cue típicos do Microsoft Teams (ex: 86d61d00-90fc-4b1d-a6db-1c432bf1bf7b/9-1)
    if (/^[a-f0-9-]{20,}\/\d+(?:-\d+)?$/i.test(rawLine) || /^[a-f0-9-]{32,}$/i.test(rawLine)) {
      continue;
    }

    // Checa linha de timestamp do VTT
    if (vttTimestampRegex.test(rawLine)) {
      currentTimestamp = rawLine.split('-->')[0].trim();
      continue;
    }

    // Checa se há tag <v Locutor>
    const voiceMatch = rawLine.match(vttVoiceTagRegex);
    if (voiceMatch) {
      flushCurrentTurn();
      currentSpeaker = voiceMatch[1].trim();
      speakersSet.add(currentSpeaker);
      const textAfterTag = voiceMatch[2].replace(/<\/v>/gi, '').replace(/<[^>]+>/g, '').trim();
      if (textAfterTag) {
        currentTextBuffer.push(textAfterTag);
      }
      continue;
    }

    // Checa se é formato "Locutor: Fala"
    const colonMatch = rawLine.match(colonSpeakerRegex);
    if (colonMatch && !colonMatch[1].toLowerCase().startsWith('http') && isColonSpeaker(colonMatch[1])) {
      flushCurrentTurn();
      currentSpeaker = colonMatch[1].trim();
      speakersSet.add(currentSpeaker);
      const textAfterColon = colonMatch[2].replace(/<\/v>/gi, '').replace(/<[^>]+>/g, '').trim();
      if (textAfterColon) {
        currentTextBuffer.push(textAfterColon);
      }
      continue;
    }

    // Se tiver timestamp simples no início da linha, remove
    let cleanedLine = rawLine
      .replace(inlineTimestampRegex, '')
      .replace(/<\/v>/gi, '')
      .replace(/<[^>]+>/g, '')
      .trim();

    // Se a linha sobrou apenas UUID ou identificador residual, ignora
    if (/^[a-f0-9-]{20,}\/\d+(?:-\d+)?$/i.test(cleanedLine)) {
      continue;
    }

    // Adiciona ao buffer da fala atual
    if (cleanedLine) {
      currentTextBuffer.push(cleanedLine);
    }
  }

  flushCurrentTurn();

  // Gera texto contínuo e limpo formatado
  const cleanedText = turns
    .map((t) => `[${t.speakerName || (t.speaker === 'interviewer' ? 'Entrevistador' : 'Candidato')}]: ${t.text}`)
    .join('\n\n');

  return {
    turns,
    cleanedText,
    detectedSpeakers: Array.from(speakersSet),
  };
}

/**
 * Detecta se a transcrição informada contém artefatos brutos do Microsoft Teams / WebVTT
 */
export function detectTeamsFormat(rawText: string): boolean {
  if (!rawText || rawText.length < 20) return false;
  return (
    /WEBVTT/i.test(rawText) ||
    /<v\s+[^>]+>/i.test(rawText) ||
    /\d{2}:\d{2}(?::\d{2})?(?:\.\d{1,3})?\s*-->\s*\d{2}:\d{2}/m.test(rawText) ||
    /[a-f0-9-]{20,}\/\d+/i.test(rawText)
  );
}
