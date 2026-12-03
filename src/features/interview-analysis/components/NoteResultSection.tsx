import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Stack,
  Button,
  Chip,
  TextField,
  Divider,
  Tabs,
  Tab,
  IconButton,
  Tooltip,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Snackbar,
  Alert,
  Rating,
  useTheme,
} from '@mui/material';
import {
  Copy,
  ChevronDown,
  Check,
  Printer,
  Edit3,
  User,
  GraduationCap,
  Calendar,
  Users,
  Briefcase,
  DollarSign,
  Award,
  MessageSquare,
  HelpCircle,
  FileCheck,
  Plus,
  Trash2,
  FileText,
  RotateCcw,
  Download,
  Send,
  HeartHandshake,
  Cpu,
  Linkedin,
  ExternalLink,
  FolderOpen,
} from 'lucide-react';
import type { InterviewNoteData, CandidateDecisionStatus } from '@/types/interviewNote';
import {
  formatInterviewNoteAsText,
  formatInterviewNoteForMessaging,
  DECISION_STATUS_MAP,
  CULTURAL_FIT_LABELS,
  TECHNICAL_FIT_LABELS,
} from '@/types/interviewNote';
import { PrintableInterviewReport } from './PrintableInterviewReport';
import {
  isFolderSaveSupported,
  getSavedFolderName,
  pickFolder,
  ensureFolderAccess,
  savePdfToFolder,
  buildPdfFileName,
  renderNoteToPdfBlob,
} from '../helpers/pdfFolderStorage';

interface NoteResultSectionProps {
  noteData: InterviewNoteData;
  setNoteData: (updater: (prev: InterviewNoteData) => InterviewNoteData) => void;
  roleHint?: string;
  onReset: () => void;
  /** Texto do botão que chama `onReset` (padrão: "Nova análise"). O lote usa "Voltar ao lote". */
  resetLabel?: string;
  resetTooltip?: string;
  /** Sinaliza que o parecer acabou de ser gerado e deve ser salvo automaticamente na pasta. */
  autoSavePending?: boolean;
  onAutoSaveHandled?: () => void;
}

export const NoteResultSection: React.FC<NoteResultSectionProps> = ({
  noteData,
  setNoteData,
  roleHint,
  onReset,
  resetLabel = 'Nova análise',
  resetTooltip = 'Limpar e iniciar nova análise',
  autoSavePending,
  onAutoSaveHandled,
}) => {
  const [activeTab, setActiveTab] = useState<'cards' | 'executive' | 'raw'>('cards');
  const [copied, setCopied] = useState(false);
  const [copiedTeams, setCopiedTeams] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('Anotação copiada para a área de transferência!');
  const [copyMenuAnchor, setCopyMenuAnchor] = useState<HTMLElement | null>(null);
  const [rawTextEdited, setRawTextEdited] = useState<string | null>(null);

  const [folderName, setFolderName] = useState<string | null>(null);
  const [savingPdf, setSavingPdf] = useState(false);
  const folderSupported = isFolderSaveSupported();

  useEffect(() => {
    if (folderSupported) getSavedFolderName().then(setFolderName).catch(() => undefined);
  }, [folderSupported]);

  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const cardPaperSx = {
    p: 2.5,
    borderRadius: 3,
    backgroundColor: isDark ? 'rgba(15, 23, 42, 0.75)' : '#FFFFFF',
    backdropFilter: isDark ? 'blur(16px)' : 'none',
    border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
    boxShadow: isDark ? '0 8px 32px rgba(0, 0, 0, 0.25)' : '0 4px 16px rgba(0, 0, 0, 0.04)',
    transition: 'background-color 0.25s ease, border-color 0.25s ease',
  };

  const actionButtonSx = {
    textTransform: 'none',
    fontWeight: 700,
    fontSize: '0.825rem',
    px: 1.8,
    py: 0.8,
    borderRadius: 2,
    borderColor: isDark ? 'rgba(25, 207, 245, 0.45)' : '#09A8C9',
    color: isDark ? '#19CFF5' : '#09A8C9',
    '&:hover': {
      borderColor: isDark ? '#19CFF5' : '#078BA7',
      backgroundColor: isDark ? 'rgba(25, 207, 245, 0.1)' : 'rgba(9, 168, 201, 0.08)',
    },
  };

  // Soft/Hard skill input temporário
  const [newSoftSkill, setNewSoftSkill] = useState('');
  const [newHardSkill, setNewHardSkill] = useState('');
  const [newNextStep, setNewNextStep] = useState('');

  // Texto formatado para cópia/exibição
  const currentFormattedText = rawTextEdited !== null ? rawTextEdited : formatInterviewNoteAsText(noteData, roleHint);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentFormattedText);
      setCopied(true);
      setToastMessage('Parecer completo copiado para a área de transferência!');
      setToastOpen(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      alert('Não foi possível copiar automaticamente para a área de transferência.');
    }
  };

  const handleCopyTeams = async () => {
    try {
      const teamsText = formatInterviewNoteForMessaging(noteData, roleHint);
      await navigator.clipboard.writeText(teamsText);
      setCopiedTeams(true);
      setToastMessage('Resumo executivo pronto para Teams / WhatsApp copiado!');
      setToastOpen(true);
      setTimeout(() => setCopiedTeams(false), 2500);
    } catch {
      alert('Não foi possível copiar o resumo para Teams/WhatsApp.');
    }
  };

  const handleDownloadFile = (type: 'txt' | 'md') => {
    const candidateClean = (noteData.personalData.name || 'Candidato').replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `Parecer_${candidateClean}.${type}`;
    const content = type === 'md'
      ? `# Parecer de Seleção\n\n${currentFormattedText}`
      : currentFormattedText;
    
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSelectDecision = (status: CandidateDecisionStatus) => {
    setNoteData((prev) => ({
      ...prev,
      decisionStatus: prev.decisionStatus === status ? undefined : status,
    }));
    setRawTextEdited(null);
  };

  const handlePrint = () => {
    // O navegador usa document.title como nome do arquivo ao salvar em PDF
    const previousTitle = document.title;
    const clean = (value?: string) =>
      (value || '').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();
    const fileTitle = ['Parecer', clean(noteData.personalData.name), clean(roleHint)].filter(Boolean).join(' - ');
    document.title = fileTitle;

    const restoreTitle = () => {
      document.title = previousTitle;
      window.removeEventListener('afterprint', restoreTitle);
    };
    window.addEventListener('afterprint', restoreTitle);
    window.print();
  };

  const showToast = (message: string) => {
    setToastMessage(message);
    setToastOpen(true);
  };

  /** Gera o PDF (texto real) e grava na pasta configurada. */
  const savePdfToConfiguredFolder = async (interactive: boolean) => {
    if (savingPdf) return;
    setSavingPdf(true);
    try {
      // Permissão primeiro: o prompt do navegador exige o clique recente do usuário
      let access = await ensureFolderAccess(interactive);
      if (access === 'no-folder' && interactive) {
        const name = await pickFolder();
        if (!name) return;
        setFolderName(name);
        access = await ensureFolderAccess(true);
      }
      if (access !== 'ok') {
        if (interactive) showToast('Sem permissão para gravar na pasta. Tente novamente e permita o acesso.');
        return;
      }

      const blob = await renderNoteToPdfBlob(noteData, roleHint);
      const result = await savePdfToFolder(
        blob,
        buildPdfFileName(noteData.personalData.name, roleHint),
        interactive,
      );
      if (result.status === 'saved') showToast(`PDF salvo em "${result.folder}": ${result.filename}`);
    } catch (err) {
      console.error('Falha ao salvar PDF na pasta:', err);
      showToast('Não foi possível salvar o PDF na pasta.');
    } finally {
      setSavingPdf(false);
    }
  };

  const handleChangeFolder = async () => {
    try {
      const name = await pickFolder();
      if (name) {
        setFolderName(name);
        showToast(`Pasta definida: ${name}`);
      }
    } catch {
      showToast('Não foi possível selecionar a pasta.');
    }
  };

  // Salvamento automático logo após gerar (só se a permissão da pasta já estiver ativa nesta sessão)
  useEffect(() => {
    if (!autoSavePending) return;
    onAutoSaveHandled?.();
    if (folderSupported) void savePdfToConfiguredFolder(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSavePending]);

  // Funções de manipulação de skills
  const handleRemoveSoftSkill = (index: number) => {
    setNoteData((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        softSkills: prev.skills.softSkills.filter((_, i) => i !== index),
      },
    }));
    setRawTextEdited(null);
  };

  const handleAddSoftSkill = () => {
    if (!newSoftSkill.trim()) return;
    setNoteData((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        softSkills: [...prev.skills.softSkills, newSoftSkill.trim()],
      },
    }));
    setNewSoftSkill('');
    setRawTextEdited(null);
  };

  const handleRemoveHardSkill = (index: number) => {
    setNoteData((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        hardSkills: prev.skills.hardSkills.filter((_, i) => i !== index),
      },
    }));
    setRawTextEdited(null);
  };

  const handleAddHardSkill = () => {
    if (!newHardSkill.trim()) return;
    setNoteData((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        hardSkills: [...prev.skills.hardSkills, newHardSkill.trim()],
      },
    }));
    setNewHardSkill('');
    setRawTextEdited(null);
  };

  const handleAddNextStep = () => {
    if (!newNextStep.trim()) return;
    setNoteData((prev) => ({
      ...prev,
      nextStepsSuggestions: [...prev.nextStepsSuggestions, newNextStep.trim()],
    }));
    setNewNextStep('');
    setRawTextEdited(null);
  };

  const handleRemoveNextStep = (index: number) => {
    setNoteData((prev) => ({
      ...prev,
      nextStepsSuggestions: prev.nextStepsSuggestions.filter((_, i) => i !== index),
    }));
    setRawTextEdited(null);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      {/* Barra de Ações Superior */}
      <Paper
        elevation={0}
        className="no-print"
        sx={{
          p: 2,
          borderRadius: 3,
          backgroundColor: isDark ? 'rgba(15, 23, 42, 0.75)' : '#FFFFFF',
          backdropFilter: isDark ? 'blur(16px)' : 'none',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
          boxShadow: isDark ? '0 8px 32px rgba(0, 0, 0, 0.25)' : '0 4px 16px rgba(0, 0, 0, 0.04)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        {/* Alternador de Abas */}
        <Tabs
          value={activeTab}
          onChange={(_, val) => setActiveTab(val)}
          sx={{
            minHeight: 'auto',
            '& .MuiTabs-indicator': {
              backgroundColor: isDark ? '#19CFF5' : '#09A8C9',
              height: 3,
              borderRadius: 1.5,
            },
          }}
        >
          <Tab
            value="cards"
            label="Edição em Cards"
            icon={<Edit3 size={16} />}
            iconPosition="start"
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.85rem',
              minHeight: 38,
              color: 'text.secondary',
              '&.Mui-selected': { color: isDark ? '#19CFF5' : '#09A8C9' },
            }}
          />
          <Tab
            value="executive"
            label="Parecer Executivo (PDF)"
            icon={<FileCheck size={16} />}
            iconPosition="start"
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.85rem',
              minHeight: 38,
              color: 'text.secondary',
              '&.Mui-selected': { color: isDark ? '#19CFF5' : '#09A8C9' },
            }}
          />
          <Tab
            value="raw"
            label="Texto Puro"
            icon={<FileText size={16} />}
            iconPosition="start"
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.85rem',
              minHeight: 38,
              color: 'text.secondary',
              '&.Mui-selected': { color: isDark ? '#19CFF5' : '#09A8C9' },
            }}
          />
        </Tabs>

        {/* Nova análise (fora do grupo de exportação para evitar clique acidental) */}
        <Tooltip title={resetTooltip}>
          <Button
            size="small"
            onClick={onReset}
            startIcon={<RotateCcw size={15} />}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.8rem',
              color: 'text.secondary',
              '&:hover': { color: '#EF4444', backgroundColor: 'rgba(239, 68, 68, 0.08)' },
            }}
          >
            {resetLabel}
          </Button>
        </Tooltip>
      </Paper>

      {/* Barra Seletora de Decisão do Candidato */}
      <Paper
        elevation={0}
        className="no-print"
        sx={{
          p: 1.8,
          px: 2.2,
          borderRadius: 2.5,
          backgroundColor: isDark ? 'rgba(15, 23, 42, 0.65)' : '#F8FAFC',
          backdropFilter: isDark ? 'blur(16px)' : 'none',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Award size={18} color={isDark ? '#19CFF5' : '#09A8C9'} />
          <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: isDark ? '#F1F5F9' : '#1E293B' }}>
            Decisão do Processo:
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
          {Object.values(DECISION_STATUS_MAP).map((status) => {
            const isSelected = noteData.decisionStatus === status.id;
            return (
              <Chip
                key={status.id}
                label={`${status.emoji} ${status.label}`}
                clickable
                onClick={() => handleSelectDecision(status.id)}
                size="small"
                sx={{
                  fontWeight: isSelected ? 800 : 600,
                  fontSize: '0.78rem',
                  py: 1.8,
                  px: 0.5,
                  borderRadius: 2,
                  cursor: 'pointer',
                  backgroundColor: isSelected
                    ? (isDark ? 'rgba(255, 255, 255, 0.16)' : status.bgColor)
                    : (isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF'),
                  color: isSelected ? (isDark ? '#FFFFFF' : status.color) : 'text.secondary',
                  border: isSelected
                    ? `2px solid ${status.borderColor}`
                    : (isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #CBD5E1'),
                  boxShadow: isSelected ? `0 0 12px ${status.borderColor}50` : 'none',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : status.bgColor,
                    borderColor: status.borderColor,
                  },
                }}
              />
            );
          })}
        </Stack>
      </Paper>

      {/* Conteúdo na Tela (Oculto durante a impressão real, permitindo saída limpa) */}
      <Box className="screen-only">
        {/* Conteúdo da Aba 1: Cards Visuais Editáveis */}
        {activeTab === 'cards' && (
          <Stack spacing={2.5}>
          {/* Card de Avaliação de Fit do Recrutador */}
          {noteData.fitEvaluation && (
            <Paper elevation={0} sx={cardPaperSx}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2} flexWrap="wrap" gap={1}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Award size={18} color={isDark ? '#19CFF5' : '#09A8C9'} />
                  <Typography variant="subtitle1" fontWeight={700} color={isDark ? '#F8FAFC' : '#101720'}>
                    Avaliação de Fit (Recrutador)
                  </Typography>
                </Stack>
                <Chip
                  label="Calibração da IA"
                  size="small"
                  sx={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    backgroundColor: isDark ? 'rgba(25, 207, 245, 0.12)' : '#E0F8FD',
                    color: isDark ? '#19CFF5' : '#078BA7',
                    border: isDark ? '1px solid rgba(25, 207, 245, 0.25)' : '1px solid #BAE6FD',
                  }}
                />
              </Stack>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                  gap: 2,
                }}
              >
                {/* Fit Cultural */}
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2.5,
                    backgroundColor: isDark ? 'rgba(0, 0, 0, 0.22)' : '#F8FAFC',
                    border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={1} mb={0.5}>
                    <HeartHandshake size={16} color={isDark ? '#19CFF5' : '#09A8C9'} />
                    <Typography variant="caption" fontWeight={800} color="text.secondary">
                      FIT CULTURAL & VALORES
                    </Typography>
                  </Stack>
                  <Stack direction="row" alignItems="center" spacing={1} my={1}>
                    <Rating
                      value={noteData.fitEvaluation.culturalFit}
                      onChange={(_, val) => {
                        setNoteData((prev) => ({
                          ...prev,
                          fitEvaluation: {
                            ...prev.fitEvaluation!,
                            culturalFit: val || 0,
                          },
                        }));
                        setRawTextEdited(null);
                      }}
                      sx={{
                        color: '#F59E0B',
                        fontSize: '1.5rem',
                      }}
                    />
                    <Typography variant="body2" fontWeight={800}>
                      {noteData.fitEvaluation.culturalFit}/5
                    </Typography>
                  </Stack>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1, fontWeight: 600 }}>
                    {CULTURAL_FIT_LABELS[noteData.fitEvaluation.culturalFit] || 'Não avaliado'}
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    multiline
                    rows={2}
                    placeholder="Observações culturais..."
                    value={noteData.fitEvaluation.culturalNotes || ''}
                    onChange={(e) => {
                      setNoteData((prev) => ({
                        ...prev,
                        fitEvaluation: {
                          ...prev.fitEvaluation!,
                          culturalNotes: e.target.value,
                        },
                      }));
                      setRawTextEdited(null);
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        fontSize: '0.82rem',
                      },
                    }}
                  />
                </Box>

                {/* Fit Técnico */}
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2.5,
                    backgroundColor: isDark ? 'rgba(0, 0, 0, 0.22)' : '#F8FAFC',
                    border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={1} mb={0.5}>
                    <Cpu size={16} color={isDark ? '#10B981' : '#059669'} />
                    <Typography variant="caption" fontWeight={800} color="text.secondary">
                      FIT TÉCNICO & REQUISITOS
                    </Typography>
                  </Stack>
                  <Stack direction="row" alignItems="center" spacing={1} my={1}>
                    <Rating
                      value={noteData.fitEvaluation.technicalFit}
                      onChange={(_, val) => {
                        setNoteData((prev) => ({
                          ...prev,
                          fitEvaluation: {
                            ...prev.fitEvaluation!,
                            technicalFit: val || 0,
                          },
                        }));
                        setRawTextEdited(null);
                      }}
                      sx={{
                        color: '#10B981',
                        fontSize: '1.5rem',
                      }}
                    />
                    <Typography variant="body2" fontWeight={800}>
                      {noteData.fitEvaluation.technicalFit}/5
                    </Typography>
                  </Stack>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1, fontWeight: 600 }}>
                    {TECHNICAL_FIT_LABELS[noteData.fitEvaluation.technicalFit] || 'Não avaliado'}
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    multiline
                    rows={2}
                    placeholder="Observações técnicas..."
                    value={noteData.fitEvaluation.technicalNotes || ''}
                    onChange={(e) => {
                      setNoteData((prev) => ({
                        ...prev,
                        fitEvaluation: {
                          ...prev.fitEvaluation!,
                          technicalNotes: e.target.value,
                        },
                      }));
                      setRawTextEdited(null);
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        fontSize: '0.82rem',
                      },
                    }}
                  />
                </Box>
              </Box>
            </Paper>
          )}

          {/* Card 1: Dados Pessoais */}
          <Paper elevation={0} sx={cardPaperSx}>
            <Stack direction="row" alignItems="center" spacing={1} mb={2}>
              <User size={18} color={isDark ? '#19CFF5' : '#09A8C9'} />
              <Typography variant="subtitle1" fontWeight={700} color={isDark ? '#F8FAFC' : '#101720'}>
                Dados Pessoais
              </Typography>
              {roleHint && (
                <Chip
                  size="small"
                  label={`Vaga: ${roleHint}`}
                  sx={{
                    ml: 'auto',
                    backgroundColor: 'rgba(25, 207, 245, 0.1)',
                    color: '#19CFF5',
                    border: '1px solid rgba(25, 207, 245, 0.25)',
                    fontWeight: 600,
                  }}
                />
              )}
            </Stack>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: 2,
              }}
            >
              <TextField
                size="small"
                label="Nome"
                value={noteData.personalData.name}
                onChange={(e) => {
                  setNoteData((prev) => ({
                    ...prev,
                    personalData: { ...prev.personalData, name: e.target.value },
                  }));
                  setRawTextEdited(null);
                }}
                InputProps={{
                  startAdornment: <User size={15} style={{ marginRight: 8, opacity: 0.5 }} />,
                }}
              />

              <TextField
                size="small"
                label="Idade"
                value={noteData.personalData.age}
                onChange={(e) => {
                  setNoteData((prev) => ({
                    ...prev,
                    personalData: { ...prev.personalData, age: e.target.value },
                  }));
                  setRawTextEdited(null);
                }}
                InputProps={{
                  startAdornment: <Calendar size={15} style={{ marginRight: 8, opacity: 0.5 }} />,
                }}
              />

              <TextField
                size="small"
                label="Formação"
                value={noteData.personalData.education}
                onChange={(e) => {
                  setNoteData((prev) => ({
                    ...prev,
                    personalData: { ...prev.personalData, education: e.target.value },
                  }));
                  setRawTextEdited(null);
                }}
                InputProps={{
                  startAdornment: <GraduationCap size={15} style={{ marginRight: 8, opacity: 0.5 }} />,
                }}
              />

              <TextField
                size="small"
                label="Contexto familiar"
                value={noteData.personalData.familyContext}
                onChange={(e) => {
                  setNoteData((prev) => ({
                    ...prev,
                    personalData: { ...prev.personalData, familyContext: e.target.value },
                  }));
                  setRawTextEdited(null);
                }}
                InputProps={{
                  startAdornment: <Users size={15} style={{ marginRight: 8, opacity: 0.5 }} />,
                }}
              />

              <TextField
                size="small"
                label="LinkedIn"
                placeholder="https://www.linkedin.com/in/..."
                value={noteData.personalData.linkedin || ''}
                onChange={(e) => {
                  setNoteData((prev) => ({
                    ...prev,
                    personalData: { ...prev.personalData, linkedin: e.target.value },
                  }));
                  setRawTextEdited(null);
                }}
                InputProps={{
                  startAdornment: <Linkedin size={15} style={{ marginRight: 8, opacity: 0.5 }} />,
                  endAdornment: noteData.personalData.linkedin ? (
                    <IconButton
                      size="small"
                      component="a"
                      href={noteData.personalData.linkedin.startsWith('http') ? noteData.personalData.linkedin : `https://${noteData.personalData.linkedin}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{ p: 0.5 }}
                    >
                      <ExternalLink size={13} />
                    </IconButton>
                  ) : undefined,
                }}
              />
            </Box>
          </Paper>

          {/* Card 2: Experiências Profissionais */}
          <Paper elevation={0} sx={cardPaperSx}>
            <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
              <Briefcase size={18} color={isDark ? '#C084FC' : '#7928CA'} />
              <Typography variant="subtitle1" fontWeight={700} color={isDark ? '#F8FAFC' : '#101720'}>
                Experiências Profissionais
              </Typography>
            </Stack>

            <TextField
              fullWidth
              multiline
              minRows={4}
              value={noteData.professionalExperience}
              onChange={(e) => {
                setNoteData((prev) => ({ ...prev, professionalExperience: e.target.value }));
                setRawTextEdited(null);
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  lineHeight: 1.6,
                  fontSize: '0.9rem',
                },
              }}
            />
          </Paper>

          {/* Card 3: Salário Atual */}
          <Paper elevation={0} sx={cardPaperSx}>
            <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
              <DollarSign size={18} color="#10B981" />
              <Typography variant="subtitle1" fontWeight={700} color={isDark ? '#F8FAFC' : '#101720'}>
                Salário Atual
              </Typography>
            </Stack>

            <TextField
              fullWidth
              size="small"
              value={noteData.currentSalary}
              onChange={(e) => {
                setNoteData((prev) => ({ ...prev, currentSalary: e.target.value }));
                setRawTextEdited(null);
              }}
            />
          </Paper>

          {/* Card 4: Skills */}
          <Paper elevation={0} sx={cardPaperSx}>
            <Stack direction="row" alignItems="center" spacing={1} mb={2}>
              <Award size={18} color="#F59E0B" />
              <Typography variant="subtitle1" fontWeight={700} color={isDark ? '#F8FAFC' : '#101720'}>
                Skills
              </Typography>
            </Stack>

            <Stack spacing={2.5}>
              {/* Comunicação */}
              <Box>
                <Typography variant="body2" fontWeight={600} color={isDark ? '#CBD5E1' : '#334155'} mb={1} display="flex" alignItems="center" gap={1}>
                  <MessageSquare size={15} color={isDark ? '#19CFF5' : '#09A8C9'} /> Comunicação:
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  value={noteData.skills.communication}
                  onChange={(e) => {
                    setNoteData((prev) => ({
                      ...prev,
                      skills: { ...prev.skills, communication: e.target.value },
                    }));
                    setRawTextEdited(null);
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      fontSize: '0.875rem',
                    },
                  }}
                />
              </Box>

              <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.06)' }} />

              {/* Soft Skills */}
              <Box>
                <Typography variant="body2" fontWeight={600} color={isDark ? '#CBD5E1' : '#334155'} mb={1}>
                  Soft Skills:
                </Typography>
                <Box display="flex" flexWrap="wrap" gap={1} mb={1.5}>
                  {noteData.skills.softSkills.map((skill, index) => (
                    <Chip
                      key={index}
                      label={skill}
                      onDelete={() => handleRemoveSoftSkill(index)}
                      sx={{
                        backgroundColor: isDark ? 'rgba(121, 40, 202, 0.18)' : 'rgba(121, 40, 202, 0.1)',
                        color: isDark ? '#C084FC' : '#7928CA',
                        border: isDark ? '1px solid rgba(121, 40, 202, 0.35)' : '1px solid rgba(121, 40, 202, 0.25)',
                        fontWeight: 600,
                      }}
                    />
                  ))}
                  {noteData.skills.softSkills.length === 0 && (
                    <Typography variant="caption" color="text.secondary">
                      Nenhuma soft skill listada.
                    </Typography>
                  )}
                </Box>
                <Stack direction="row" spacing={1}>
                  <TextField
                    size="small"
                    placeholder="Adicionar soft skill..."
                    value={newSoftSkill}
                    onChange={(e) => setNewSoftSkill(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddSoftSkill()}
                    sx={{ maxWidth: 300 }}
                  />
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Plus size={14} />}
                    onClick={handleAddSoftSkill}
                    sx={{
                      textTransform: 'none',
                      borderColor: isDark ? 'rgba(255,255,255,0.16)' : '#CBD5E1',
                      color: isDark ? '#E2E8F0' : '#334155',
                    }}
                  >
                    Adicionar
                  </Button>
                </Stack>
              </Box>

              <Divider sx={{ borderColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#E2E8F0' }} />

              {/* Hard Skills */}
              <Box>
                <Typography variant="body2" fontWeight={600} color={isDark ? '#CBD5E1' : '#334155'} mb={1}>
                  Hard Skills:
                </Typography>
                <Box display="flex" flexWrap="wrap" gap={1} mb={1.5}>
                  {noteData.skills.hardSkills.map((skill, index) => (
                    <Chip
                      key={index}
                      label={skill}
                      onDelete={() => handleRemoveHardSkill(index)}
                      sx={{
                        backgroundColor: isDark ? 'rgba(25, 207, 245, 0.15)' : 'rgba(9, 168, 201, 0.1)',
                        color: isDark ? '#19CFF5' : '#0891B2',
                        border: isDark ? '1px solid rgba(25, 207, 245, 0.35)' : '1px solid rgba(9, 168, 201, 0.25)',
                        fontWeight: 600,
                      }}
                    />
                  ))}
                  {noteData.skills.hardSkills.length === 0 && (
                    <Typography variant="caption" color="text.secondary">
                      Nenhuma hard skill listada.
                    </Typography>
                  )}
                </Box>
                <Stack direction="row" spacing={1}>
                  <TextField
                    size="small"
                    placeholder="Adicionar hard skill..."
                    value={newHardSkill}
                    onChange={(e) => setNewHardSkill(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddHardSkill()}
                    sx={{ maxWidth: 300 }}
                  />
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Plus size={14} />}
                    onClick={handleAddHardSkill}
                    sx={{
                      textTransform: 'none',
                      borderColor: isDark ? 'rgba(255,255,255,0.16)' : '#CBD5E1',
                      color: isDark ? '#E2E8F0' : '#334155',
                    }}
                  >
                    Adicionar
                  </Button>
                </Stack>
              </Box>
            </Stack>
          </Paper>

          {/* Card 5: Sugestões do que investigar na próxima etapa */}
          <Paper elevation={0} sx={cardPaperSx}>
            <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
              <HelpCircle size={18} color={isDark ? '#38BDF8' : '#0284C7'} />
              <Typography variant="subtitle1" fontWeight={700} color={isDark ? '#F8FAFC' : '#101720'}>
                Sugestões do que investigar na próxima etapa
              </Typography>
            </Stack>

            <Stack spacing={1.5} mb={2}>
              {noteData.nextStepsSuggestions.map((step, index) => (
                <Box
                  key={index}
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    backgroundColor: isDark ? 'rgba(30, 41, 59, 0.6)' : '#F8FAFC',
                    border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 1.5,
                  }}
                >
                  <Typography variant="body2" color={isDark ? '#F1F5F9' : '#1E293B'} sx={{ lineHeight: 1.5 }}>
                    • {step}
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={() => handleRemoveNextStep(index)}
                    sx={{ color: 'text.secondary', '&:hover': { color: '#EF4444' } }}
                  >
                    <Trash2 size={14} />
                  </IconButton>
                </Box>
              ))}
              {noteData.nextStepsSuggestions.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                  Nenhuma sugestão registrada para a próxima etapa.
                </Typography>
              )}
            </Stack>

            <Stack direction="row" spacing={1}>
              <TextField
                fullWidth
                size="small"
                placeholder="Adicionar nova pergunta ou ponto para o gestor validar..."
                value={newNextStep}
                onChange={(e) => setNewNextStep(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddNextStep()}
              />
              <Button
                variant="outlined"
                size="small"
                startIcon={<Plus size={14} />}
                onClick={handleAddNextStep}
                sx={{
                  textTransform: 'none',
                  whiteSpace: 'nowrap',
                  borderColor: isDark ? 'rgba(255,255,255,0.16)' : '#CBD5E1',
                  color: isDark ? '#E2E8F0' : '#334155',
                }}
              >
                Adicionar
              </Button>
            </Stack>
          </Paper>

          {/* Card 6: Obs */}
          <Paper elevation={0} sx={cardPaperSx}>
            <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
              <FileCheck size={18} color="#EC4899" />
              <Typography variant="subtitle1" fontWeight={700} color={isDark ? '#F8FAFC' : '#101720'}>
                Obs
              </Typography>
            </Stack>

            <TextField
              fullWidth
              multiline
              minRows={2}
              value={noteData.observations}
              onChange={(e) => {
                setNoteData((prev) => ({ ...prev, observations: e.target.value }));
                setRawTextEdited(null);
              }}
            />
          </Paper>

          {/* Card 7: Parecer final */}
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 3,
              backgroundColor: isDark ? 'rgba(15, 23, 42, 0.85)' : '#F0FDFA',
              backdropFilter: isDark ? 'blur(16px)' : 'none',
              border: isDark ? '1.5px solid rgba(25, 207, 245, 0.35)' : '1.5px solid #09A8C9',
              boxShadow: isDark
                ? '0 8px 32px rgba(25, 207, 245, 0.15)'
                : '0 4px 16px rgba(9, 168, 201, 0.12)',
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: isDark
                    ? 'linear-gradient(135deg, #19CFF5 0%, #7928CA 100%)'
                    : 'linear-gradient(135deg, #09A8C9 0%, #7928CA 100%)',
                  color: '#FFFFFF',
                }}
              >
                <FileCheck size={16} />
              </Box>
              <Typography variant="subtitle1" fontWeight={700} color={isDark ? '#FFFFFF' : '#0891B2'}>
                Parecer final & Decisão
              </Typography>
            </Stack>

            {/* Seletor Rápido de Decisão no Card */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', display: 'block', mb: 0.8, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Classificação do Candidato:
              </Typography>
              <Stack direction="row" spacing={0.8} flexWrap="wrap" gap={0.8}>
                {Object.values(DECISION_STATUS_MAP).map((status) => {
                  const isSelected = noteData.decisionStatus === status.id;
                  return (
                    <Chip
                      key={status.id}
                      label={`${status.emoji} ${status.label}`}
                      clickable
                      onClick={() => handleSelectDecision(status.id)}
                      size="small"
                      sx={{
                        fontWeight: isSelected ? 800 : 500,
                        fontSize: '0.78rem',
                        py: 1.5,
                        borderRadius: 1.5,
                        backgroundColor: isSelected
                          ? (isDark ? 'rgba(255, 255, 255, 0.18)' : status.bgColor)
                          : (isDark ? 'rgba(255, 255, 255, 0.05)' : '#FFFFFF'),
                        color: isSelected ? (isDark ? '#FFFFFF' : status.color) : 'text.secondary',
                        border: isSelected
                          ? `2px solid ${status.borderColor}`
                          : (isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #CBD5E1'),
                        '&:hover': {
                          borderColor: status.borderColor,
                        },
                      }}
                    />
                  );
                })}
              </Stack>
            </Box>

            <TextField
              fullWidth
              multiline
              minRows={3}
              value={noteData.finalVerdict}
              onChange={(e) => {
                setNoteData((prev) => ({ ...prev, finalVerdict: e.target.value }));
                setRawTextEdited(null);
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  lineHeight: 1.6,
                  fontWeight: 500,
                  fontSize: '0.925rem',
                },
              }}
            />
          </Paper>
        </Stack>
      )}

      {/* Conteúdo da Aba 2: Texto Puro Formatado no Padrão */}
      {activeTab === 'raw' && (
        <Paper
          elevation={0}
          sx={{
            p: 3,
            borderRadius: 3,
            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.85)' : '#FFFFFF',
            backdropFilter: isDark ? 'blur(16px)' : 'none',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
            boxShadow: isDark ? '0 8px 32px rgba(0, 0, 0, 0.25)' : '0 4px 16px rgba(0, 0, 0, 0.04)',
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2} flexWrap="wrap" gap={1}>
            <Box>
              <Typography variant="subtitle1" fontWeight={700} color={isDark ? '#F8FAFC' : '#101720'}>
                Modelo Padronizado de Anotação
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Você pode editar o texto livremente abaixo ou clicar em "Copiar Texto Formatado"
              </Typography>
            </Box>

            <Button
              variant="outlined"
              size="small"
              onClick={handleCopy}
              startIcon={copied ? <Check size={16} /> : <Copy size={16} />}
              sx={{
                textTransform: 'none',
                borderColor: isDark ? '#19CFF5' : '#09A8C9',
                color: isDark ? '#19CFF5' : '#09A8C9',
                '&:hover': {
                  backgroundColor: isDark ? 'rgba(25, 207, 245, 0.1)' : 'rgba(9, 168, 201, 0.08)',
                },
              }}
            >
              {copied ? 'Copiado!' : 'Copiar Texto'}
            </Button>
          </Stack>

          <TextField
            fullWidth
            multiline
            minRows={18}
            value={currentFormattedText}
            onChange={(e) => setRawTextEdited(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                fontFamily: 'monospace',
                fontSize: '0.875rem',
                lineHeight: 1.6,
                backgroundColor: isDark ? 'rgba(10, 15, 29, 0.75)' : '#F8FAFC',
                color: isDark ? '#F8FAFC' : '#0F172A',
              },
            }}
          />
        </Paper>
      )}

      {/* Conteúdo da Aba 3: Pré-visualização do Parecer Executivo */}
      {activeTab === 'executive' && (
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: 3,
            backgroundColor: isDark ? '#131D31' : '#FFFFFF',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
            boxShadow: isDark ? '0 8px 32px rgba(0, 0, 0, 0.25)' : '0 4px 16px rgba(0, 0, 0, 0.04)',
          }}
        >
          <PrintableInterviewReport noteData={noteData} roleHint={roleHint} />
        </Paper>
      )}
      </Box>

      {/* Barra de Exportação fixa no rodapé: age sobre o parecer inteiro, independente da aba */}
      <Paper
        elevation={0}
        className="no-print"
        sx={{
          position: 'sticky',
          bottom: 12,
          zIndex: 10,
          p: 1.5,
          borderRadius: 3,
          backgroundColor: isDark ? 'rgba(15, 23, 42, 0.92)' : 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(16px)',
          border: isDark ? '1px solid rgba(25, 207, 245, 0.25)' : '1px solid #CBD5E1',
          boxShadow: isDark ? '0 -4px 24px rgba(0, 0, 0, 0.4)' : '0 -4px 16px rgba(0, 0, 0, 0.08)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
        }}
      >
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
          Exportar parecer completo
        </Typography>
        <Stack direction="row" spacing={1.2} alignItems="center" flexWrap="wrap" useFlexGap>
          <Button
            variant="outlined"
            size="small"
            onClick={() => handleDownloadFile('txt')}
            startIcon={<Download size={16} />}
            sx={actionButtonSx}
          >
            Baixar TXT
          </Button>

          <Button
            variant="outlined"
            size="small"
            onClick={(e) => setCopyMenuAnchor(e.currentTarget)}
            startIcon={copied || copiedTeams ? <Check size={16} /> : <Copy size={16} />}
            endIcon={<ChevronDown size={14} />}
            sx={{
              ...actionButtonSx,
              ...(copied || copiedTeams
                ? { borderColor: '#10B981', color: '#10B981', backgroundColor: 'rgba(16, 185, 129, 0.1)' }
                : {}),
            }}
          >
            {copied || copiedTeams ? 'Copiado!' : 'Copiar texto'}
          </Button>
          <Menu
            anchorEl={copyMenuAnchor}
            open={Boolean(copyMenuAnchor)}
            onClose={() => setCopyMenuAnchor(null)}
          >
            <MenuItem
              onClick={() => {
                setCopyMenuAnchor(null);
                handleCopy();
              }}
            >
              <ListItemIcon><Copy size={16} /></ListItemIcon>
              <ListItemText primary="Parecer completo" />
            </MenuItem>
            <MenuItem
              onClick={() => {
                setCopyMenuAnchor(null);
                handleCopyTeams();
              }}
            >
              <ListItemIcon><Send size={16} /></ListItemIcon>
              <ListItemText primary="Resumo para Teams / WhatsApp" />
            </MenuItem>
          </Menu>

          {folderSupported && (
            <>
              <Tooltip title={folderName ? `Pasta atual: ${folderName}` : 'Escolha a pasta (ex.: dentro do OneDrive)'}>
                <span>
                  <Button
                    variant="outlined"
                    size="small"
                    disabled={savingPdf}
                    onClick={() => savePdfToConfiguredFolder(true)}
                    startIcon={<FolderOpen size={16} />}
                    sx={actionButtonSx}
                  >
                    {savingPdf ? 'Salvando...' : 'Salvar na pasta'}
                  </Button>
                </span>
              </Tooltip>
              <Button size="small" onClick={handleChangeFolder} sx={{ textTransform: 'none', fontSize: '0.75rem' }}>
                {folderName ? 'Trocar pasta' : 'Definir pasta'}
              </Button>
            </>
          )}

          <Button
            variant="contained"
            size="small"
            onClick={handlePrint}
            startIcon={<Printer size={16} />}
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.825rem',
              px: 1.8,
              py: 0.8,
              borderRadius: 2,
              backgroundColor: '#19CFF5',
              color: '#0A0F1D',
              '&:hover': { backgroundColor: '#20D9FF' },
            }}
          >
            Baixar PDF
          </Button>
        </Stack>
      </Paper>

      {/* Documento Oficial para Impressão / Exportação PDF (Sempre ativo no print) */}
      <Box className="printable-report" sx={{ display: { xs: 'none', print: 'block' } }}>
        <PrintableInterviewReport noteData={noteData} roleHint={roleHint} />
      </Box>

      {/* Feedback Toast */}
      <Snackbar
        open={toastOpen}
        autoHideDuration={3000}
        onClose={() => setToastOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setToastOpen(false)}
          sx={{ borderRadius: 2, fontWeight: 600 }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};
