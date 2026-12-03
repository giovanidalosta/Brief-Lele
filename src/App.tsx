import React, { useState, useCallback, Suspense, useEffect, useMemo } from 'react';
import { ThemeProvider, CssBaseline, Box, Container, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { User, Users } from 'lucide-react';
import { createAppTheme } from '@/theme/appTheme';
import Header from '~components/Header';
import Footer from '~components/Footer';
import SuspenseLoader from '~components/SuspenseLoader';
import { NoteInputSection } from '~features/interview-analysis/components/NoteInputSection';
import { NoteResultSection } from '~features/interview-analysis/components/NoteResultSection';
import { FitEvaluationPanel } from '~features/interview-analysis/components/FitEvaluationPanel';
import { generateInterviewNote } from '~features/interview-analysis/api/llmService';
import { SAMPLE_INTERVIEW_NOTES } from '@/shared/sampleInterviewNotes';
import type { InterviewNoteData, LLMConfig, LLMProvider, FitEvaluation } from '@/types/interviewNote';
import { HistoryDrawer } from '~features/interview-analysis/components/HistoryDrawer';
import { BatchWorkspace } from '~features/interview-analysis/components/BatchWorkspace';
import type { InterviewHistoryItem } from '~features/interview-analysis/types/history';
import {
  getInterviewHistory,
  saveInterviewToHistory,
  deleteInterviewFromHistory,
  clearInterviewHistory,
  updateInterviewInHistory,
} from '~features/interview-analysis/helpers/historyStorage';

export const App: React.FC = () => {
  // Configuração da LLM com persistência por provedor
  const [llmConfig, setLlmConfig] = useState<LLMConfig>(() => {
    const savedProvider = (localStorage.getItem('recruiter_default_provider') as LLMProvider) || 'gemini';
    const savedKey = localStorage.getItem(`recruiter_api_key_${savedProvider}`) || '';
    return {
      provider: savedProvider,
      apiKey: savedKey,
      model: undefined,
    };
  });

  // Modo de uso: um parecer por vez (Individual) ou vários para a mesma vaga (Lote)
  const [mode, setMode] = useState<'single' | 'batch'>('single');
  // O lote só monta na primeira visita e depois fica montado (esconde, não desmonta) para não perder o andamento
  const [batchMounted, setBatchMounted] = useState(false);

  const [transcript, setTranscript] = useState<string>('');
  const [candidateName, setCandidateName] = useState<string>('');
  const [candidateLinkedin, setCandidateLinkedin] = useState<string>('');
  // Quem entrevistou: lembrado entre sessões, já que costuma ser a mesma pessoa
  const [interviewerName, setInterviewerName] = useState<string>(() => {
    try {
      return localStorage.getItem('recruiter_interviewer_name') || '';
    } catch {
      return '';
    }
  });
  const [roleHint, setRoleHint] = useState<string>('');
  const [fitEvaluation, setFitEvaluation] = useState<FitEvaluation>({
    culturalFit: 0,
    technicalFit: 0,
    culturalNotes: '',
    technicalNotes: '',
  });
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [noteData, setNoteData] = useState<InterviewNoteData | null>(null);
  const [autoSavePending, setAutoSavePending] = useState(false);
  const [activeSampleId, setActiveSampleId] = useState<string>('');
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);

  // Histórico local de análises de candidatos
  const [history, setHistory] = useState<InterviewHistoryItem[]>(() => getInterviewHistory());
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);

  // Modo Noturno / Claro com persistência (Padrão: dark)
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('recruiter_theme_mode');
    return saved === 'light' ? 'light' : 'dark';
  });

  const toggleThemeMode = useCallback(() => {
    setThemeMode((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('recruiter_theme_mode', next);
      return next;
    });
  }, []);

  const theme = useMemo(() => createAppTheme(themeMode), [themeMode]);

  useEffect(() => {
    try {
      localStorage.setItem('recruiter_interviewer_name', interviewerName);
    } catch {
      // armazenamento indisponível: o campo continua funcionando só nesta sessão
    }
  }, [interviewerName]);

  // Sincroniza o provedor preferido no localStorage
  useEffect(() => {
    localStorage.setItem('recruiter_default_provider', llmConfig.provider);
  }, [llmConfig.provider]);

  // Manipulação de histórico
  const handleSelectHistoryItem = useCallback((item: InterviewHistoryItem) => {
    setNoteData(item.noteData);
    setCandidateName(item.noteData.personalData.name || '');
    setCandidateLinkedin(item.noteData.personalData.linkedin || '');
    setRoleHint(item.roleHint || '');
    if (item.noteData.interviewer) setInterviewerName(item.noteData.interviewer);
    if (item.noteData.fitEvaluation) {
      setFitEvaluation(item.noteData.fitEvaluation);
    } else {
      setFitEvaluation({ culturalFit: 0, technicalFit: 0, culturalNotes: '', technicalNotes: '' });
    }
    setActiveSampleId('');
    setActiveHistoryId(item.id);
    setError(null);
    setIsHistoryOpen(false);
    // O histórico abre o parecer na tela individual
    setMode('single');

    setTimeout(() => {
      const resultEl = document.getElementById('resultado-anotacao');
      if (resultEl) {
        resultEl.scrollIntoView({ behavior: 'smooth' });
      }
    }, 150);
  }, []);

  const handleDeleteHistory = useCallback((id: string) => {
    const updated = deleteInterviewFromHistory(id);
    setHistory(updated);
  }, []);

  const handleClearHistory = useCallback(() => {
    clearInterviewHistory();
    setHistory([]);
  }, []);

  // Carregar cenário de exemplo
  const handleLoadSample = useCallback((sampleId: string) => {
    const found = SAMPLE_INTERVIEW_NOTES.find((s) => s.id === sampleId);
    if (!found) return;

    setActiveSampleId(found.id);
    setActiveHistoryId(null);
    setTranscript(found.transcript);
    setCandidateName(found.candidateName || found.noteData.personalData.name || '');
    setCandidateLinkedin(found.candidateLinkedin || found.noteData.personalData.linkedin || '');
    setRoleHint(found.roleHint);
    setNoteData(found.noteData);
    if (found.noteData.fitEvaluation) {
      setFitEvaluation(found.noteData.fitEvaluation);
    }
    setError(null);

    // Scroll suave para visualização
    setTimeout(() => {
      const resultEl = document.getElementById('resultado-anotacao');
      if (resultEl) {
        resultEl.scrollIntoView({ behavior: 'smooth' });
      }
    }, 150);
  }, []);

  // Testar demonstração rápida sem chave
  const handleDemoTest = useCallback(() => {
    const defaultSample = SAMPLE_INTERVIEW_NOTES[0];
    setActiveSampleId(defaultSample.id);
    setActiveHistoryId(null);
    setTranscript(defaultSample.transcript);
    setCandidateName(defaultSample.candidateName || defaultSample.noteData.personalData.name || '');
    setCandidateLinkedin(defaultSample.candidateLinkedin || defaultSample.noteData.personalData.linkedin || '');
    setRoleHint(defaultSample.roleHint);
    setNoteData(defaultSample.noteData);
    if (defaultSample.noteData.fitEvaluation) {
      setFitEvaluation(defaultSample.noteData.fitEvaluation);
    }
    setError(null);

    setTimeout(() => {
      const resultEl = document.getElementById('resultado-anotacao');
      if (resultEl) {
        resultEl.scrollIntoView({ behavior: 'smooth' });
      }
    }, 150);
  }, []);

  // Atualizador tipado para NoteData
  const handleUpdateNoteData = useCallback(
    (updater: (prev: InterviewNoteData) => InterviewNoteData) => {
      if (!noteData) return;
      const updated = updater(noteData);
      setNoteData(updated);
      if (updated.fitEvaluation) {
        setFitEvaluation(updated.fitEvaluation);
      }
      // Mantém o histórico sincronizado com as edições feitas no parecer
      if (activeHistoryId) {
        setHistory(updateInterviewInHistory(activeHistoryId, updated));
      }
    },
    [noteData, activeHistoryId]
  );

  // Limpar e reiniciar
  const handleReset = useCallback(() => {
    setNoteData(null);
    setTranscript('');
    setCandidateName('');
    setCandidateLinkedin('');
    setRoleHint('');
    setFitEvaluation({ culturalFit: 0, technicalFit: 0, culturalNotes: '', technicalNotes: '' });
    setActiveSampleId('');
    setActiveHistoryId(null);
    setError(null);
  }, []);

  // Disparar análise via IA
  const handleGenerate = useCallback(async () => {
    if (!candidateName.trim()) {
      setError('Por favor, informe o nome do candidato antes de gerar o parecer.');
      return;
    }

    if (!interviewerName.trim()) {
      setError('Por favor, informe quem realizou a entrevista e o parecer.');
      return;
    }

    if (!transcript.trim()) {
      setError('Por favor, insira ou cole a transcrição da entrevista.');
      return;
    }

    if (fitEvaluation.culturalFit === 0 || fitEvaluation.technicalFit === 0) {
      setError('Por favor, atribua as notas de Fit Cultural e Fit Técnico (de 1 a 5 estrelas) antes de gerar o parecer.');
      return;
    }

    if (!llmConfig.apiKey || llmConfig.apiKey.trim().length === 0) {
      setError(`Chave de API não informada para o provedor ${llmConfig.provider.toUpperCase()}.`);
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const data = await generateInterviewNote({
        rawTranscript: transcript,
        candidateName,
        candidateLinkedin,
        interviewer: interviewerName,
        roleHint,
        fitEvaluation,
        config: llmConfig,
      });

      setNoteData(data);
      setAutoSavePending(true);
      const savedItem = saveInterviewToHistory(data, roleHint);
      setActiveHistoryId(savedItem.id);
      setHistory(getInterviewHistory());

      setTimeout(() => {
        const resultEl = document.getElementById('resultado-anotacao');
        if (resultEl) {
          resultEl.scrollIntoView({ behavior: 'smooth' });
        }
      }, 150);
    } catch (err: any) {
      console.error('Falha na geração da anotação:', err);
      setError(err?.message || 'Ocorreu um erro ao gerar a anotação da entrevista. Verifique sua chave de API e tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  }, [transcript, candidateName, candidateLinkedin, interviewerName, roleHint, fitEvaluation, llmConfig]);

  const isDark = themeMode === 'dark';

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: isDark ? '#0B111E' : '#F4F7FE',
          color: isDark ? '#F8FAFC' : '#1E293B',
          transition: 'background-color 0.25s ease, color 0.25s ease',
        }}
      >
        {/* Cabeçalho */}
        <Header
          apiKey={llmConfig.apiKey}
          onSaveApiKey={(key) => {
            setLlmConfig((prev) => ({ ...prev, apiKey: key }));
            localStorage.setItem(`recruiter_api_key_${llmConfig.provider}`, key);
          }}
          themeMode={themeMode}
          onToggleThemeMode={toggleThemeMode}
          historyCount={history.length}
          onOpenHistory={() => setIsHistoryOpen(true)}
        />

        {/* Conteúdo Principal / Workspace */}
        <Container maxWidth="xl" sx={{ mt: { xs: 2.5, md: 3.5 }, mb: 6, flex: 1 }}>
          {/* Seletor de modo: um parecer por vez ou vários para a mesma vaga */}
          <Box className="no-print" sx={{ mb: 2.5 }}>
            <ToggleButtonGroup
              exclusive
              size="small"
              value={mode}
              aria-label="Modo de geração"
              onChange={(_e, next: 'single' | 'batch' | null) => {
                if (!next) return;
                setMode(next);
                if (next === 'batch') setBatchMounted(true);
              }}
            >
              <ToggleButton value="single" sx={{ gap: 0.75, px: 2, textTransform: 'none', fontWeight: 700 }}>
                <User size={15} aria-hidden /> Individual
              </ToggleButton>
              <ToggleButton value="batch" sx={{ gap: 0.75, px: 2, textTransform: 'none', fontWeight: 700 }}>
                <Users size={15} aria-hidden /> Lote
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>

          {batchMounted && (
            <Box sx={{ display: mode === 'batch' ? 'block' : 'none' }}>
              <Suspense fallback={<SuspenseLoader height={400} />}>
                <BatchWorkspace
                  llmConfig={llmConfig}
                  setLlmConfig={setLlmConfig}
                  interviewer={interviewerName}
                  setInterviewer={setInterviewerName}
                  onHistoryChanged={() => setHistory(getInterviewHistory())}
                />
              </Suspense>
            </Box>
          )}

          <Box sx={{ display: mode === 'single' ? 'block' : 'none' }}>
          <Suspense fallback={<SuspenseLoader height={400} />}>
            <Box
              className="recruiter-main-grid"
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', lg: noteData ? '1fr 1.15fr' : '1fr 1fr' },
                gap: 3.5,
                alignItems: 'start',
              }}
            >
              {/* Coluna 1: Painel de Entrada de Transcrição e Configuração */}
              <Box className="no-print recruiter-input-column">
                <NoteInputSection
                  transcript={transcript}
                  setTranscript={setTranscript}
                  candidateName={candidateName}
                  setCandidateName={setCandidateName}
                  candidateLinkedin={candidateLinkedin}
                  setCandidateLinkedin={setCandidateLinkedin}
                  interviewerName={interviewerName}
                  setInterviewerName={setInterviewerName}
                  roleHint={roleHint}
                  setRoleHint={setRoleHint}
                  llmConfig={llmConfig}
                  setLlmConfig={setLlmConfig}
                  onGenerate={handleGenerate}
                  isGenerating={isGenerating}
                  error={error}
                  onLoadSample={handleLoadSample}
                  onDemoTest={handleDemoTest}
                  activeSampleId={activeSampleId}
                  fitEvaluationReady={fitEvaluation.culturalFit > 0 && fitEvaluation.technicalFit > 0}
                />
              </Box>

              {/* Coluna 2: Antes de gerar = Painel de Avaliação de Fit. Após gerar = Parecer de Seleção */}
              {!noteData ? (
                <Box id="painel-avaliacao-fit" className="recruiter-fit-column">
                  <FitEvaluationPanel
                    fitEvaluation={fitEvaluation}
                    setFitEvaluation={setFitEvaluation}
                    transcript={transcript}
                    setTranscript={setTranscript}
                    roleHint={roleHint}
                    onGenerate={handleGenerate}
                    isGenerating={isGenerating}
                    hasApiKey={Boolean(llmConfig.apiKey && llmConfig.apiKey.trim().length > 0)}
                    onDemoTest={handleDemoTest}
                    error={error}
                  />
                </Box>
              ) : (
                <Box id="resultado-anotacao" className="recruiter-result-column">
                  <NoteResultSection
                    noteData={noteData}
                    setNoteData={handleUpdateNoteData}
                    roleHint={roleHint}
                    onReset={handleReset}
                    autoSavePending={autoSavePending}
                    onAutoSaveHandled={() => setAutoSavePending(false)}
                  />
                </Box>
              )}
            </Box>
          </Suspense>
          </Box>
        </Container>

        {/* Rodapé */}
        <Footer />

        {/* Gaveta Lateral de Histórico de Candidatos */}
        <HistoryDrawer
          open={isHistoryOpen}
          onClose={() => setIsHistoryOpen(false)}
          history={history}
          onSelect={handleSelectHistoryItem}
          onDelete={handleDeleteHistory}
          onClear={handleClearHistory}
        />
      </Box>
    </ThemeProvider>
  );
};

export default App;
