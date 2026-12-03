export type CriterionType = 'mandatory' | 'differential' | 'behavioral';
export type MatchStatus = 'full' | 'partial' | 'gap' | 'unaddressed';
export type VerdictType = 'recommended' | 'qualified' | 'standby' | 'not_fit';

export type WorkModel = 'remoto' | 'presencial';

export interface SalaryConfig {
  isRange: boolean;
  fixedValue: string;
  rangeMin: string;
  rangeMax: string;
}

export interface JobConfig {
  workModel: WorkModel;
  acceptsClt: boolean;
  acceptsPj: boolean;
  cltSalary: SalaryConfig;
  pjSalary: SalaryConfig;
}

export function formatSalaryConfig(salary?: SalaryConfig): string {
  if (!salary) return '';
  if (salary.isRange) {
    if (salary.rangeMin && salary.rangeMax) return `R$ ${salary.rangeMin} a R$ ${salary.rangeMax}`;
    if (salary.rangeMin) return `A partir de R$ ${salary.rangeMin}`;
    if (salary.rangeMax) return `Até R$ ${salary.rangeMax}`;
    return '';
  }
  return salary.fixedValue ? `R$ ${salary.fixedValue}` : '';
}

export interface CandidateMeta {
  candidateName: string;
  roleApplied: string;
  interviewDate: string;
  interviewerName: string;
  seniority: string;
}

export interface TranscriptTurn {
  speaker: 'interviewer' | 'candidate';
  speakerName?: string;
  text: string;
  timestamp?: string;
}

export interface CompetencyEvaluation {
  id: string;
  criterion: string;
  type: CriterionType;
  status: MatchStatus;
  score: number; // 1 to 5
  candidateEvidence: string; // Direct quote from transcript
  analysis: string;
}

export interface SoftSkillSTAR {
  id: string;
  skill: string;
  situation: string;
  action: string;
  result: string;
  quote: string;
  score: number; // 1 to 5
}

export interface ManagerQuestion {
  id: string;
  question: string;
  focusArea: string;
  rationale: string;
  priority: 'high' | 'medium';
}

export interface ParecerResult {
  candidate: CandidateMeta;
  matchScore: number; // 0 to 100
  verdict: VerdictType;
  verdictLabel: string;
  verdictDescription: string;
  executiveSummary: string;
  hardSkills: CompetencyEvaluation[];
  softSkills: SoftSkillSTAR[];
  strengths: string[];
  redFlags: string[];
  managerQuestions: ManagerQuestion[];
  workModelAlignment: {
    preferred: string;
    jobRequirement: string;
    isAligned: boolean;
  };
  salaryAlignment?: {
    candidateExpectation: string;
    budgetRange: string;
    isAligned: boolean;
  };
}

export interface PreloadedScenario {
  id: string;
  title: string;
  roleName: string;
  candidateName: string;
  jobDescription: string;
  transcriptRaw: string;
  jobConfig?: JobConfig;
  expectedResult: ParecerResult;
}
