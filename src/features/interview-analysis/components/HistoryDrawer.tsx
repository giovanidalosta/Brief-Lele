import React from 'react';
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Button,
  Stack,
  Chip,
  Tooltip,
  useTheme,
} from '@mui/material';
import {
  X,
  History,
  Trash2,
  ExternalLink,
  Clock,
  Briefcase,
  User,
  Sparkles,
} from 'lucide-react';
import type { InterviewHistoryItem } from '../types/history';
import { DECISION_STATUS_MAP } from '@/types/interviewNote';

interface HistoryDrawerProps {
  open: boolean;
  onClose: () => void;
  history: InterviewHistoryItem[];
  onSelect: (item: InterviewHistoryItem) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  open,
  onClose,
  history,
  onSelect,
  onDelete,
  onClear,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const formatDateTime = (timestamp: number) => {
    try {
      const date = new Date(timestamp);
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 420 },
          backgroundColor: isDark ? '#0D1526' : '#FFFFFF',
          color: isDark ? '#F8FAFC' : '#0F172A',
          borderLeft: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #E2E8F0',
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      {/* Cabeçalho do Drawer */}
      <Box
        sx={{
          p: 2.5,
          borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: isDark ? 'rgba(15, 23, 42, 0.6)' : '#F8FAFC',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: 2,
              backgroundColor: isDark ? 'rgba(25, 207, 245, 0.15)' : 'rgba(9, 168, 201, 0.12)',
              color: isDark ? '#19CFF5' : '#09A8C9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <History size={18} />
          </Box>
          <Box>
            <Typography variant="subtitle1" fontWeight={800} sx={{ lineHeight: 1.2 }}>
              Histórico de Candidatos
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {history.length} {history.length === 1 ? 'análise salva' : 'análises salvas'} neste navegador
            </Typography>
          </Box>
        </Box>

        <IconButton
          onClick={onClose}
          size="small"
          sx={{
            color: 'text.secondary',
            '&:hover': { color: isDark ? '#FFFFFF' : '#000000' },
          }}
        >
          <X size={18} />
        </IconButton>
      </Box>

      {/* Lista de Entrevistas */}
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.8,
        }}
      >
        {history.length === 0 ? (
          <Box
            sx={{
              py: 8,
              px: 3,
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'text.secondary',
            }}
          >
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : '#F1F5F9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 2,
                color: isDark ? '#64748B' : '#94A3B8',
              }}
            >
              <Sparkles size={24} />
            </Box>
            <Typography variant="body1" fontWeight={700} sx={{ mb: 0.5, color: isDark ? '#E2E8F0' : '#334155' }}>
              Nenhum histórico recente
            </Typography>
            <Typography variant="body2" sx={{ maxWidth: 280, fontSize: '0.85rem' }}>
              Assim que você analisar uma transcrição, ela ficará guardada aqui para consulta rápida sem gastar novas requisições.
            </Typography>
          </Box>
        ) : (
          history.map((item) => {
            const decision = item.decisionStatus && DECISION_STATUS_MAP[item.decisionStatus];

            return (
              <Box
                key={item.id}
                sx={{
                  p: 2,
                  borderRadius: 2.5,
                  backgroundColor: isDark ? 'rgba(15, 23, 42, 0.7)' : '#FFFFFF',
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
                  boxShadow: isDark ? '0 4px 16px rgba(0, 0, 0, 0.2)' : '0 2px 8px rgba(0, 0, 0, 0.04)',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: isDark ? '#19CFF5' : '#09A8C9',
                    transform: 'translateY(-2px)',
                    boxShadow: isDark
                      ? '0 6px 20px rgba(25, 207, 245, 0.15)'
                      : '0 4px 12px rgba(9, 168, 201, 0.12)',
                  },
                }}
              >
                {/* Linha superior: Nome e botão de exclusão */}
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1, mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <User size={16} color={isDark ? '#19CFF5' : '#09A8C9'} />
                    <Typography
                      variant="subtitle2"
                      fontWeight={800}
                      sx={{
                        fontSize: '0.95rem',
                        color: isDark ? '#F8FAFC' : '#0F172A',
                      }}
                    >
                      {item.candidateName}
                    </Typography>
                  </Box>

                  <Tooltip title="Remover este registro">
                    <IconButton
                      size="small"
                      onClick={() => onDelete(item.id)}
                      sx={{
                        color: 'text.secondary',
                        p: 0.5,
                        '&:hover': { color: '#EF4444' },
                      }}
                    >
                      <Trash2 size={14} />
                    </IconButton>
                  </Tooltip>
                </Box>

                {/* Vaga e Data */}
                <Stack spacing={0.5} mb={1.2}>
                  {item.roleHint && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                      <Briefcase size={13} color="#94A3B8" />
                      <Typography variant="caption" sx={{ color: isDark ? '#CBD5E1' : '#475569', fontWeight: 600 }}>
                        {item.roleHint}
                      </Typography>
                    </Box>
                  )}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                    <Clock size={13} color="#94A3B8" />
                    <Typography variant="caption" color="text.secondary">
                      {formatDateTime(item.timestamp)}
                    </Typography>
                  </Box>
                </Stack>

                {/* Decisão / Status e Fit */}
                <Box display="flex" alignItems="center" gap={0.8} flexWrap="wrap" sx={{ mb: 1.5 }}>
                  {decision && (
                    <Chip
                      size="small"
                      label={`${decision.emoji} ${decision.badgeLabel}`}
                      sx={{
                        backgroundColor: decision.bgColor,
                        color: decision.color,
                        border: `1px solid ${decision.borderColor}`,
                        fontWeight: 700,
                        fontSize: '0.72rem',
                        height: 22,
                      }}
                    />
                  )}
                  {item.noteData.fitEvaluation && (item.noteData.fitEvaluation.culturalFit > 0 || item.noteData.fitEvaluation.technicalFit > 0) && (
                    <Chip
                      size="small"
                      label={`Fit Cult: ${item.noteData.fitEvaluation.culturalFit}⭐ • Téc: ${item.noteData.fitEvaluation.technicalFit}⭐`}
                      sx={{
                        backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#F1F5F9',
                        color: isDark ? '#E2E8F0' : '#334155',
                        border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #CBD5E1',
                        fontWeight: 700,
                        fontSize: '0.68rem',
                        height: 22,
                      }}
                    />
                  )}
                </Box>

                {/* Snippet do Parecer */}
                <Typography
                  variant="body2"
                  sx={{
                    fontSize: '0.8rem',
                    color: isDark ? '#94A3B8' : '#64748B',
                    lineHeight: 1.4,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    mb: 1.8,
                  }}
                >
                  {item.summarySnippet}
                </Typography>

                {/* Botão de Carregar */}
                <Button
                  fullWidth
                  variant="outlined"
                  size="small"
                  endIcon={<ExternalLink size={14} />}
                  onClick={() => onSelect(item)}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    borderRadius: 2,
                    borderColor: isDark ? 'rgba(25, 207, 245, 0.4)' : '#09A8C9',
                    color: isDark ? '#19CFF5' : '#09A8C9',
                    '&:hover': {
                      backgroundColor: isDark ? 'rgba(25, 207, 245, 0.1)' : 'rgba(9, 168, 201, 0.08)',
                      borderColor: isDark ? '#19CFF5' : '#078BA7',
                    },
                  }}
                >
                  Carregar Análise
                </Button>
              </Box>
            );
          })
        )}
      </Box>

      {/* Rodapé com Ação de Limpeza */}
      {history.length > 0 && (
        <Box
          sx={{
            p: 2,
            borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.6)' : '#F8FAFC',
          }}
        >
          <Button
            fullWidth
            variant="text"
            size="small"
            color="error"
            startIcon={<Trash2 size={14} />}
            onClick={onClear}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.8rem',
              color: '#EF4444',
            }}
          >
            Limpar Todo o Histórico
          </Button>
        </Box>
      )}
    </Drawer>
  );
};
