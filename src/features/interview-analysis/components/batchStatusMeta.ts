import type React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import type { BatchCandidate } from '../types/batch';
import { isCandidateComplete } from '../types/batch';

/** Estado visual de um cartão: o status de geração, com "incompleto" para pendentes sem todos os dados. */
export type BatchVisualStatus = 'pendente' | 'incompleto' | 'gerando' | 'pronto' | 'erro';

export interface BatchStatusMeta {
  label: string;
  color: string;
  Icon: React.ElementType;
}

export const BATCH_STATUS_META: Record<BatchVisualStatus, BatchStatusMeta> = {
  pendente: { label: 'Pendente', color: '#94A3B8', Icon: Clock },
  incompleto: { label: 'Incompleto', color: '#F59E0B', Icon: AlertTriangle },
  gerando: { label: 'Gerando', color: '#19CFF5', Icon: Loader2 },
  pronto: { label: 'Pronto', color: '#10B981', Icon: CheckCircle2 },
  erro: { label: 'Erro', color: '#EF4444', Icon: AlertCircle },
};

export function getVisualStatus(c: BatchCandidate): BatchVisualStatus {
  if (c.status === 'pendente' && !isCandidateComplete(c)) return 'incompleto';
  return c.status;
}
