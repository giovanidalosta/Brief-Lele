import React, { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Typography, useTheme } from '@mui/material';
import { FileUp, Plus, Users } from 'lucide-react';
import type { BatchCandidate } from '../types/batch';
import { BatchCandidateCard } from './BatchCandidateCard';
import { ACCEPT_ATTR } from '../helpers/batchFileImport';

interface BatchCandidateListProps {
  candidates: BatchCandidate[];
  onAdd: () => void;
  onImport: (files: File[]) => void;
  /** Avisos sobre arquivos que não viraram cartão (um por linha). */
  importNotice: string | null;
  onChange: (id: string, patch: Partial<BatchCandidate>) => void;
  onRemove: (id: string) => void;
  onRetry: (id: string) => void;
  onOpen: (id: string) => void;
  /** Trava edição e importação enquanto o lote roda. */
  locked: boolean;
  /** Cartão a rolar até e abrir (ex.: o primeiro incompleto). */
  focusId?: string | null;
  onFocusHandled?: () => void;
}

export const BatchCandidateList: React.FC<BatchCandidateListProps> = ({
  candidates,
  onAdd,
  onImport,
  importNotice,
  onChange,
  onRemove,
  onRetry,
  onOpen,
  locked,
  focusId,
  onFocusHandled,
}) => {
  const isDark = useTheme().palette.mode === 'dark';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  // Escolha manual de expandir/recolher; sem escolha, abre quem ainda está pendente e recolhe os demais
  const [manualExpanded, setManualExpanded] = useState<Record<string, boolean>>({});

  const isExpanded = (c: BatchCandidate) => manualExpanded[c.id] ?? c.status === 'pendente';

  // Pedido de foco: abre o cartão durante a renderização (sem efeito) e rola até ele depois
  const [lastFocusId, setLastFocusId] = useState<string | null>(null);
  if (focusId && focusId !== lastFocusId) {
    setLastFocusId(focusId);
    setManualExpanded((prev) => ({ ...prev, [focusId]: true }));
  } else if (!focusId && lastFocusId) {
    setLastFocusId(null);
  }

  useEffect(() => {
    if (!focusId) return;
    // Espera o cartão abrir para rolar até ele. Sem limpeza do timer de propósito:
    // onFocusHandled zera focusId e rodaria a limpeza antes do scroll.
    window.setTimeout(() => {
      document.getElementById(`batch-card-${focusId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
    onFocusHandled?.();
  }, [focusId, onFocusHandled]);

  const openFileDialog = () => fileInputRef.current?.click();

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (locked) return;
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) onImport(files);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length > 0) onImport(files);
  };

  const accent = isDark ? '#19CFF5' : '#09A8C9';
  const isEmpty = candidates.length === 0;

  return (
    <Box
      onDragOver={(e) => {
        e.preventDefault();
        if (!locked) setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={handleDrop}
      sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Users size={18} color={accent} aria-hidden />
          <Typography variant="subtitle1" fontWeight={700} color={isDark ? '#F8FAFC' : '#101720'}>
            Candidatos ({candidates.length})
          </Typography>
        </Box>
        <Button size="small" variant="outlined" startIcon={<Plus size={15} />} onClick={onAdd} disabled={locked}>
          Adicionar candidato
        </Button>
      </Box>

      {importNotice && (
        <Alert
          severity="warning"
          role="status"
          sx={{
            borderRadius: 2,
            whiteSpace: 'pre-line',
            color: isDark ? '#FDE68A' : '#92400E',
            backgroundColor: isDark ? 'rgba(245, 158, 11, 0.15)' : '#FFFBEB',
            border: '1px solid rgba(245, 158, 11, 0.4)',
          }}
        >
          {importNotice}
        </Alert>
      )}

      {candidates.map((candidate) => (
        <BatchCandidateCard
          key={candidate.id}
          candidate={candidate}
          expanded={isExpanded(candidate)}
          onToggle={() => setManualExpanded((prev) => ({ ...prev, [candidate.id]: !isExpanded(candidate) }))}
          onChange={(patch) => onChange(candidate.id, patch)}
          onRemove={() => onRemove(candidate.id)}
          onRetry={() => onRetry(candidate.id)}
          onOpen={() => onOpen(candidate.id)}
          disabled={locked}
        />
      ))}

      <input ref={fileInputRef} type="file" accept={ACCEPT_ATTR} multiple hidden onChange={handleFileInput} />

      <Box
        role="button"
        tabIndex={locked ? -1 : 0}
        aria-disabled={locked}
        aria-label="Adicionar transcrições em .txt, .vtt ou .docx"
        onClick={() => !locked && openFileDialog()}
        onKeyDown={(e) => {
          if (!locked && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            openFileDialog();
          }
        }}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 0.75,
          textAlign: 'center',
          px: 2,
          py: isEmpty ? 6 : 2.5,
          borderRadius: 3,
          cursor: locked ? 'not-allowed' : 'pointer',
          opacity: locked ? 0.5 : 1,
          border: `1.5px dashed ${dragging ? accent : isDark ? 'rgba(255, 255, 255, 0.2)' : '#CBD5E1'}`,
          backgroundColor: dragging ? (isDark ? 'rgba(25, 207, 245, 0.08)' : 'rgba(9, 168, 201, 0.06)') : 'transparent',
          transition: 'border-color 0.15s ease, background-color 0.15s ease',
          '&:hover': { borderColor: accent },
          '&:focus-visible': { outline: `2px solid ${accent}`, outlineOffset: 2 },
        }}
      >
        <FileUp size={isEmpty ? 28 : 20} color={accent} aria-hidden />
        <Typography variant="body2" fontWeight={600} color={isDark ? '#F1F5F9' : '#1E293B'}>
          {isEmpty
            ? 'Arraste as transcrições aqui ou adicione um candidato. Cada um vira um parecer.'
            : 'Arraste mais transcrições aqui'}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Arquivos .txt, .vtt ou .docx. Um cartão por arquivo.
        </Typography>
      </Box>
    </Box>
  );
};
