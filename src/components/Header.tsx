import React, { useState } from 'react';
import {
  Box,
  Typography,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Tooltip,
  Badge,
} from '@mui/material';
import { Key, ShieldCheck, Sparkles, Sun, Moon, History } from 'lucide-react';

interface HeaderProps {
  apiKey: string;
  onSaveApiKey: (key: string) => void;
  themeMode?: 'dark' | 'light';
  onToggleThemeMode?: () => void;
  historyCount?: number;
  onOpenHistory?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  apiKey,
  onSaveApiKey,
  themeMode = 'dark',
  onToggleThemeMode,
  historyCount = 0,
  onOpenHistory,
}) => {
  const [openKeyDialog, setOpenKeyDialog] = useState(false);
  const [tempKey, setTempKey] = useState(apiKey);

  const handleSave = () => {
    onSaveApiKey(tempKey);
    setOpenKeyDialog(false);
  };

  return (
    <>
      {/* Barra de cabeçalho (.app-header) */}
      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          backgroundColor: '#101720', // --c-dark oficial
          px: { xs: 2, md: 4 },
          height: 64,
          display: 'flex',
          alignItems: 'center',
          boxShadow: '0 4px 6px rgba(0,0,0,0.2)',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            maxWidth: 1600,
            mx: 'auto',
          }}
        >
          {/* Nome do app */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography
              sx={{
                color: '#ffffff',
                fontWeight: 800,
                fontSize: { xs: '1.25rem', md: '1.4rem' },
                letterSpacing: '-0.02em',
                lineHeight: 1,
              }}
            >
              Briefly Lele
            </Typography>

            <Chip
              label="Anotações de Entrevista"
              size="small"
              sx={{
                backgroundColor: 'rgba(9, 168, 201, 0.16)',
                color: '#19CFF5',
                border: '1px solid rgba(25, 207, 245, 0.3)',
                fontSize: '0.68rem',
                height: 22,
                fontWeight: 700,
                display: { xs: 'none', sm: 'inline-flex' },
              }}
            />
          </Box>

          {/* Ações da Direita */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Chip
              icon={<ShieldCheck size={14} color="#34d399" />}
              label="Ambiente Pronto"
              size="small"
              sx={{
                backgroundColor: 'rgba(18, 153, 13, 0.15)',
                color: '#34d399',
                border: '1px solid rgba(52, 211, 153, 0.25)',
                fontWeight: 700,
                fontSize: '0.74rem',
                height: 28,
                display: { xs: 'none', md: 'inline-flex' },
              }}
            />

            {/* Histórico de Entrevistas Recentes */}
            {onOpenHistory && (
              <Tooltip title="Histórico de Candidatos Recentes">
                <IconButton
                  onClick={onOpenHistory}
                  sx={{
                    color: '#19CFF5',
                    backgroundColor: 'rgba(25, 207, 245, 0.12)',
                    border: '1px solid rgba(25, 207, 245, 0.3)',
                    borderRadius: '8px',
                    p: 0.8,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      backgroundColor: 'rgba(25, 207, 245, 0.22)',
                      borderColor: '#19CFF5',
                    },
                  }}
                  aria-label="Abrir histórico de entrevistas"
                >
                  <Badge
                    badgeContent={historyCount}
                    color="primary"
                    sx={{
                      '& .MuiBadge-badge': {
                        backgroundColor: '#09A8C9',
                        color: '#FFFFFF',
                        fontWeight: 700,
                        fontSize: '0.65rem',
                        height: 16,
                        minWidth: 16,
                      },
                    }}
                  >
                    <History size={17} />
                  </Badge>
                </IconButton>
              </Tooltip>
            )}

            <Tooltip title={apiKey ? 'Chave do Gemini configurada' : 'Adicionar Chave Gemini (Opcional)'}>
              <IconButton
                onClick={() => setOpenKeyDialog(true)}
                sx={{
                  color: apiKey ? '#09A8C9' : '#cbd5e1',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  border: apiKey ? '1px solid #09A8C9' : '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '8px',
                  p: 0.8,
                  '&:hover': { backgroundColor: 'rgba(9, 168, 201, 0.2)' },
                }}
              >
                <Key size={17} />
              </IconButton>
            </Tooltip>

            {/* Alternador de Modo Claro / Noturno */}
            {onToggleThemeMode && (
              <Tooltip title={themeMode === 'dark' ? 'Alternar para Modo Claro' : 'Alternar para Modo Noturno'}>
                <IconButton
                  onClick={onToggleThemeMode}
                  sx={{
                    color: themeMode === 'dark' ? '#FBBF24' : '#38BDF8',
                    backgroundColor: themeMode === 'dark' ? 'rgba(251, 191, 36, 0.1)' : 'rgba(56, 189, 248, 0.15)',
                    border: themeMode === 'dark' ? '1px solid rgba(251, 191, 36, 0.3)' : '1px solid rgba(56, 189, 248, 0.3)',
                    borderRadius: '8px',
                    p: 0.8,
                    transition: 'all 0.25s ease',
                    '&:hover': {
                      backgroundColor: themeMode === 'dark' ? 'rgba(251, 191, 36, 0.2)' : 'rgba(56, 189, 248, 0.25)',
                      transform: 'rotate(15deg) scale(1.05)',
                    },
                  }}
                  aria-label={themeMode === 'dark' ? 'Ativar modo claro' : 'Ativar modo noturno'}
                >
                  {themeMode === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </Box>
      </Box>

      {/* Modal de Configuração de Chave API */}
      <Dialog open={openKeyDialog} onClose={() => setOpenKeyDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 800 }}>
          <Sparkles size={20} color="#09A8C9" /> Chave Gemini API (Opcional)
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: '#718096', mb: 2 }}>
            A aplicação já possui motor inteligente integrado. Para processar transcrições inéditas com raciocínio ao vivo via Google Gemini, insira sua chave abaixo.
          </Typography>
          <TextField
            fullWidth
            type="password"
            label="API Key do Google Gemini"
            placeholder="AIzaSy..."
            value={tempKey}
            onChange={(e) => setTempKey(e.target.value)}
            variant="outlined"
            size="small"
            helperText="Sua chave fica salva apenas na sessão do seu navegador local."
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setOpenKeyDialog(false)} color="inherit">
            Cancelar
          </Button>
          <Button onClick={handleSave} variant="contained" color="primary">
            Salvar Chave
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default Header;
