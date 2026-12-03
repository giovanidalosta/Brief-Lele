import React, { useId } from 'react';
import { Box, Typography, Rating, TextField, Chip, useTheme } from '@mui/material';
import { CULTURAL_FIT_LABELS, TECHNICAL_FIT_LABELS } from '@/types/interviewNote';

export type FitKind = 'cultural' | 'technical';

interface FitStarsInputProps {
  kind: FitKind;
  /** 0 = não avaliado, 1 a 5 = estrelas */
  value: number;
  notes: string;
  onChange: (value: number, notes: string) => void;
  /** Versão enxuta para uso dentro dos cartões do lote. */
  compact?: boolean;
}

const KIND_CONFIG = {
  cultural: {
    name: 'cultural-fit-rating',
    labels: CULTURAL_FIT_LABELS,
    filled: '#F59E0B',
    hover: '#D97706',
    chipBgDark: 'rgba(245, 158, 11, 0.2)',
    chipBgLight: '#FEF3C7',
    chipColorDark: '#FDE68A',
    chipColorLight: '#B45309',
    chipBorder: '#F59E0B',
    placeholder:
      'Observação ou destaque cultural (opcional). Ex: Boa comunicação, receptivo a feedbacks e alinhado ao ritmo dinâmico.',
    compactPlaceholder: 'Observação cultural (opcional)',
    ariaLabel: 'Fit cultural',
  },
  technical: {
    name: 'technical-fit-rating',
    labels: TECHNICAL_FIT_LABELS,
    filled: '#10B981',
    hover: '#059669',
    chipBgDark: 'rgba(16, 185, 129, 0.2)',
    chipBgLight: '#D1FAE5',
    chipColorDark: '#A7F3D0',
    chipColorLight: '#065F46',
    chipBorder: '#10B981',
    placeholder:
      'Observação ou gap técnico (opcional). Ex: Sólido em backend e SQL, mas necessita validação prática de arquitetura em cloud.',
    compactPlaceholder: 'Observação técnica (opcional)',
    ariaLabel: 'Fit técnico',
  },
} as const;

/** Estrelas (1 a 5), descritor da nota e observação opcional para um tipo de fit. */
export const FitStarsInput: React.FC<FitStarsInputProps> = ({ kind, value, notes, onChange, compact = false }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const cfg = KIND_CONFIG[kind];
  // Rádios com o mesmo `name` viram um grupo só no navegador: cada instância precisa do seu
  const ratingName = `${cfg.name}-${useId()}`;

  return (
    <>
      <Box display="flex" alignItems="center" gap={compact ? 1.2 : 2} my={compact ? 0.5 : 1}>
        <Rating
          name={ratingName}
          value={value}
          onChange={(_event, newValue) => onChange(newValue || 0, notes)}
          size={compact ? 'medium' : 'large'}
          aria-label={cfg.ariaLabel}
          sx={{
            fontSize: compact ? '1.5rem' : '2rem',
            '& .MuiRating-iconFilled': { color: cfg.filled },
            '& .MuiRating-iconHover': { color: cfg.hover },
            '& .MuiRating-iconEmpty': { color: isDark ? 'rgba(255, 255, 255, 0.2)' : '#CBD5E1' },
          }}
        />
        {value > 0 && (
          <Chip
            label={`${value} / 5`}
            size="small"
            sx={{
              fontWeight: 800,
              backgroundColor: isDark ? cfg.chipBgDark : cfg.chipBgLight,
              color: isDark ? cfg.chipColorDark : cfg.chipColorLight,
              border: `1px solid ${cfg.chipBorder}`,
            }}
          />
        )}
      </Box>

      <Typography
        variant="caption"
        sx={{
          display: 'block',
          fontWeight: 700,
          color:
            value > 0 ? (value >= 4 ? '#10B981' : value === 3 ? '#09A8C9' : '#EF4444') : 'text.secondary',
          mb: compact ? 1 : 1.5,
        }}
      >
        {value > 0 ? cfg.labels[value] : 'Selecione uma nota de 1 a 5 estrelas'}
      </Typography>

      <TextField
        fullWidth
        multiline
        rows={compact ? 1 : 2}
        size="small"
        placeholder={compact ? cfg.compactPlaceholder : cfg.placeholder}
        value={notes}
        onChange={(e) => onChange(value, e.target.value)}
        slotProps={{ htmlInput: { 'aria-label': `Observação do ${cfg.ariaLabel.toLowerCase()}` } }}
        sx={{
          '& .MuiOutlinedInput-root': {
            backgroundColor: isDark ? 'rgba(0, 0, 0, 0.2)' : '#FFFFFF',
            borderRadius: 2,
            fontSize: '0.85rem',
          },
        }}
      />
    </>
  );
};
