import React from 'react';
import { Box, InputAdornment, Paper, TextField, Typography, useTheme } from '@mui/material';
import { Briefcase, User } from 'lucide-react';

interface BatchSharedFieldsProps {
  roleHint: string;
  setRoleHint: (value: string) => void;
  interviewer: string;
  setInterviewer: (value: string) => void;
  /** Mensagem de validação do entrevistador (mostrada no campo). */
  interviewerError?: string | null;
  disabled?: boolean;
}

/** Dados que valem para todos os candidatos do lote: a vaga e quem entrevistou. */
export const BatchSharedFields: React.FC<BatchSharedFieldsProps> = ({
  roleHint,
  setRoleHint,
  interviewer,
  setInterviewer,
  interviewerError,
  disabled,
}) => {
  const isDark = useTheme().palette.mode === 'dark';

  return (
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
      <Typography variant="subtitle1" fontWeight={700} color={isDark ? '#F8FAFC' : '#101720'}>
        Dados do lote
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
        Valem para todos os candidatos desta lista.
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <TextField
          fullWidth
          size="small"
          label="Vaga (opcional)"
          placeholder="Ex: Desenvolvedor Front-end Sênior"
          value={roleHint}
          disabled={disabled}
          onChange={(e) => setRoleHint(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Briefcase size={16} style={{ opacity: 0.6 }} />
                </InputAdornment>
              ),
            },
          }}
        />
        <TextField
          fullWidth
          required
          size="small"
          label="Entrevistador(a) responsável pelo parecer"
          placeholder="Ex: Maria Souza"
          value={interviewer}
          disabled={disabled}
          error={Boolean(interviewerError)}
          helperText={interviewerError || undefined}
          onChange={(e) => setInterviewer(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <User size={16} style={{ opacity: 0.6 }} />
                </InputAdornment>
              ),
            },
          }}
        />
      </Box>
    </Paper>
  );
};
