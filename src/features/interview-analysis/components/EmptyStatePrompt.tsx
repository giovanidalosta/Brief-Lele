import React from 'react';
import { Box, Paper, Typography, Stack } from '@mui/material';
import { MessageSquareText, FileText, CheckCircle2 } from 'lucide-react';
import SectionHeader from '~components/SectionHeader';

export const EmptyStatePrompt: React.FC = () => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Divisor Oficial do Hub */}
      <SectionHeader title="Parecer de Seleção & Auditoria" badge="Aguardando Envio" />

      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, md: 5 },
          textAlign: 'center',
          backgroundColor: '#FFFFFF',
          border: '1.5px dashed #CBD5E1',
          borderRadius: '16px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Box
          sx={{
            width: 60,
            height: 60,
            borderRadius: '16px',
            backgroundColor: '#e0f8fd',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#09A8C9',
            mb: 2,
          }}
        >
          <MessageSquareText size={30} />
        </Box>

        <Typography variant="h6" sx={{ fontWeight: 800, color: '#101720', mb: 1 }}>
          Pronto para Análise de Nova Entrevista
        </Typography>

        <Typography variant="body2" sx={{ color: '#718096', maxWidth: 620, mb: 4, lineHeight: 1.6 }}>
          Os campos acima estão prontos para receber a transcrição da reunião do Microsoft Teams e a descrição da vaga. Preencha as duas colunas e clique no botão de análise para gerar o parecer completo.
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: 2.5,
            width: '100%',
            maxWidth: 960,
            textAlign: 'left',
          }}
        >
          <Box
            sx={{
              p: 2.5,
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1, color: '#09A8C9' }}>
              <MessageSquareText size={18} />
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#101720' }}>
                1. Transcrição Teams
              </Typography>
            </Stack>
            <Typography variant="caption" sx={{ color: '#718096', display: 'block', lineHeight: 1.5 }}>
              Suba o arquivo .vtt / .docx / .txt da reunião do Teams ou cole o texto. O sistema limpa horários e tags automaticamente.
            </Typography>
          </Box>

          <Box
            sx={{
              p: 2.5,
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1, color: '#09A8C9' }}>
              <FileText size={18} />
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#101720' }}>
                2. Perfil da Vaga
              </Typography>
            </Stack>
            <Typography variant="caption" sx={{ color: '#718096', display: 'block', lineHeight: 1.5 }}>
              Cole as atribuições e requisitos da posição para servir de régua comparativa mandatória e diferencial.
            </Typography>
          </Box>

          <Box
            sx={{
              p: 2.5,
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1, color: '#09A8C9' }}>
              <CheckCircle2 size={18} />
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#101720' }}>
                3. Parecer Auditável
              </Typography>
            </Stack>
            <Typography variant="caption" sx={{ color: '#718096', display: 'block', lineHeight: 1.5 }}>
              Receba o Scorecard, Synergy Orb 3D, matriz com citações literais da transcrição e guia do gestor.
            </Typography>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default EmptyStatePrompt;
