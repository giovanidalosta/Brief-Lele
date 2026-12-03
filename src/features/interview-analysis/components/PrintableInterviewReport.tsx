import React from 'react';
import { Box } from '@mui/material';
import type { InterviewNoteData } from '@/types/interviewNote';
import { CULTURAL_FIT_LABELS, TECHNICAL_FIT_LABELS } from '@/types/interviewNote';
import {
  DECISION_OPTIONS,
  REPORT_COLORS as C,
  REPORT_HINTS as H,
  REPORT_TITLE,
  linkedinHref,
  reportPlaceAndDate,
  starsText,
} from './reportModel';

/**
 * Parecer impresso via window.print(), no modelo de parecer (tabelas com
 * rótulo + dica, filete ciano, fonte Exo). Espelhado em PdfInterviewReport: ao mudar um, mude o outro.
 */

interface PrintableInterviewReportProps {
  noteData: InterviewNoteData;
  roleHint?: string;
}

const Label: React.FC<{ label: string; hint?: string; colSpan?: number }> = ({ label, hint, colSpan }) => (
  <th className="pr-label" colSpan={colSpan} scope="row">
    {label}
    {hint && <span className="pr-hint">{hint}</span>}
  </th>
);

const Section: React.FC<{ n: number; title: string; splittable?: boolean; children: React.ReactNode }> = ({
  n,
  title,
  splittable,
  children,
}) => (
  <section className={`pr-section${splittable ? '' : ' print-page-break-avoid'}`}>
    <div className="pr-section-title">
      {n}. {title}
    </div>
    <table className="pr-table">{children}</table>
  </section>
);

const TextRow: React.FC<{ label: string; hint?: string; children: React.ReactNode }> = ({ label, hint, children }) => (
  <tr>
    <Label label={label} hint={hint} />
    <td className="pr-text">{children}</td>
  </tr>
);

const TwoColumns: React.FC = () => (
  <colgroup>
    <col style={{ width: '28%' }} />
    <col />
  </colgroup>
);

export const PrintableInterviewReport: React.FC<PrintableInterviewReportProps> = ({ noteData, roleHint }) => {
  const p = noteData.personalData;
  const fit = noteData.fitEvaluation;
  const hasFit = !!fit && (fit.culturalFit > 0 || fit.technicalFit > 0);
  const linkedin = linkedinHref(p.linkedin);
  let n = 0;

  const fitRow = (label: string, hint: string, score: number, labels: Record<number, string>, notes?: string) => (
    <tr>
      <Label label={label} hint={hint} />
      <td className="pr-center">
        {score > 0 ? (
          <>
            <span className="pr-stars">{starsText(score)}</span>
            <span className="pr-score">{score}/5</span>
          </>
        ) : (
          '–'
        )}
      </td>
      <td>
        <strong>{score > 0 ? labels[score] || 'Avaliado pelo entrevistador' : 'Não avaliado'}</strong>
        {notes && <span className="pr-note">{notes}</span>}
      </td>
    </tr>
  );

  return (
    <Box
      className="printable-report"
      sx={{
        backgroundColor: '#FFFFFF',
        color: C.ink,
        p: { xs: 2.5, sm: 4, print: 0 },
        fontFamily: '"Exo", "Inter", "Segoe UI", sans-serif',
        fontSize: '10pt',
        lineHeight: 1.45,
        '& .pr-header': { mb: '14pt' },
        '& .pr-title': {
          textAlign: 'center',
          fontWeight: 700,
          fontSize: '14pt',
          mt: '8pt',
          pb: '6pt',
          borderBottom: `2px solid ${C.cyan}`,
        },
        '& .pr-section': {
          border: `1px solid ${C.border}`,
          mb: '9pt',
          backgroundColor: '#FFFFFF',
        },
        '& .pr-section-title': {
          fontWeight: 700,
          fontSize: '10.5pt',
          px: '8pt',
          py: '6pt',
          borderBottom: `2px solid ${C.cyan}`,
          breakAfter: 'avoid',
        },
        '& .pr-table': {
          width: '100%',
          borderCollapse: 'collapse',
          tableLayout: 'fixed',
        },
        '& .pr-table th, & .pr-table td': {
          borderTop: `1px solid ${C.border}`,
          borderLeft: `1px solid ${C.border}`,
          px: '8pt',
          py: '6pt',
          verticalAlign: 'top',
          textAlign: 'left',
          overflowWrap: 'anywhere',
        },
        '& .pr-table tr:first-of-type > *': { borderTop: 'none' },
        '& .pr-table tr > *:first-of-type': { borderLeft: 'none' },
        '& .pr-table tr': { breakInside: 'avoid' },
        '& .pr-label': { backgroundColor: C.labelBg, fontWeight: 700 },
        '& .pr-hint, & .pr-note': { display: 'block', fontWeight: 400, fontStyle: 'italic' },
        '& .pr-hint': { fontSize: '7.5pt', color: C.hint, mt: '1pt', lineHeight: 1.3 },
        '& .pr-note': { fontSize: '9pt', color: '#334155', mt: '3pt' },
        '& .pr-colhead th': {
          fontSize: '8pt',
          fontWeight: 700,
          textAlign: 'center',
          backgroundColor: '#FFFFFF',
          py: '4pt',
        },
        '& .pr-colhead th:first-of-type': { textAlign: 'left', color: C.hint },
        '& .pr-center': { textAlign: 'center !important' },
        '& .pr-stars': { color: C.cyan, letterSpacing: '1pt', fontSize: '11pt', display: 'block', lineHeight: 1.2 },
        '& .pr-score': { fontWeight: 700, fontSize: '9pt' },
        '& .pr-text': { whiteSpace: 'pre-wrap' },
        '& .pr-list': { m: 0, pl: '12pt' },
        '& .pr-list li + li': { mt: '3pt' },
        '& .pr-options': { display: 'flex', flexWrap: 'wrap', columnGap: '18pt', rowGap: '4pt' },
        '& .pr-options .is-selected': { fontWeight: 700 },
        '& .pr-link': { color: C.ink, textDecoration: 'none' },
        '& .pr-signature': { mt: '34pt', breakInside: 'avoid' },
        '& .pr-signature-name': {
          width: '50%',
          minHeight: '14pt',
          borderBottom: `1px solid ${C.ink}`,
          pb: '2pt',
          pl: '4pt',
        },
        '& .pr-signature-role': { fontWeight: 700, mt: '4pt', pl: '4pt' },
        '& .pr-signature-date': { mt: '10pt', pl: '4pt' },
      }}
    >
      {/* div, não <header>: o CSS de impressão esconde todo <header> da página */}
      <div className="pr-header">
        <div className="pr-title">{REPORT_TITLE}</div>
      </div>

      <Section n={++n} title="Identificação do candidato">
        <colgroup>
          <col style={{ width: '17%' }} />
          <col style={{ width: '33%' }} />
          <col style={{ width: '19%' }} />
          <col style={{ width: '31%' }} />
        </colgroup>
        <tbody>
          <tr>
            <Label label="Candidato" />
            <td>{p.name || 'Não identificado'}</td>
            <Label label="Vaga" />
            <td>{roleHint?.trim() || 'Não especificada'}</td>
          </tr>
          <tr>
            <Label label="Idade" />
            <td>{p.age || 'Não informada'}</td>
            <Label label="Salário atual" />
            <td>{noteData.currentSalary || 'Não informado'}</td>
          </tr>
          <tr>
            <Label label="Formação" />
            <td colSpan={3}>{p.education || 'Não informada'}</td>
          </tr>
          <tr>
            <Label label="Contexto familiar" />
            <td colSpan={3}>{p.familyContext || 'Não mencionado'}</td>
          </tr>
          {linkedin && (
            <tr>
              <Label label="LinkedIn" />
              <td colSpan={3}>
                <a className="pr-link" href={linkedin} target="_blank" rel="noopener noreferrer">
                  {p.linkedin}
                </a>
              </td>
            </tr>
          )}
        </tbody>
      </Section>

      {hasFit && fit && (
        <Section n={++n} title="Avaliação de fit do recrutador">
          <colgroup>
            <col style={{ width: '28%' }} />
            <col style={{ width: '18%' }} />
            <col />
          </colgroup>
          <tbody>
            <tr className="pr-colhead">
              <th>Critério</th>
              <th>Nota</th>
              <th>Classificação e observações</th>
            </tr>
            {fitRow('Fit cultural', H.culturalFit, fit.culturalFit, CULTURAL_FIT_LABELS, fit.culturalNotes)}
            {fitRow('Fit técnico', H.technicalFit, fit.technicalFit, TECHNICAL_FIT_LABELS, fit.technicalNotes)}
          </tbody>
        </Section>
      )}

      <Section n={++n} title="Trajetória profissional" splittable>
        <TwoColumns />
        <tbody>
          <TextRow label="Experiências" hint={H.experience}>
            {noteData.professionalExperience || 'Nenhuma experiência detalhada na transcrição.'}
          </TextRow>
        </tbody>
      </Section>

      <Section n={++n} title="Competências">
        <TwoColumns />
        <tbody>
          <TextRow label="Comunicação" hint={H.communication}>
            {noteData.skills.communication || 'Não informada na entrevista.'}
          </TextRow>
          <TextRow label="Soft skills" hint={H.softSkills}>
            {noteData.skills.softSkills.join(' · ') || 'Nenhuma registrada.'}
          </TextRow>
          <TextRow label="Hard skills" hint={H.hardSkills}>
            {noteData.skills.hardSkills.join(' · ') || 'Nenhuma registrada.'}
          </TextRow>
        </tbody>
      </Section>

      <Section n={++n} title="Próxima etapa">
        <TwoColumns />
        <tbody>
          <tr>
            <Label label="Pontos a investigar" hint={H.nextSteps} />
            <td>
              {noteData.nextStepsSuggestions.length > 0 ? (
                <ul className="pr-list">
                  {noteData.nextStepsSuggestions.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ul>
              ) : (
                'Nenhum ponto adicional registrado.'
              )}
            </td>
          </tr>
        </tbody>
      </Section>

      {noteData.observations && (
        <Section n={++n} title="Observações gerais">
          <TwoColumns />
          <tbody>
            <TextRow label="Logística e disponibilidade" hint={H.observations}>
              {noteData.observations}
            </TextRow>
          </tbody>
        </Section>
      )}

      <Section n={++n} title="Conclusão">
        <TwoColumns />
        <tbody>
          <tr>
            <Label label="Encaminhamento" hint={H.decision} />
            <td>
              <div className="pr-options">
                {DECISION_OPTIONS.map((opt) => {
                  const selected = noteData.decisionStatus === opt.id;
                  return (
                    <span key={opt.id} className={selected ? 'is-selected' : undefined}>
                      ( {selected ? 'X' : '  '} ) {opt.label}
                    </span>
                  );
                })}
              </div>
            </td>
          </tr>
          <TextRow label="Parecer final" hint={H.finalVerdict}>
            {noteData.finalVerdict || 'Parecer final não preenchido.'}
          </TextRow>
        </tbody>
      </Section>

      <div className="pr-signature">
        <div className="pr-signature-name">{noteData.interviewer || ' '}</div>
        <div className="pr-signature-role">Entrevistador(a) responsável</div>
        <div className="pr-signature-date">{reportPlaceAndDate()}</div>
      </div>
    </Box>
  );
};

export default PrintableInterviewReport;
