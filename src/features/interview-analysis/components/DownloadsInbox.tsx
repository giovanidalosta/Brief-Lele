import React, { useState } from 'react';
import { Alert, Box, Button, IconButton, Tooltip, Typography, useTheme } from '@mui/material';
import { ExternalLink, FolderDown, Pencil, Unplug, X } from 'lucide-react';
import { readTranscriptFile } from '../helpers/batchFileImport';
import { useDownloadsWatcher, type PendingTranscript } from '../hooks/useDownloadsWatcher';

const ONEDRIVE_URL_KEY = 'recruiter_onedrive_url';

export interface InboxImport {
  name: string;
  fileName: string;
  transcript: string;
}

interface DownloadsInboxProps {
  /** Recebe a transcrição lida do arquivo detectado. */
  onImport: (item: InboxImport) => void;
  disabled?: boolean;
}

function readOneDriveUrl(): string {
  try {
    return localStorage.getItem(ONEDRIVE_URL_KEY) ?? '';
  } catch {
    return '';
  }
}

export const DownloadsInbox: React.FC<DownloadsInboxProps> = ({ onImport, disabled }) => {
  const isDark = useTheme().palette.mode === 'dark';
  const { status, folderName, pending, connect, disconnect, dismiss } = useDownloadsWatcher();
  const [oneDriveUrl, setOneDriveUrl] = useState(readOneDriveUrl);
  const [error, setError] = useState<string | null>(null);

  const accent = isDark ? '#19CFF5' : '#09A8C9';

  const openOneDrive = () => {
    if (oneDriveUrl) window.open(oneDriveUrl, '_blank', 'noopener,noreferrer');
    else editOneDriveUrl();
  };

  const editOneDriveUrl = () => {
    const value = window.prompt(
      'Cole o link da sua pasta Gravações no OneDrive (abra a pasta no navegador e copie o endereço):',
      oneDriveUrl
    );
    if (value === null) return;
    const url = value.trim();
    if (url && !/^https:\/\//i.test(url)) {
      setError('O link do OneDrive precisa começar com https://.');
      return;
    }
    setError(null);
    setOneDriveUrl(url);
    try {
      if (url) localStorage.setItem(ONEDRIVE_URL_KEY, url);
      else localStorage.removeItem(ONEDRIVE_URL_KEY);
    } catch {
      // sem localStorage: o link vale só nesta sessão
    }
  };

  const handleImport = async (item: PendingTranscript) => {
    try {
      const transcript = await readTranscriptFile(item.file);
      if (!transcript.trim()) {
        setError(`"${item.fileName}" está vazio.`);
        dismiss(item.key);
        return;
      }
      setError(null);
      onImport({ name: item.name, fileName: item.fileName, transcript });
      dismiss(item.key);
    } catch {
      setError(`Não foi possível ler "${item.fileName}".`);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        <Button size="small" variant="outlined" startIcon={<ExternalLink size={15} />} onClick={openOneDrive}>
          Abrir Gravações no OneDrive
        </Button>
        <Tooltip title={oneDriveUrl ? 'Alterar o link da pasta' : 'Definir o link da pasta'}>
          <IconButton size="small" aria-label="Alterar link da pasta Gravações do OneDrive" onClick={editOneDriveUrl}>
            <Pencil size={14} />
          </IconButton>
        </Tooltip>

        {status === 'idle' && (
          <Tooltip title="O Chrome não aceita a pasta Downloads inteira. Crie uma subpasta (ex.: Downloads\Transcrições), defina-a como local de download do navegador e conecte-a aqui.">
            <Button size="small" variant="outlined" startIcon={<FolderDown size={15} />} onClick={connect}>
              Conectar pasta de transcrições
            </Button>
          </Tooltip>
        )}
        {status === 'needs-permission' && (
          <Button size="small" variant="contained" startIcon={<FolderDown size={15} />} onClick={connect}>
            Reconectar pasta{folderName ? ` ${folderName}` : ''}
          </Button>
        )}
        {status === 'watching' && (
          <>
            <Typography variant="caption" color="text.secondary" role="status">
              Monitorando a pasta {folderName}
            </Typography>
            <Tooltip title="Parar de monitorar">
              <IconButton size="small" aria-label="Parar de monitorar a pasta" onClick={disconnect}>
                <Unplug size={14} />
              </IconButton>
            </Tooltip>
          </>
        )}
      </Box>

      {error && (
        <Alert severity="warning" role="status" onClose={() => setError(null)} sx={{ borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {pending.map((item) => (
        <Alert
          key={item.key}
          severity="info"
          role="status"
          icon={<FolderDown size={18} color={accent} />}
          sx={{ borderRadius: 2, alignItems: 'center' }}
          action={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Button size="small" variant="contained" disabled={disabled} onClick={() => handleImport(item)}>
                Importar
              </Button>
              <IconButton size="small" aria-label={`Ignorar ${item.fileName}`} onClick={() => dismiss(item.key)}>
                <X size={15} />
              </IconButton>
            </Box>
          }
        >
          Nova transcrição: <strong>{item.name}</strong>
        </Alert>
      ))}
    </Box>
  );
};
