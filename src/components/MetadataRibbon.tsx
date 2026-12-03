import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import type { CandidateMeta } from '~types/recruiter';

interface MetadataRibbonProps {
  meta: CandidateMeta;
}

export const MetadataRibbon: React.FC<MetadataRibbonProps> = ({ meta }) => {
  return (
    <Paper
      elevation={0}
      sx={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: '16px',
        px: { xs: 2.5, md: 4 },
        py: 2.5,
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(2, 1fr)',
          md: 'repeat(4, 1fr)',
        },
        gap: { xs: 2, md: 3 },
      }}
    >
      {/* Coluna 1: Colaborador / Candidato */}
      <Box>
        <Typography
          sx={{
            fontSize: '0.72rem',
            fontWeight: 800,
            color: '#09A8C9', // --c-primary oficial
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            mb: 0.3,
          }}
        >
          CANDIDATO(A)
        </Typography>
        <Typography sx={{ fontWeight: 800, fontSize: '1.05rem', color: '#101720' }}>
          {meta.candidateName}
        </Typography>
        <Typography variant="caption" sx={{ color: '#718096', fontSize: '0.75rem' }}>
          {meta.seniority || 'Em avaliação'}
        </Typography>
      </Box>

      {/* Coluna 2: Vaga Pleiteada */}
      <Box>
        <Typography
          sx={{
            fontSize: '0.72rem',
            fontWeight: 800,
            color: '#09A8C9',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            mb: 0.3,
          }}
        >
          VAGA / POSIÇÃO
        </Typography>
        <Typography sx={{ fontWeight: 800, fontSize: '1.05rem', color: '#101720' }}>
          {meta.roleApplied}
        </Typography>
      </Box>

      {/* Coluna 3: Data da Entrevista / Análise */}
      <Box>
        <Typography
          sx={{
            fontSize: '0.72rem',
            fontWeight: 800,
            color: '#09A8C9',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            mb: 0.3,
          }}
        >
          DATA DA ANÁLISE
        </Typography>
        <Typography sx={{ fontWeight: 800, fontSize: '1.05rem', color: '#101720' }}>
          {meta.interviewDate}
        </Typography>
        <Typography variant="caption" sx={{ color: '#718096', fontSize: '0.75rem' }}>
          Microsoft Teams Meeting
        </Typography>
      </Box>

      {/* Coluna 4: Responsável / Entrevistador */}
      <Box>
        <Typography
          sx={{
            fontSize: '0.72rem',
            fontWeight: 800,
            color: '#09A8C9',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            mb: 0.3,
          }}
        >
          AVALIADOR RESPONSÁVEL
        </Typography>
        <Typography sx={{ fontWeight: 800, fontSize: '1.05rem', color: '#101720' }}>
          {meta.interviewerName || 'Recrutadora'}
        </Typography>
        <Typography variant="caption" sx={{ color: '#718096', fontSize: '0.75rem' }}>
          Recrutamento & Seleção
        </Typography>
      </Box>
    </Paper>
  );
};

export default MetadataRibbon;
