import React, { useState, useEffect } from 'react';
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
  useTheme,
} from '@mui/material';
import { Key, Eye, EyeOff, HelpCircle } from 'lucide-react';
import type { LLMConfig, LLMProvider } from '@/types/interviewNote';
import { PROVIDERS_INFO } from '../helpers/providersInfo';

interface LlmConfigPanelProps {
  llmConfig: LLMConfig;
  setLlmConfig: React.Dispatch<React.SetStateAction<LLMConfig>>;
  onLoadSample?: (id: string) => void;
  activeSampleId?: string;
}

/** Provedor de IA + chave de API (guardada por provedor no localStorage). Usado nos modos Individual e Lote. */
export const LlmConfigPanel: React.FC<LlmConfigPanelProps> = ({
  llmConfig,
  setLlmConfig,
  onLoadSample,
  activeSampleId,
}) => {
  const [showApiKey, setShowApiKey] = useState(false);
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  // Carrega a chave salva do localStorage ao alternar de provedor
  useEffect(() => {
    const savedKey = localStorage.getItem(`recruiter_api_key_${llmConfig.provider}`);
    if (savedKey) {
      setLlmConfig((prev) => ({
        ...prev,
        apiKey: savedKey,
        model: '',
      }));
    } else {
      setLlmConfig((prev) => ({
        ...prev,
        apiKey: '',
        model: '',
      }));
    }
  }, [llmConfig.provider, setLlmConfig]);

  // Salva no localStorage quando a chave muda
  const handleApiKeyChange = (val: string) => {
    setLlmConfig((prev) => ({ ...prev, apiKey: val }));
    if (val.trim()) {
      localStorage.setItem(`recruiter_api_key_${llmConfig.provider}`, val.trim());
    } else {
      localStorage.removeItem(`recruiter_api_key_${llmConfig.provider}`);
    }
  };

  const handleProviderSelect = (provider: LLMProvider) => {
    setLlmConfig({
      provider,
      apiKey: localStorage.getItem(`recruiter_api_key_${provider}`) || '',
      model: '',
    });
  };

  const activeProvider = PROVIDERS_INFO[llmConfig.provider];
  const isKeyEmpty = !llmConfig.apiKey || llmConfig.apiKey.trim().length === 0;

  return (
      <Paper
        id="configuracao-ia-bloco"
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
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2} flexWrap="wrap" gap={1}>
          <Box display="flex" alignItems="center" gap={1.2}>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: isDark ? 'rgba(25, 207, 245, 0.12)' : 'rgba(9, 168, 201, 0.1)',
                border: isDark ? '1px solid rgba(25, 207, 245, 0.3)' : '1px solid rgba(9, 168, 201, 0.25)',
                color: isDark ? '#19CFF5' : '#09A8C9',
              }}
            >
              <Key size={18} />
            </Box>
            <Box>
              <Typography variant="subtitle1" fontWeight={700} color={isDark ? '#F8FAFC' : '#101720'}>
                Configuração da IA
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Escolha o provedor e insira sua chave (armazenada localmente)
              </Typography>
            </Box>
          </Box>

          {onLoadSample && (
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
              <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                Exemplos Prontos:
              </Typography>
              <Button
                size="small"
                variant={activeSampleId === 'lucas-silveira' ? 'contained' : 'outlined'}
                onClick={() => onLoadSample('lucas-silveira')}
                sx={{
                  fontSize: '0.75rem',
                  py: 0.3,
                  px: 1,
                  textTransform: 'none',
                  borderRadius: 1.5,
                  borderColor: 'rgba(25, 207, 245, 0.3)',
                  backgroundColor: activeSampleId === 'lucas-silveira' ? 'rgba(25, 207, 245, 0.25)' : 'transparent',
                  color: '#19CFF5',
                }}
              >
                Lucas (Fullstack)
              </Button>
              <Button
                size="small"
                variant={activeSampleId === 'mariana-costa' ? 'contained' : 'outlined'}
                onClick={() => onLoadSample('mariana-costa')}
                sx={{
                  fontSize: '0.75rem',
                  py: 0.3,
                  px: 1,
                  textTransform: 'none',
                  borderRadius: 1.5,
                  borderColor: 'rgba(121, 40, 202, 0.3)',
                  backgroundColor: activeSampleId === 'mariana-costa' ? 'rgba(121, 40, 202, 0.25)' : 'transparent',
                  color: '#A855F7',
                }}
              >
                Mariana (QA/Suporte)
              </Button>
            </Stack>
          )}
        </Stack>

        {/* Seletor de Provedor */}
        <Box
          sx={{
            display: 'grid',
            // Quebra em mais linhas quando a coluna é estreita (modo Lote), sem estourar a largura
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: 1.5,
            mb: 2,
          }}
        >
          {(Object.keys(PROVIDERS_INFO) as LLMProvider[]).map((provKey) => {
            const info = PROVIDERS_INFO[provKey];
            const isSelected = llmConfig.provider === provKey;
            const Icon = info.icon;

            return (
              <Box
                key={provKey}
                onClick={() => handleProviderSelect(provKey)}
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  cursor: 'pointer',
                  border: isSelected
                    ? `1.5px solid ${info.badgeColor}`
                    : isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #E2E8F0',
                  backgroundColor: isSelected
                    ? (isDark ? 'rgba(25, 207, 245, 0.12)' : 'rgba(9, 168, 201, 0.08)')
                    : (isDark ? 'rgba(30, 41, 59, 0.6)' : '#F8FAFC'),
                  transition: 'all 0.2s ease-in-out',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.2,
                  '&:hover': {
                    backgroundColor: isDark ? 'rgba(30, 41, 59, 0.85)' : '#F1F5F9',
                    borderColor: info.badgeColor,
                  },
                }}
              >
                <Box
                  sx={{
                    color: isSelected ? info.badgeColor : 'text.secondary',
                    display: 'flex',
                  }}
                >
                  <Icon size={20} />
                </Box>
                <Box>
                  <Typography
                    variant="body2"
                    fontWeight={isSelected ? 700 : 500}
                    color={isSelected ? (isDark ? '#FFFFFF' : '#0F172A') : (isDark ? '#CBD5E1' : '#475569')}
                    noWrap
                  >
                    {info.name}
                  </Typography>
                </Box>
              </Box>
            );
          })}
        </Box>

        {/* Input da Chave de API (o modelo é escolhido automaticamente conforme a chave) */}
        <Stack spacing={1.5}>
          <TextField
            fullWidth
            size="small"
            type={showApiKey ? 'text' : 'password'}
            label={`Chave de API (${activeProvider.name}) *`}
            placeholder={activeProvider.keyPlaceholder}
            value={llmConfig.apiKey}
            onChange={(e) => handleApiKeyChange(e.target.value)}
            error={isKeyEmpty}
            helperText={
              isKeyEmpty ? (
                <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                  Chave obrigatória.{' '}
                  <a
                    href={activeProvider.keyHelpUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: '#19CFF5', textDecoration: 'underline' }}
                  >
                    Obter chave no painel da {activeProvider.name}
                  </a>
                </Box>
              ) : (
                'Chave armazenada com segurança no seu navegador.'
              )
            }
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    onClick={() => setShowApiKey(!showApiKey)}
                    edge="end"
                    sx={{ color: 'text.secondary' }}
                  >
                    {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
                  </IconButton>
                  <Tooltip title="Abrir documentação do provedor para obter chave">
                    <IconButton
                      size="small"
                      component="a"
                      href={activeProvider.keyHelpUrl}
                      target="_blank"
                      rel="noreferrer"
                      sx={{ color: 'text.secondary', ml: 0.5 }}
                    >
                      <HelpCircle size={16} />
                    </IconButton>
                  </Tooltip>
                </InputAdornment>
              ),
            }}
          />
        </Stack>
      </Paper>
  );
};
