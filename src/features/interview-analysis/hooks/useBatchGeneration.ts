import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { InterviewNoteData } from '@/types/interviewNote';
import { generateInterviewNote, isAuthError, isTransientError, resolveModels } from '../api/llmService';
import {
  getInterviewHistory,
  saveInterviewToHistory,
  updateInterviewInHistory,
} from '../helpers/historyStorage';
import { runWithConcurrency, withRetry } from '../helpers/batchQueue';
import type { ImportedTranscript } from '../helpers/batchFileImport';
import {
  BATCH_CONCURRENCY,
  createEmptyCandidate,
  isCandidateComplete,
  type BatchCandidate,
  type BatchPhase,
  type BatchShared,
} from '../types/batch';

const AUTH_MESSAGE =
  'A chave de API foi recusada. A geração parou; os candidatos restantes continuam pendentes.';
const NO_KEY_MESSAGE = 'Informe a chave de API do provedor para gerar os pareceres.';
const RETRY_DELAYS_MS = [3000, 8000];

function errorText(err: unknown): string {
  return err instanceof Error ? err.message : 'erro desconhecido';
}

export interface BatchProgress {
  total: number;
  ready: number;
  failed: number;
  running: number;
}

export function useBatchGeneration(onHistoryChanged: () => void) {
  const [candidates, setCandidates] = useState<BatchCandidate[]>([]);
  const [running, setRunning] = useState(false);
  const [fatalError, setFatalError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const runningRef = useRef(false);
  // Cartões removidos enquanto o lote roda: a fila já os tem na lista, então o worker precisa pulá-los
  const removedIdsRef = useRef<Set<string>>(new Set());

  // Fechar a tela no meio do lote: para de iniciar novas chamadas
  useEffect(() => () => abortRef.current?.abort(), []);

  const patch = useCallback((id: string, changes: Partial<BatchCandidate>) => {
    setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, ...changes } : c)));
  }, []);

  const addCandidate = useCallback((partial?: Partial<BatchCandidate>) => {
    const candidate = createEmptyCandidate(partial);
    setCandidates((prev) => [...prev, candidate]);
    return candidate.id;
  }, []);

  const addFromImports = useCallback((items: ImportedTranscript[]) => {
    if (items.length === 0) return;
    setCandidates((prev) => [
      ...prev,
      ...items.map((item) =>
        createEmptyCandidate({
          name: item.suggestedName,
          nameIsSuggestion: true,
          transcript: item.transcript,
          sourceFileName: item.fileName,
        })
      ),
    ]);
  }, []);

  const updateCandidate = useCallback((id: string, changes: Partial<BatchCandidate>) => {
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        // Editar o nome confirma a sugestão vinda do arquivo
        const confirmsName = changes.name !== undefined && changes.nameIsSuggestion === undefined;
        return { ...c, ...changes, ...(confirmsName ? { nameIsSuggestion: false } : {}) };
      })
    );
  }, []);

  const removeCandidate = useCallback((id: string) => {
    // Cartão em geração não sai (a chamada já foi paga); os demais saem e não entram mais na fila
    setCandidates((prev) => {
      const target = prev.find((c) => c.id === id);
      if (!target || target.status === 'gerando') return prev;
      removedIdsRef.current.add(id);
      return prev.filter((c) => c.id !== id);
    });
  }, []);

  /** Gera os pareceres dos candidatos recebidos, com concorrência limitada e erros isolados por cartão. */
  const run = useCallback(
    async (targets: BatchCandidate[], shared: BatchShared) => {
      if (runningRef.current || targets.length === 0) return;

      if (!shared.config.apiKey || shared.config.apiKey.trim().length === 0) {
        setFatalError(NO_KEY_MESSAGE);
        return;
      }

      runningRef.current = true;
      setRunning(true);
      setFatalError(null);
      const controller = new AbortController();
      abortRef.current = controller;
      const targetIds = new Set(targets.map((t) => t.id));

      // Cartões com erro voltam à fila limpos
      setCandidates((prev) =>
        prev.map((c) => (targetIds.has(c.id) ? { ...c, status: 'pendente', error: undefined } : c))
      );

      try {
        let models: string[];
        try {
          models = await resolveModels(shared.config);
        } catch (err) {
          setFatalError(isAuthError(err) ? AUTH_MESSAGE : errorText(err));
          return;
        }

        await runWithConcurrency(
          targets,
          BATCH_CONCURRENCY,
          async (candidate) => {
            if (removedIdsRef.current.has(candidate.id)) return;
            patch(candidate.id, { status: 'gerando', error: undefined });
            try {
              const data = await withRetry(
                () =>
                  generateInterviewNote({
                    rawTranscript: candidate.transcript,
                    candidateName: candidate.name,
                    candidateLinkedin: candidate.linkedin,
                    interviewer: shared.interviewer,
                    roleHint: shared.roleHint,
                    fitEvaluation: candidate.fitEvaluation,
                    config: shared.config,
                    models,
                  }),
                { delaysMs: RETRY_DELAYS_MS, isRetryable: isTransientError, signal: controller.signal }
              );

              const item = saveInterviewToHistory(data, shared.roleHint, { skipDedupe: true });
              // saveInterviewToHistory registra a falha de escrita e segue; confere se gravou de fato
              const persisted = getInterviewHistory().some((h) => h.id === item.id);
              patch(candidate.id, {
                status: 'pronto',
                noteData: data,
                historyId: persisted ? item.id : undefined,
                error: persisted
                  ? undefined
                  : `O parecer de ${candidate.name} foi gerado, mas não coube no histórico do navegador. Copie ou exporte antes de fechar a página.`,
              });
              onHistoryChanged();
            } catch (err) {
              if (isAuthError(err)) {
                setFatalError(AUTH_MESSAGE);
                patch(candidate.id, { status: 'pendente' });
                controller.abort();
                return;
              }
              patch(candidate.id, {
                status: 'erro',
                error: `Não foi possível gerar o parecer de ${candidate.name}: ${errorText(err)}. Tente novamente.`,
              });
            }
          },
          { signal: controller.signal }
        );
      } finally {
        // Nada fica preso em "gerando" (cancelamento ou falha inesperada)
        setCandidates((prev) =>
          prev.map((c) => (targetIds.has(c.id) && c.status === 'gerando' ? { ...c, status: 'pendente' } : c))
        );
        runningRef.current = false;
        setRunning(false);
      }
    },
    [patch, onHistoryChanged]
  );

  const generate = useCallback(
    (shared: BatchShared) => {
      const pending = candidates.filter((c) => c.status === 'pendente');
      if (pending.length === 0 || !pending.every(isCandidateComplete)) return Promise.resolve();
      return run(pending, shared);
    },
    [candidates, run]
  );

  const retry = useCallback(
    (id: string, shared: BatchShared) => {
      const target = candidates.find((c) => c.id === id && c.status === 'erro' && isCandidateComplete(c));
      return target ? run([target], shared) : Promise.resolve();
    },
    [candidates, run]
  );

  const retryFailed = useCallback(
    (shared: BatchShared) => {
      const failed = candidates.filter((c) => c.status === 'erro' && isCandidateComplete(c));
      return run(failed, shared);
    },
    [candidates, run]
  );

  const cancel = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  /** Aplica uma edição do parecer aberto e mantém o histórico em sincronia. */
  const updateNote = useCallback(
    (id: string, updater: (prev: InterviewNoteData) => InterviewNoteData) => {
      const current = candidates.find((c) => c.id === id);
      if (!current?.noteData) return;
      const updated = updater(current.noteData);
      if (current.historyId && !getInterviewHistory().some((h) => h.id === current.historyId)) {
        // O limite de 50 itens do histórico já o expulsou: a edição fica só nesta sessão e a pessoa precisa saber
        patch(id, {
          noteData: updated,
          historyId: undefined,
          error: `O parecer de ${current.name} saiu do histórico (limite de 50 itens). As edições não estão salvas: copie ou exporte antes de fechar a página.`,
        });
        return;
      }
      patch(id, { noteData: updated });
      if (current.historyId) {
        updateInterviewInHistory(current.historyId, updated);
        onHistoryChanged();
      }
    },
    [candidates, patch, onHistoryChanged]
  );

  const pending = useMemo(() => candidates.filter((c) => c.status === 'pendente'), [candidates]);
  const incompleteCount = useMemo(() => pending.filter((c) => !isCandidateComplete(c)).length, [pending]);
  const canGenerate = !running && pending.length > 0 && incompleteCount === 0;

  const progress = useMemo<BatchProgress>(
    () => ({
      total: candidates.length,
      ready: candidates.filter((c) => c.status === 'pronto').length,
      failed: candidates.filter((c) => c.status === 'erro').length,
      running: candidates.filter((c) => c.status === 'gerando').length,
    }),
    [candidates]
  );

  const phase: BatchPhase = running
    ? 'gerando'
    : pending.length === 0 && progress.ready + progress.failed > 0
      ? 'concluido'
      : 'preparando';

  return {
    candidates,
    phase,
    fatalError,
    progress,
    pendingCount: pending.length,
    incompleteCount,
    canGenerate,
    addCandidate,
    addFromImports,
    updateCandidate,
    removeCandidate,
    generate,
    cancel,
    retry,
    retryFailed,
    updateNote,
  };
}
