import React, { useRef } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Stack,
  IconButton,
  InputAdornment,
  Tooltip,
  Alert,
  useTheme,
} from '@mui/material';
import {
  FileText,
  Upload,
  Clipboard,
  Trash2,
  Briefcase,
  User,
  Linkedin,
} from 'lucide-react';
import type { LLMConfig } from '@/types/interviewNote';
import { LlmConfigPanel } from './LlmConfigPanel';
import { PROVIDERS_INFO } from '../helpers/providersInfo';
import { ACCEPT_ATTR, readTranscriptFile, suggestNameFromTeamsFileName } from '../helpers/batchFileImport';
import { DownloadsInbox } from './DownloadsInbox';

interface NoteInputSectionProps {
  transcript: string;
  setTranscript: (val: string) => void;
  candidateName: string;
  setCandidateName: (val: string) => void;
  candidateLinkedin: string;
  setCandidateLinkedin: (val: string) => void;
  interviewerName: string;
  setInterviewerName: (val: string) => void;
  roleHint: string;
  setRoleHint: (val: string) => void;
  llmConfig: LLMConfig;
  setLlmConfig: React.Dispatch<React.SetStateAction<LLMConfig>>;
  onGenerate: () => void;
  isGenerating: boolean;
  error?: string | null;
  onLoadSample?: (id: string) => void;
  onDemoTest?: () => void;
  activeSampleId?: string;
  fitEvaluationReady?: boolean;
}

export const NoteInputSection: React.FC<NoteInputSectionProps> = ({
  transcript,
  setTranscript,
  candidateName,
  setCandidateName,
  candidateLinkedin,
  setCandidateLinkedin,
  interviewerName,
  setInterviewerName,
  roleHint,
  setRoleHint,
  llmConfig,
  setLlmConfig,
  error,
  onLoadSample,
  activeSampleId,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Limpa o valor para permitir re-upload do mesmo arquivo
    e.target.value = '';
    if (!file) return;
    try {
      const content = await readTranscriptFile(file);
      if (!content.trim()) return;
      setTranscript(content);
      if (!candidateName.trim()) setCandidateName(suggestNameFromTeamsFileName(file.name));
    } catch {
      alert('Não foi possível ler o arquivo. Use .txt, .vtt ou .docx.');
    }
  };

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setTranscript(text);
      }
    } catch {
      alert('Não foi possível ler a área de transferência. Cole diretamente no campo com Ctrl+V.');
    }
  };

  const keyAlertOpen = false;


  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const activeProvider = PROVIDERS_INFO[llmConfig.provider];
  const wordCount = transcript.trim() ? transcript.trim().split(/\s+/).length : 0;
  const isKeyEmpty = !llmConfig.apiKey || llmConfig.apiKey.trim().length === 0;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      {/* Bloco de Configuração de IA (Provedor + Chave de API) */}
      <LlmConfigPanel
        llmConfig={llmConfig}
        setLlmConfig={setLlmConfig}
        onLoadSample={onLoadSample}
        activeSampleId={activeSampleId}
      />

      <DownloadsInbox
        onImport={({ name, transcript }) => {
          setTranscript(transcript);
          setCandidateName(name);
        }}
      />

      {/* Bloco de Entrada da Entrevista */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          borderRadius: 3,
          backgroundColor: isDark ? 'rgba(15, 23, 42, 0.75)' : '#FFFFFF',
          backdropFilter: isDark ? 'blur(16px)' : 'none',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
          boxShadow: isDark ? '0 8px 32px rgba(0, 0, 0, 0.25)' : '0 4px 16px rgba(0, 0, 0, 0.04)',
        }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
          <Box display="flex" alignItems="center" gap={1.2}>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: isDark ? 'rgba(121, 40, 202, 0.15)' : 'rgba(121, 40, 202, 0.1)',
                border: isDark ? '1px solid rgba(121, 40, 202, 0.35)' : '1px solid rgba(121, 40, 202, 0.25)',
                color: isDark ? '#C084FC' : '#7928CA',
              }}
            >
              <FileText size={18} />
            </Box>
            <Box>
              <Typography variant="subtitle1" fontWeight={700} color={isDark ? '#F8FAFC' : '#101720'}>
                Entrevista do Candidato
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Insira o áudio transcrito (ex: Microsoft Teams, gravação ou notas)
              </Typography>
            </Box>
          </Box>
        </Stack>

        {/* Dados do Candidato & Vaga */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1.2fr 1fr' }, gap: 1.5, mb: 1.5 }}>
          <TextField
            fullWidth
            size="small"
            required
            label="Nome do Candidato"
            placeholder="Ex: Lucas Silveira"
            value={candidateName}
            onChange={(e) => setCandidateName(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <User size={16} style={{ opacity: 0.6 }} />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            fullWidth
            size="small"
            label="Cargo / Vaga Pretendida (Opcional)"
            placeholder="Ex: Desenvolvedor Front-end Sênior..."
            value={roleHint}
            onChange={(e) => setRoleHint(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Briefcase size={16} style={{ opacity: 0.6 }} />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        {/* Quem realizou a entrevista e o parecer */}
        <Box mb={1.5}>
          <TextField
            fullWidth
            size="small"
            required
            label="Entrevistador(a) / Responsável pelo Parecer"
            placeholder="Ex: Maria Souza"
            value={interviewerName}
            onChange={(e) => setInterviewerName(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <User size={16} style={{ opacity: 0.6 }} />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        {/* LinkedIn do Candidato */}
        <Box mb={2}>
          <TextField
            fullWidth
            size="small"
            label="LinkedIn do Candidato (Opcional)"
            placeholder="https://www.linkedin.com/in/nome-do-candidato"
            value={candidateLinkedin}
            onChange={(e) => setCandidateLinkedin(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Linkedin size={16} style={{ opacity: 0.6 }} />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        {/* Ações da Transcrição: Upload de arquivo e Colar */}
        <Stack direction="row" spacing={1} mb={1.5} alignItems="center" justifyContent="space-between">
          <Typography variant="body2" fontWeight={600} color={isDark ? '#F1F5F9' : '#1E293B'}>
            Transcrição da Conversa *
          </Typography>
          <Stack direction="row" spacing={1}>
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              accept={ACCEPT_ATTR}
              onChange={handleFileUpload}
            />
            <Tooltip title="Carregar transcrição (.txt, .vtt ou .docx)">
              <Button
                size="small"
                variant="outlined"
                startIcon={<Upload size={14} />}
                onClick={() => fileInputRef.current?.click()}
                sx={{
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.16)' : '#CBD5E1',
                  color: isDark ? '#E2E8F0' : '#334155',
                  textTransform: 'none',
                  fontSize: '0.75rem',
                  '&:hover': {
                    borderColor: isDark ? '#19CFF5' : '#09A8C9',
                    color: isDark ? '#19CFF5' : '#09A8C9',
                  },
                }}
              >
                Upload
              </Button>
            </Tooltip>
            <Tooltip title="Colar texto da área de transferência">
              <Button
                size="small"
                variant="outlined"
                startIcon={<Clipboard size={14} />}
                onClick={handlePasteClipboard}
                sx={{
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.16)' : '#CBD5E1',
                  color: isDark ? '#E2E8F0' : '#334155',
                  textTransform: 'none',
                  fontSize: '0.75rem',
                  '&:hover': {
                    borderColor: isDark ? '#19CFF5' : '#09A8C9',
                    color: isDark ? '#19CFF5' : '#09A8C9',
                  },
                }}
              >
                Colar
              </Button>
            </Tooltip>
            {transcript && (
              <Tooltip title="Limpar transcrição">
                <IconButton
                  size="small"
                  onClick={() => setTranscript('')}
                  sx={{ color: 'text.secondary', '&:hover': { color: '#EF4444' } }}
                >
                  <Trash2 size={14} />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
        </Stack>

        {/* Textarea de Transcrição */}
        <TextField
          fullWidth
          multiline
          minRows={8}
          maxRows={16}
          placeholder="Cole aqui a transcrição completa da entrevista gravada no Teams ou de outra fonte...&#10;&#10;Exemplo:&#10;[00:01:23] Recrutador: Conte um pouco sobre a sua trajetória profissional...&#10;[00:01:45] Candidato: Sou formado em Ciência da Computação, tenho 29 anos..."
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          sx={{
            '& .MuiOutlinedInput-root': {
              backgroundColor: isDark ? 'rgba(11, 17, 30, 0.75)' : '#F8FAFC',
              fontFamily: 'monospace',
              fontSize: '0.85rem',
              lineHeight: 1.5,
              color: isDark ? '#F8FAFC' : '#0F172A',
            },
          }}
        />

        {/* Metadados e contagem */}
        <Box display="flex" justifyContent="space-between" mt={1}>
          <Typography variant="caption" color="text.secondary">
            {transcript.length > 0
              ? `${transcript.length.toLocaleString('pt-BR')} caracteres • ~${wordCount.toLocaleString('pt-BR')} palavras`
              : 'Nenhum texto inserido ainda'}
          </Typography>
        </Box>

        {/* Alerta de Chave de API Ausente ao Clicar em Gerar */}
        {keyAlertOpen && isKeyEmpty && (
          <Alert
            severity="warning"
            sx={{
              mt: 2.5,
              borderRadius: 2.5,
              border: '1.5px solid #F59E0B',
              backgroundColor: isDark ? 'rgba(245, 158, 11, 0.15)' : '#FFFBEB',
              color: isDark ? '#FDE68A' : '#92400E',
              '& .MuiAlert-icon': { color: '#F59E0B' },
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <strong>Chave de API necessária:</strong> Para processar a sua transcrição com a inteligência artificial, insira sua chave do {activeProvider.name} no painel de configuração no topo.
          </Alert>
        )}

        {/* Mensagem de Erro, se houver */}
        {error && (
          <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        )}
      </Paper>
    </Box>
  );
};
