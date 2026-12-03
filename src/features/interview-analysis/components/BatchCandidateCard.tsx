import React, { useRef, useState } from 'react';
import { Alert, Box, Button, Collapse, IconButton, Paper, Rating, TextField, Tooltip, Typography, useTheme } from '@mui/material';
import { keyframes } from '@mui/material/styles';
import { CheckCircle2, ChevronDown, ChevronUp, Circle, Clipboard, RotateCcw, Trash2, Upload } from 'lucide-react';
import type { BatchCandidate, MissingField } from '../types/batch';
import { getMissingFields } from '../types/batch';
import { ACCEPT_ATTR, readTranscriptFile } from '../helpers/batchFileImport';
import { FitStarsInput } from './FitStarsInput';
import { BATCH_STATUS_META, getVisualStatus } from './batchStatusMeta';

interface BatchCandidateCardProps {
  candidate: BatchCandidate;
  expanded: boolean;
  onToggle: () => void;
  onChange: (patch: Partial<BatchCandidate>) => void;
  onRemove: () => void;
  onRetry: () => void;
  onOpen: () => void;
  /** Trava a edição enquanto o lote roda. */
  disabled: boolean;
}

const runLine = keyframes`
  0% { transform: translateX(-100%); }
  100% { transform: translateX(350%); }
`;

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const reduceMotion = '@media (prefers-reduced-motion: reduce)';

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0][0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? '') : '';
  return (first + last).toUpperCase();
}

function describeMissing(missing: MissingField[]): string {
  if (missing.length === 0) return '';
  if (missing.length === 1) return `Falta ${missing[0] === 'nome' ? 'o nome' : missing[0] === 'transcrição' ? 'a transcrição' : `o ${missing[0]}`}.`;
  return `Faltam: ${missing.slice(0, -1).join(', ')} e ${missing[missing.length - 1]}.`;
}

function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

const Mark: React.FC<{ done: boolean; label: string }> = ({ done, label }) => (
  <Box
    component="span"
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 0.4,
      fontSize: '0.72rem',
      fontWeight: 600,
      color: done ? '#10B981' : 'text.secondary',
    }}
  >
    {done ? <CheckCircle2 size={13} aria-hidden /> : <Circle size={13} aria-hidden />}
    <span>{label}</span>
    <Box component="span" sx={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
      {done ? ' (preenchido)' : ' (pendente)'}
    </Box>
  </Box>
);

export const BatchCandidateCard: React.FC<BatchCandidateCardProps> = ({
  candidate,
  expanded,
  onToggle,
  onChange,
  onRemove,
  onRetry,
  onOpen,
  disabled,
}) => {
  const isDark = useTheme().palette.mode === 'dark';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pasteNotice, setPasteNotice] = useState<string | null>(null);

  const visual = getVisualStatus(candidate);
  const meta = BATCH_STATUS_META[visual];
  const StatusIcon = meta.Icon;
  const missing = getMissingFields(candidate);
  const locked = disabled || candidate.status === 'gerando' || candidate.status === 'pronto';
  const words = countWords(candidate.transcript);
  const fit = candidate.fitEvaluation;

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const text = await readTranscriptFile(file).catch(() => '');
    if (text.trim()) onChange({ transcript: text });
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        onChange({ transcript: text });
        setPasteNotice(null);
      }
    } catch {
      setPasteNotice('Não foi possível ler a área de transferência. Cole direto no campo com Ctrl+V.');
    }
  };

  const summary =
    missing.length > 0
      ? describeMissing(missing)
      : `${words.toLocaleString('pt-BR')} palavras · fit cultural ${fit.culturalFit} · fit técnico ${fit.technicalFit}`;

  return (
    <Paper
      id={`batch-card-${candidate.id}`}
      elevation={0}
      sx={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 3,
        borderLeft: `3px solid ${meta.color}`,
        backgroundColor: isDark ? 'rgba(15, 23, 42, 0.75)' : '#FFFFFF',
        scrollMarginTop: 16,
      }}
    >
      {candidate.status === 'gerando' && (
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            height: 2,
            width: '30%',
            backgroundColor: '#19CFF5',
            animation: `${runLine} 1.4s ease-in-out infinite`,
            [reduceMotion]: { animation: 'none', width: '100%', opacity: 0.5 },
          }}
        />
      )}

      {/* Cabeçalho */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.75, flexWrap: 'wrap' }}>
        <Box
          aria-hidden
          sx={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: '0.85rem',
            color: isDark ? '#19CFF5' : '#09A8C9',
            backgroundColor: isDark ? 'rgba(25, 207, 245, 0.12)' : 'rgba(9, 168, 201, 0.1)',
            border: isDark ? '1px solid rgba(25, 207, 245, 0.3)' : '1px solid rgba(9, 168, 201, 0.25)',
          }}
        >
          {initialsOf(candidate.name)}
        </Box>

        <Box sx={{ flex: '1 1 220px', minWidth: 0 }}>
          {candidate.status === 'pronto' ? (
            <Typography variant="subtitle1" fontWeight={700} noWrap>
              {candidate.name}
            </Typography>
          ) : (
            <TextField
              fullWidth
              size="small"
              variant="standard"
              placeholder="Nome do candidato"
              value={candidate.name}
              disabled={locked}
              onChange={(e) => onChange({ name: e.target.value })}
              slotProps={{ htmlInput: { 'aria-label': 'Nome do candidato', style: { fontWeight: 700 } } }}
            />
          )}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap', mt: 0.4 }}>
            <Box
              component="span"
              sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: '0.75rem', fontWeight: 700, color: meta.color }}
            >
              <StatusIcon
                size={13}
                aria-hidden
                style={candidate.status === 'gerando' ? { animation: `${spin} 1s linear infinite` } : undefined}
              />
              {meta.label}
            </Box>
            {candidate.nameIsSuggestion && candidate.status === 'pendente' && (
              <Typography variant="caption" color="text.secondary">
                nome sugerido pelo arquivo
              </Typography>
            )}
            {candidate.status !== 'pronto' && (
              <>
                <Mark done={candidate.transcript.trim().length > 0} label="Transcrição" />
                <Mark done={fit.culturalFit > 0} label="Fit cultural" />
                <Mark done={fit.technicalFit > 0} label="Fit técnico" />
              </>
            )}
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {candidate.status === 'erro' && (
            <Button size="small" variant="outlined" startIcon={<RotateCcw size={14} />} onClick={onRetry} disabled={disabled}>
              Tentar novamente
            </Button>
          )}
          {candidate.status === 'pronto' && (
            <Button size="small" variant="contained" onClick={onOpen}>
              Abrir parecer
            </Button>
          )}
          {candidate.status !== 'pronto' && (
            <Tooltip title={expanded ? 'Recolher' : 'Editar dados'}>
              <IconButton size="small" onClick={onToggle} aria-expanded={expanded} aria-label={expanded ? 'Recolher cartão' : 'Expandir cartão'}>
                {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title="Remover candidato">
            <span>
              <IconButton
                size="small"
                onClick={onRemove}
                disabled={candidate.status === 'gerando'}
                aria-label={`Remover ${candidate.name || 'candidato'}`}
                sx={{ '&:hover': { color: '#EF4444' } }}
              >
                <Trash2 size={16} />
              </IconButton>
            </span>
          </Tooltip>
        </Box>
      </Box>

      {/* Linha-resumo quando recolhido */}
      {!expanded && candidate.status !== 'pronto' && (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', px: 1.75, pb: 1.5, mt: -0.5 }}>
          {summary}
        </Typography>
      )}

      {candidate.status === 'erro' && candidate.error && (
        <Alert severity="error" sx={{ mx: 1.75, mb: 1.5, borderRadius: 2 }} role="alert">
          {candidate.error}
        </Alert>
      )}

      {/* Resultado */}
      {candidate.status === 'pronto' && (
        <Box sx={{ px: 1.75, pb: 1.75 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', mb: 0.75 }}>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
              <Typography variant="caption" color="text.secondary">
                Cultural
              </Typography>
              <Rating readOnly size="small" value={fit.culturalFit} sx={{ '& .MuiRating-iconFilled': { color: '#F59E0B' } }} />
            </Box>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
              <Typography variant="caption" color="text.secondary">
                Técnico
              </Typography>
              <Rating readOnly size="small" value={fit.technicalFit} sx={{ '& .MuiRating-iconFilled': { color: '#10B981' } }} />
            </Box>
          </Box>
          <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
            {(candidate.noteData?.finalVerdict || '').slice(0, 120)}
            {(candidate.noteData?.finalVerdict || '').length > 120 ? '…' : ''}
          </Typography>
          {candidate.pdfFolder && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
              PDF salvo em {candidate.pdfFolder}
            </Typography>
          )}
          {candidate.error && (
            <Alert severity="warning" sx={{ mt: 1, borderRadius: 2 }}>
              {candidate.error}
            </Alert>
          )}
        </Box>
      )}

      {/* Corpo editável */}
      <Collapse in={expanded && candidate.status !== 'pronto'} unmountOnExit>
        <Box sx={{ px: 1.75, pb: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <TextField
            fullWidth
            size="small"
            label="LinkedIn (opcional)"
            placeholder="https://www.linkedin.com/in/nome-do-candidato"
            value={candidate.linkedin}
            disabled={locked}
            onChange={(e) => onChange({ linkedin: e.target.value })}
          />

          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1, gap: 1, flexWrap: 'wrap' }}>
              <Typography variant="body2" fontWeight={600}>
                Transcrição da conversa
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <input ref={fileInputRef} type="file" accept={ACCEPT_ATTR} hidden onChange={handleFile} />
                <Button size="small" variant="outlined" startIcon={<Upload size={14} />} disabled={locked} onClick={() => fileInputRef.current?.click()}>
                  Upload
                </Button>
                <Button size="small" variant="outlined" startIcon={<Clipboard size={14} />} disabled={locked} onClick={handlePaste}>
                  Colar
                </Button>
              </Box>
            </Box>
            <TextField
              fullWidth
              multiline
              minRows={5}
              maxRows={12}
              placeholder="Cole aqui a transcrição desta entrevista..."
              value={candidate.transcript}
              disabled={locked}
              onChange={(e) => onChange({ transcript: e.target.value })}
              slotProps={{ htmlInput: { 'aria-label': 'Transcrição da conversa' } }}
              sx={{
                '& .MuiOutlinedInput-root': { fontFamily: 'monospace', fontSize: '0.85rem', lineHeight: 1.5 },
              }}
            />
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
              {words > 0 ? `${candidate.transcript.length.toLocaleString('pt-BR')} caracteres · ~${words.toLocaleString('pt-BR')} palavras` : 'Nenhum texto ainda'}
            </Typography>
            {pasteNotice && (
              <Typography variant="caption" color="error" sx={{ display: 'block' }}>
                {pasteNotice}
              </Typography>
            )}
          </Box>

          <Box>
            <Typography variant="body2" fontWeight={600}>
              Fit cultural
            </Typography>
            <FitStarsInput
              kind="cultural"
              compact
              value={fit.culturalFit}
              notes={fit.culturalNotes || ''}
              onChange={(value, notes) => onChange({ fitEvaluation: { ...fit, culturalFit: value, culturalNotes: notes } })}
            />
          </Box>
          <Box>
            <Typography variant="body2" fontWeight={600}>
              Fit técnico
            </Typography>
            <FitStarsInput
              kind="technical"
              compact
              value={fit.technicalFit}
              notes={fit.technicalNotes || ''}
              onChange={(value, notes) => onChange({ fitEvaluation: { ...fit, technicalFit: value, technicalNotes: notes } })}
            />
          </Box>
        </Box>
      </Collapse>
    </Paper>
  );
};
