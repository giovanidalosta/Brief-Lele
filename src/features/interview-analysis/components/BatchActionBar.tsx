import React from 'react';
import { Alert, Box, Button, Paper, Typography, useTheme } from '@mui/material';
import { keyframes } from '@mui/material/styles';
import { RotateCcw, Sparkles, XCircle } from 'lucide-react';
import type { BatchCandidate, BatchPhase } from '../types/batch';
import { BATCH_STATUS_META, getVisualStatus } from './batchStatusMeta';

interface BatchActionBarProps {
  candidates: BatchCandidate[];
  phase: BatchPhase;
  /** Cartões ainda por gerar. */
  pendingCount: number;
  incompleteCount: number;
  canGenerate: boolean;
  fatalError: string | null;
  /** Aviso de PDFs não gravados na pasta; null quando está tudo certo. */
  pdfNotice: string | null;
  onSavePendingPdfs: () => void;
  onGenerate: () => void;
  onCancel: () => void;
  onRetryFailed: () => void;
  onGoToFirstIncomplete: () => void;
  onGoToCandidate: (id: string) => void;
}

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.45; }
`;

const reduceMotion = '@media (prefers-reduced-motion: reduce)';

function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

export const BatchActionBar: React.FC<BatchActionBarProps> = ({
  candidates,
  phase,
  pendingCount,
  incompleteCount,
  canGenerate,
  fatalError,
  pdfNotice,
  onSavePendingPdfs,
  onGenerate,
  onCancel,
  onRetryFailed,
  onGoToFirstIncomplete,
  onGoToCandidate,
}) => {
  const isDark = useTheme().palette.mode === 'dark';
  const total = candidates.length;
  const ready = candidates.filter((c) => c.status === 'pronto').length;
  const failed = candidates.filter((c) => c.status === 'erro').length;

  return (
    <Paper
      className="no-print"
      elevation={0}
      sx={{
        position: 'sticky',
        bottom: 0,
        zIndex: 5,
        mt: 2,
        px: 2,
        pt: 1.5,
        pb: 'calc(12px + env(safe-area-inset-bottom))',
        borderRadius: 3,
        backgroundColor: isDark ? 'rgba(15, 23, 42, 0.92)' : 'rgba(255, 255, 255, 0.96)',
        backdropFilter: 'blur(12px)',
        border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #E2E8F0',
        boxShadow: isDark ? '0 -8px 28px rgba(0, 0, 0, 0.35)' : '0 -6px 20px rgba(0, 0, 0, 0.08)',
      }}
    >
      {fatalError && (
        <Alert severity="error" role="alert" sx={{ mb: 1.25, borderRadius: 2 }}>
          {fatalError}
        </Alert>
      )}

      {pdfNotice && (
        <Alert
          severity="warning"
          sx={{ mb: 1.25, borderRadius: 2 }}
          action={
            phase !== 'gerando' && ready > 0 ? (
              <Button color="inherit" size="small" onClick={onSavePendingPdfs}>
                Salvar PDFs na pasta
              </Button>
            ) : undefined
          }
        >
          {pdfNotice}
        </Alert>
      )}

      {phase === 'preparando' && (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, flexWrap: 'wrap' }}>
          <Box sx={{ minHeight: 36, display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            {incompleteCount > 0 ? (
              <>
                <Typography variant="body2" sx={{ color: '#F59E0B', fontWeight: 700 }}>
                  {plural(incompleteCount, 'candidato incompleto', 'candidatos incompletos')}
                </Typography>
                <Button size="small" variant="text" onClick={onGoToFirstIncomplete}>
                  Ver o primeiro
                </Button>
              </>
            ) : (
              <Typography variant="body2" color="text.secondary">
                {total === 0
                  ? 'Adicione candidatos para gerar os pareceres.'
                  : pendingCount > 0
                    ? 'Tudo preenchido. Pronto para gerar.'
                    : ''}
              </Typography>
            )}
          </Box>
          <Button variant="contained" startIcon={<Sparkles size={18} />} disabled={!canGenerate} onClick={onGenerate}>
            {pendingCount > 0 ? `Gerar ${plural(pendingCount, 'parecer', 'pareceres')}` : 'Gerar pareceres'}
          </Button>
        </Box>
      )}

      {phase === 'gerando' && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Box sx={{ flex: '1 1 220px', minWidth: 0 }}>
            <Box role="group" aria-label="Progresso por candidato" sx={{ display: 'flex', gap: '3px', mb: 0.75 }}>
              {candidates.map((c) => {
                const meta = BATCH_STATUS_META[getVisualStatus(c)];
                return (
                  <Box
                    key={c.id}
                    component="button"
                    type="button"
                    onClick={() => onGoToCandidate(c.id)}
                    aria-label={`${c.name || 'Candidato'}: ${meta.label}`}
                    title={`${c.name || 'Candidato'}: ${meta.label}`}
                    sx={{
                      flex: '1 1 0',
                      minWidth: 6,
                      height: 10,
                      p: 0,
                      border: 0,
                      borderRadius: 1,
                      cursor: 'pointer',
                      backgroundColor: meta.color,
                      opacity: c.status === 'pendente' ? 0.4 : 1,
                      animation: c.status === 'gerando' ? `${pulse} 1.2s ease-in-out infinite` : 'none',
                      [reduceMotion]: { animation: 'none' },
                      '&:focus-visible': { outline: '2px solid #19CFF5', outlineOffset: 2 },
                    }}
                  />
                );
              })}
            </Box>
            <Typography
              variant="body2"
              aria-live="polite"
              sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 700 }}
            >
              {ready} de {total} prontos
            </Typography>
          </Box>
          <Button variant="outlined" color="inherit" startIcon={<XCircle size={16} />} onClick={onCancel}>
            Cancelar
          </Button>
        </Box>
      )}

      {phase === 'concluido' && (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, flexWrap: 'wrap' }}>
          <Typography variant="body2" aria-live="polite" sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
            {failed > 0
              ? `${plural(ready, 'pronto', 'prontos')}, ${plural(failed, 'com erro', 'com erro')}`
              : `${plural(ready, 'parecer pronto', 'pareceres prontos')}`}
          </Typography>
          {failed > 0 && (
            <Button variant="contained" startIcon={<RotateCcw size={16} />} onClick={onRetryFailed}>
              Reenviar falhos
            </Button>
          )}
        </Box>
      )}
    </Paper>
  );
};
