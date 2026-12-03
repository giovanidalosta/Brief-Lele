import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Chip,
  Alert,
  Tooltip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  useTheme,
} from '@mui/material';
import {
  Sparkles,
  HeartHandshake,
  Cpu,
  Star,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  HelpCircle,
  Wand2,
} from 'lucide-react';
import type { FitEvaluation } from '@/types/interviewNote';
import { FitStarsInput } from './FitStarsInput';
import { detectTeamsFormat, parseTeamsTranscript } from '../helpers/teamsParser';

interface FitEvaluationPanelProps {
  fitEvaluation: FitEvaluation;
  setFitEvaluation: React.Dispatch<React.SetStateAction<FitEvaluation>>;
  transcript: string;
  setTranscript?: (val: string) => void;
  roleHint?: string;
  onGenerate: () => void;
  isGenerating: boolean;
  hasApiKey: boolean;
  onDemoTest?: () => void;
  error?: string | null;
}

export const FitEvaluationPanel: React.FC<FitEvaluationPanelProps> = ({
  fitEvaluation,
  setFitEvaluation,
  transcript,
  setTranscript,
  onGenerate,
  isGenerating,
  hasApiKey,
  error,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const isTranscriptReady = transcript.trim().length > 0;
  const isCulturalReady = fitEvaluation.culturalFit > 0;
  const isTechnicalReady = fitEvaluation.technicalFit > 0;
  const isAllReady = isTranscriptReady && isCulturalReady && isTechnicalReady;

  const isTeamsRaw = detectTeamsFormat(transcript);
  const [sanitizeNotice, setSanitizeNotice] = useState<string | null>(null);
  const [confirmWithoutSanitizeOpen, setConfirmWithoutSanitizeOpen] = useState(false);

  const handleSanitize = () => {
    if (!transcript || !setTranscript) return;
    const { cleanedText } = parseTeamsTranscript(transcript);
    if (cleanedText && cleanedText.length > 0) {
      const savedChars = Math.max(0, transcript.length - cleanedText.length);
      const percentage = Math.round((savedChars / transcript.length) * 100);
      setTranscript(cleanedText);
      setSanitizeNotice(`Higienização concluída com sucesso! Redução de ~${percentage}% de ruído (${savedChars.toLocaleString('pt-BR')} caracteres removidos).`);
      setTimeout(() => setSanitizeNotice(null), 8000);
    }
  };

  const handleGenerateClick = () => {
    if (!isAllReady || isGenerating || !hasApiKey) {
      onGenerate();
      return;
    }

    // Se detectou ruído bruto do Teams e ainda não foi higienizado:
    if (detectTeamsFormat(transcript)) {
      setConfirmWithoutSanitizeOpen(true);
      return;
    }

    onGenerate();
  };

  const handleConfirmWithoutSanitize = () => {
    setConfirmWithoutSanitizeOpen(false);
    onGenerate();
  };

  const handleConfirmWithSanitize = () => {
    setConfirmWithoutSanitizeOpen(false);
    if (setTranscript && transcript) {
      const { cleanedText } = parseTeamsTranscript(transcript);
      if (cleanedText && cleanedText.length > 0) {
        setTranscript(cleanedText);
      }
    }
    onGenerate();
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2.5, sm: 3 },
        borderRadius: 3.5,
        backgroundColor: isDark ? 'rgba(19, 29, 49, 0.7)' : '#FFFFFF',
        backdropFilter: isDark ? 'blur(16px)' : 'none',
        border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
        boxShadow: isDark
          ? '0 10px 30px -5px rgba(0, 0, 0, 0.3)'
          : '0 8px 25px -5px rgba(0, 0, 0, 0.05)',
        display: 'flex',
        flexDirection: 'column',
        gap: 2.5,
      }}
    >
      {/* Cabeçalho do Painel com Stepper Visual */}
      <Box>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={1} flexWrap="wrap" gap={1}>
          <Box display="flex" alignItems="center" gap={1}>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: 2,
                backgroundColor: isDark ? 'rgba(25, 207, 245, 0.15)' : 'rgba(9, 168, 201, 0.1)',
                color: isDark ? '#19CFF5' : '#09A8C9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Star size={18} />
            </Box>
            <Typography variant="h6" fontWeight={800} sx={{ letterSpacing: '-0.01em' }}>
              Avaliação de Fit Cultural & Técnico
            </Typography>
          </Box>

          <Chip
            label="Pré-requisito para o Parecer"
            size="small"
            sx={{
              fontWeight: 700,
              fontSize: '0.7rem',
              backgroundColor: isDark ? 'rgba(168, 85, 247, 0.15)' : '#F3E8FF',
              color: isDark ? '#C084FC' : '#7E22CE',
              border: isDark ? '1px solid rgba(168, 85, 247, 0.3)' : '1px solid #E9D5FF',
            }}
          />
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.5 }}>
          Classifique as impressões do entrevistador de <strong>1 a 5 estrelas</strong>. A inteligência artificial usará
          esses inputs para calibrar o tom do parecer executivo, o veredito e as perguntas investigativas para a próxima etapa.
        </Typography>
      </Box>

      {/* Card 1: Fit Cultural */}
      <Box
        sx={{
          p: 2.5,
          borderRadius: 3,
          backgroundColor: isDark ? 'rgba(15, 23, 42, 0.55)' : '#F8FAFC',
          border: isDark
            ? isCulturalReady ? '1px solid rgba(25, 207, 245, 0.35)' : '1px solid rgba(255, 255, 255, 0.08)'
            : isCulturalReady ? '1px solid #BAE6FD' : '1px solid #E2E8F0',
          transition: 'all 0.25s ease',
        }}
      >
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={1.2}>
          <Box display="flex" alignItems="center" gap={1}>
            <HeartHandshake size={18} color={isDark ? '#19CFF5' : '#09A8C9'} />
            <Typography variant="subtitle1" fontWeight={800}>
              Fit Cultural & Valores
            </Typography>
          </Box>
          <Tooltip title="Aderência com a cultura da empresa, postura colaborativa, comunicação aberta e alinhamento de propósito.">
            <Box sx={{ color: 'text.secondary', display: 'flex', cursor: 'pointer' }}>
              <HelpCircle size={15} />
            </Box>
          </Tooltip>
        </Box>

        <FitStarsInput
          kind="cultural"
          value={fitEvaluation.culturalFit}
          notes={fitEvaluation.culturalNotes || ''}
          onChange={(value, notes) =>
            setFitEvaluation((prev) => ({ ...prev, culturalFit: value, culturalNotes: notes }))
          }
        />
      </Box>

      {/* Card 2: Fit Técnico */}
      <Box
        sx={{
          p: 2.5,
          borderRadius: 3,
          backgroundColor: isDark ? 'rgba(15, 23, 42, 0.55)' : '#F8FAFC',
          border: isDark
            ? isTechnicalReady ? '1px solid rgba(25, 207, 245, 0.35)' : '1px solid rgba(255, 255, 255, 0.08)'
            : isTechnicalReady ? '1px solid #BAE6FD' : '1px solid #E2E8F0',
          transition: 'all 0.25s ease',
        }}
      >
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={1.2}>
          <Box display="flex" alignItems="center" gap={1}>
            <Cpu size={18} color={isDark ? '#19CFF5' : '#09A8C9'} />
            <Typography variant="subtitle1" fontWeight={800}>
              Fit Técnico & Requisitos da Vaga
            </Typography>
          </Box>
          <Tooltip title="Domínio das tecnologias e metodologias requeridas para a vaga pretendida, resolução de problemas e capacidade de execução.">
            <Box sx={{ color: 'text.secondary', display: 'flex', cursor: 'pointer' }}>
              <HelpCircle size={15} />
            </Box>
          </Tooltip>
        </Box>

        <FitStarsInput
          kind="technical"
          value={fitEvaluation.technicalFit}
          notes={fitEvaluation.technicalNotes || ''}
          onChange={(value, notes) =>
            setFitEvaluation((prev) => ({ ...prev, technicalFit: value, technicalNotes: notes }))
          }
        />
      </Box>

      {/* Card de Higienização de Transcrição do Teams (Antes de Gerar) */}
      {isTranscriptReady && isTeamsRaw && (
        <Box
          sx={{
            p: 2,
            borderRadius: 2.5,
            backgroundColor: isDark ? 'rgba(25, 207, 245, 0.08)' : '#F0F9FF',
            border: isDark ? '1.5px dashed rgba(25, 207, 245, 0.4)' : '1.5px dashed #0284C7',
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 1.5,
          }}
        >
          <Box display="flex" alignItems="center" gap={1.2}>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: 2,
                backgroundColor: isDark ? 'rgba(25, 207, 245, 0.18)' : '#E0F2FE',
                color: isDark ? '#19CFF5' : '#0284C7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Sparkles size={18} />
            </Box>
            <Box>
              <Typography variant="body2" fontWeight={700} color={isDark ? '#19CFF5' : '#0369A1'}>
                Formato Teams Detectado (.vtt / marcações)
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Detectamos carimbos e UUIDs. Higienize antes de gerar para economizar até 45% de tokens.
              </Typography>
            </Box>
          </Box>

          {setTranscript && (
            <Button
              size="small"
              variant="contained"
              disableElevation
              onClick={handleSanitize}
              startIcon={<Wand2 size={16} />}
              sx={{
                whiteSpace: 'nowrap',
                flexShrink: 0,
                width: { xs: '100%', sm: 'auto' },
                fontWeight: 700,
                fontSize: '0.82rem',
                textTransform: 'none',
                backgroundColor: isDark ? '#19CFF5' : '#0284C7',
                color: isDark ? '#052E3A' : '#FFFFFF',
                borderRadius: 2,
                px: 2.5,
                py: 0.9,
                boxShadow: isDark
                  ? '0 2px 10px rgba(25, 207, 245, 0.3)'
                  : '0 2px 8px rgba(2, 132, 199, 0.3)',
                transition: 'background-color 0.2s, box-shadow 0.2s, transform 0.1s',
                '&:hover': {
                  backgroundColor: isDark ? '#20D9FF' : '#0369A1',
                  boxShadow: isDark
                    ? '0 4px 14px rgba(25, 207, 245, 0.4)'
                    : '0 4px 12px rgba(2, 132, 199, 0.4)',
                },
                '&:active': { transform: 'scale(0.98)' },
              }}
            >
              Higienizar Transcrição
            </Button>
          )}
        </Box>
      )}

      {/* Alerta de Sucesso após higienizar */}
      {sanitizeNotice && (
        <Alert severity="success" sx={{ borderRadius: 2, py: 0.5, px: 2, fontSize: '0.82rem' }}>
          {sanitizeNotice}
        </Alert>
      )}

      {/* Checklist de Validação Rápida */}
      <Box
        sx={{
          p: 1.8,
          borderRadius: 2.5,
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#F1F5F9',
          display: 'flex',
          flexDirection: 'column',
          gap: 0.8,
        }}
      >
        <Typography variant="caption" fontWeight={700} color="text.secondary">
          CHECKLIST DE GERAÇÃO:
        </Typography>
        <Box display="flex" flexWrap="wrap" gap={1.2}>
          <Chip
            size="small"
            icon={isTranscriptReady ? <CheckCircle2 size={13} /> : <AlertCircle size={13} />}
            label={isTranscriptReady ? 'Transcrição carregada' : 'Falta transcrição na coluna ao lado'}
            color={isTranscriptReady ? 'success' : 'default'}
            variant={isTranscriptReady ? 'filled' : 'outlined'}
            sx={{ fontWeight: 600, fontSize: '0.72rem' }}
          />
          <Chip
            size="small"
            icon={isCulturalReady ? <CheckCircle2 size={13} /> : <AlertCircle size={13} />}
            label={isCulturalReady ? `Fit Cultural (${fitEvaluation.culturalFit}/5)` : 'Fit Cultural pendente'}
            color={isCulturalReady ? 'success' : 'default'}
            variant={isCulturalReady ? 'filled' : 'outlined'}
            sx={{ fontWeight: 600, fontSize: '0.72rem' }}
          />
          <Chip
            size="small"
            icon={isTechnicalReady ? <CheckCircle2 size={13} /> : <AlertCircle size={13} />}
            label={isTechnicalReady ? `Fit Técnico (${fitEvaluation.technicalFit}/5)` : 'Fit Técnico pendente'}
            color={isTechnicalReady ? 'success' : 'default'}
            variant={isTechnicalReady ? 'filled' : 'outlined'}
            sx={{ fontWeight: 600, fontSize: '0.72rem' }}
          />
        </Box>
      </Box>

      {/* Alerta de Erro, se houver */}
      {error && (
        <Alert severity="error" sx={{ borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* Botão Único de Disparo da IA */}
      <Box>
        <Button
          fullWidth
          size="large"
          variant="contained"
          disabled={isGenerating || !isAllReady || !hasApiKey}
          onClick={handleGenerateClick}
          startIcon={isGenerating ? <CircularProgress size={20} color="inherit" /> : <Sparkles size={20} />}
          sx={{
            py: 1.6,
            fontWeight: 800,
            fontSize: '1rem',
            textTransform: 'none',
            borderRadius: 2.5,
            color: '#FFFFFF',
            background: isDark
              ? 'linear-gradient(135deg, #19CFF5 0%, #7928CA 100%)'
              : 'linear-gradient(135deg, #09A8C9 0%, #7928CA 100%)',
            boxShadow: isDark
              ? '0 8px 24px rgba(25, 207, 245, 0.35)'
              : '0 8px 24px rgba(9, 168, 201, 0.3)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            '&:hover': {
              background: isDark
                ? 'linear-gradient(135deg, #20D9FF 0%, #8A38DC 100%)'
                : 'linear-gradient(135deg, #078BA7 0%, #6920B8 100%)',
              boxShadow: isDark
                ? '0 12px 28px rgba(25, 207, 245, 0.45)'
                : '0 12px 28px rgba(9, 168, 201, 0.45)',
              transform: 'translateY(-1px)',
            },
            '&:disabled': {
              background: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
              color: isDark ? 'rgba(255, 255, 255, 0.35)' : '#94A3B8',
              border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #CBD5E1',
              boxShadow: 'none',
            },
          }}
        >
          {isGenerating
            ? 'Processando e Calibrando com IA...'
            : !isTranscriptReady
            ? 'Aguardando Transcrição da Entrevista'
            : !isCulturalReady || !isTechnicalReady
            ? 'Atribua as Estrelas de Fit para Gerar'
            : !hasApiKey
            ? 'Chave de API Necessária (Configurar na Coluna 1)'
            : 'Gerar Parecer de Seleção Estruturado'}
        </Button>
      </Box>

      {/* Pop-up de Confirmação: Gerar sem Higienizar? */}
      <Dialog
        open={confirmWithoutSanitizeOpen}
        onClose={() => setConfirmWithoutSanitizeOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3.5,
            p: 1,
            backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #E2E8F0',
            boxShadow: isDark
              ? '0 20px 40px rgba(0, 0, 0, 0.6)'
              : '0 20px 40px rgba(0, 0, 0, 0.15)',
          },
        }}
      >
        <DialogTitle sx={{ pb: 1, display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: 2.5,
              backgroundColor: isDark ? 'rgba(245, 158, 11, 0.18)' : '#FEF3C7',
              color: '#F59E0B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <AlertTriangle size={24} />
          </Box>
          <Box>
            <Typography variant="h6" fontWeight={800} sx={{ letterSpacing: '-0.01em' }}>
              Deseja gerar o parecer sem higienizar?
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Detecção de ruído bruto do Microsoft Teams (.vtt / UUIDs)
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ py: 1.5 }}>
          <DialogContentText
            sx={{
              fontSize: '0.92rem',
              lineHeight: 1.6,
              color: isDark ? '#E2E8F0' : '#334155',
            }}
          >
            Sua transcrição ainda contém carimbos de tempo, identificadores técnicos (UUIDs) e tags brutas de gravação.
          </DialogContentText>

          <Box
            sx={{
              mt: 2,
              p: 2,
              borderRadius: 2.5,
              backgroundColor: isDark ? 'rgba(245, 158, 11, 0.08)' : '#FFFBEB',
              border: isDark ? '1px solid rgba(245, 158, 11, 0.25)' : '1px solid #FDE68A',
            }}
          >
            <Typography variant="body2" fontWeight={700} color={isDark ? '#FDE68A' : '#92400E'} mb={0.5}>
              ⚠️ Por que é melhor higienizar antes?
            </Typography>
            <Typography variant="caption" color={isDark ? '#CBD5E1' : '#78350F'} sx={{ display: 'block', lineHeight: 1.55 }}>
              • <strong>Gasto extra de tokens:</strong> Gerar sem higienizar consome até <strong>45% mais tokens</strong> da sua API.<br />
              • <strong>Qualidade do parecer:</strong> Falas limpas e organizadas por participante (Entrevistador vs. Candidato) facilitam a análise da IA e evitam alucinações com dados técnicos.
            </Typography>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5, pt: 1, gap: 1, flexWrap: 'wrap' }}>
          <Button
            variant="text"
            onClick={() => setConfirmWithoutSanitizeOpen(false)}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              color: 'text.secondary',
              borderRadius: 2,
            }}
          >
            Cancelar e revisar
          </Button>

          <Button
            variant="outlined"
            onClick={handleConfirmWithoutSanitize}
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              borderColor: isDark ? 'rgba(255, 255, 255, 0.2)' : '#CBD5E1',
              color: isDark ? '#CBD5E1' : '#475569',
              borderRadius: 2,
              '&:hover': {
                borderColor: isDark ? '#FFFFFF' : '#94A3B8',
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : '#F1F5F9',
              },
            }}
          >
            Gerar sem higienizar
          </Button>

          <Button
            variant="contained"
            onClick={handleConfirmWithSanitize}
            startIcon={<Wand2 size={16} />}
            sx={{
              textTransform: 'none',
              fontWeight: 800,
              borderRadius: 2,
              px: 2.5,
              py: 1,
              color: '#FFFFFF',
              background: isDark
                ? 'linear-gradient(135deg, #19CFF5 0%, #7928CA 100%)'
                : 'linear-gradient(135deg, #09A8C9 0%, #7928CA 100%)',
              boxShadow: isDark
                ? '0 6px 20px rgba(25, 207, 245, 0.35)'
                : '0 6px 20px rgba(9, 168, 201, 0.25)',
              '&:hover': {
                background: isDark
                  ? 'linear-gradient(135deg, #20D9FF 0%, #8A38DC 100%)'
                  : 'linear-gradient(135deg, #078BA7 0%, #6920B8 100%)',
              },
            }}
          >
            Higienizar e Gerar Parecer
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};
