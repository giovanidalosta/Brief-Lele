import React, { useCallback, useState } from 'react';
import { Box, Button, Collapse, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Settings2 } from 'lucide-react';
import type { LLMConfig } from '@/types/interviewNote';
import { useBatchGeneration } from '../hooks/useBatchGeneration';
import { readTranscriptFiles } from '../helpers/batchFileImport';
import { DownloadsInbox } from './DownloadsInbox';
import { getInterviewHistory, MAX_HISTORY_ITEMS } from '../helpers/historyStorage';
import { isCandidateComplete } from '../types/batch';
import { LlmConfigPanel } from './LlmConfigPanel';
import { BatchSharedFields } from './BatchSharedFields';
import { BatchCandidateList } from './BatchCandidateList';
import { BatchActionBar } from './BatchActionBar';
import { NoteResultSection } from './NoteResultSection';

interface BatchWorkspaceProps {
  llmConfig: LLMConfig;
  setLlmConfig: React.Dispatch<React.SetStateAction<LLMConfig>>;
  /** Entrevistador(a): compartilhado com o modo Individual, que já o persiste. */
  interviewer: string;
  setInterviewer: (value: string) => void;
  /** Avisa o App para reler o histórico (cada parecer pronto é salvo nele). */
  onHistoryChanged: () => void;
}

const REJECT_REASON = {
  tipo: 'formato não aceito. Use .txt, .vtt ou .docx.',
  vazio: 'o arquivo está vazio.',
} as const;

export const BatchWorkspace: React.FC<BatchWorkspaceProps> = ({
  llmConfig,
  setLlmConfig,
  interviewer,
  setInterviewer,
  onHistoryChanged,
}) => {
  const theme = useTheme();
  const isLg = useMediaQuery(theme.breakpoints.up('lg'));
  const batch = useBatchGeneration(onHistoryChanged);

  const [roleHint, setRoleHint] = useState('');
  const [interviewerError, setInterviewerError] = useState<string | null>(null);
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  // Em telas estreitas a configuração fica recolhida, a menos que ainda falte a chave
  const [configOpen, setConfigOpen] = useState(() => !llmConfig.apiKey);

  const locked = batch.phase === 'gerando';
  const openCandidate = openId ? batch.candidates.find((c) => c.id === openId && c.noteData) : undefined;
  const shared = { roleHint, interviewer: interviewer.trim(), config: llmConfig };

  const handleGenerate = () => {
    if (!interviewer.trim()) {
      setInterviewerError('Informe quem realizou as entrevistas e o parecer.');
      setConfigOpen(true);
      return;
    }
    setInterviewerError(null);
    // O histórico guarda no máximo MAX_HISTORY_ITEMS: avisa antes de expulsar pareceres antigos
    const overflow = getInterviewHistory().length + batch.pendingCount - MAX_HISTORY_ITEMS;
    if (
      overflow > 0 &&
      !window.confirm(
        `O histórico guarda até ${MAX_HISTORY_ITEMS} pareceres. Gerar este lote vai remover os ${overflow} mais antigos. Continuar?`
      )
    ) {
      return;
    }
    void batch.generate(shared);
  };

  const handleImport = async (files: File[]) => {
    try {
      const { accepted, rejected } = await readTranscriptFiles(files);
      batch.addFromImports(accepted);
      setImportNotice(
        rejected.length > 0 ? rejected.map((r) => `${r.fileName}: ${REJECT_REASON[r.reason]}`).join('\n') : null
      );
    } catch {
      setImportNotice('Não foi possível ler os arquivos. Tente novamente.');
    }
  };

  const handleFocusHandled = useCallback(() => setFocusId(null), []);

  const goToFirstIncomplete = () => {
    const first = batch.candidates.find((c) => c.status === 'pendente' && !isCandidateComplete(c));
    if (first) setFocusId(first.id);
  };

  const showConfig = isLg || configOpen;

  return (
    <Box
      className="recruiter-main-grid"
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', lg: 'minmax(320px, 0.8fr) 1.4fr' },
        gap: 3.5,
        alignItems: 'start',
      }}
    >
      {/* Coluna esquerda: configuração da IA e dados do lote */}
      <Box
        className="no-print recruiter-input-column"
        sx={{ display: 'flex', flexDirection: 'column', gap: 2, position: { lg: 'sticky' }, top: { lg: 16 } }}
      >
        {!isLg && (
          <Button
            variant="outlined"
            startIcon={<Settings2 size={16} />}
            onClick={() => setConfigOpen((v) => !v)}
            aria-expanded={configOpen}
            sx={{ alignSelf: 'flex-start' }}
          >
            {configOpen ? 'Ocultar configuração e dados do lote' : 'Configuração e dados do lote'}
          </Button>
        )}
        <Collapse in={showConfig} unmountOnExit={false}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <LlmConfigPanel llmConfig={llmConfig} setLlmConfig={setLlmConfig} />
            <BatchSharedFields
              roleHint={roleHint}
              setRoleHint={setRoleHint}
              interviewer={interviewer}
              setInterviewer={(value) => {
                setInterviewer(value);
                if (value.trim()) setInterviewerError(null);
              }}
              interviewerError={interviewerError}
              disabled={locked}
            />
          </Box>
        </Collapse>
      </Box>

      {/* Coluna direita: lista do lote ou o parecer aberto */}
      {openCandidate?.noteData ? (
        <Box id="resultado-lote" className="recruiter-result-column">
          <NoteResultSection
            noteData={openCandidate.noteData}
            setNoteData={(updater) => batch.updateNote(openCandidate.id, updater)}
            roleHint={roleHint}
            onReset={() => setOpenId(null)}
            resetLabel="Voltar ao lote"
            resetTooltip="Voltar ao lote. Os pareceres ficam salvos no histórico."
          />
        </Box>
      ) : (
        <Box className="no-print" sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <Box sx={{ mb: 1.5 }}>
            <DownloadsInbox
              disabled={locked}
              onImport={({ fileName, name, transcript }) =>
                batch.addFromImports([{ fileName, suggestedName: name, transcript }])
              }
            />
          </Box>
          <BatchCandidateList
            candidates={batch.candidates}
            onAdd={() => {
              const id = batch.addCandidate();
              setFocusId(id);
            }}
            onImport={handleImport}
            importNotice={importNotice}
            onChange={batch.updateCandidate}
            onRemove={batch.removeCandidate}
            onRetry={(id) => void batch.retry(id, shared)}
            onOpen={setOpenId}
            locked={locked}
            focusId={focusId}
            onFocusHandled={handleFocusHandled}
          />
          <BatchActionBar
            candidates={batch.candidates}
            phase={batch.phase}
            pendingCount={batch.pendingCount}
            incompleteCount={batch.incompleteCount}
            canGenerate={batch.canGenerate}
            fatalError={batch.fatalError}
            pdfNotice={batch.pdfNotice}
            onSavePendingPdfs={() => void batch.savePendingPdfs(roleHint)}
            onGenerate={handleGenerate}
            onCancel={batch.cancel}
            onRetryFailed={() => void batch.retryFailed(shared)}
            onGoToFirstIncomplete={goToFirstIncomplete}
            onGoToCandidate={setFocusId}
          />
        </Box>
      )}
    </Box>
  );
};
