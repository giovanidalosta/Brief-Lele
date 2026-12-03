import type { InterviewNoteData, CandidateDecisionStatus } from '@/types/interviewNote';

export interface InterviewHistoryItem {
  id: string;
  createdAt: string;
  timestamp: number;
  candidateName: string;
  roleHint?: string;
  decisionStatus?: CandidateDecisionStatus;
  summarySnippet: string;
  noteData: InterviewNoteData;
}
