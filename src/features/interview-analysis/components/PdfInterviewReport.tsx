import React from 'react';
import { Document, Page, View, Text, Link, Svg, Polygon, Font, StyleSheet } from '@react-pdf/renderer';
import type { InterviewNoteData } from '@/types/interviewNote';
import { CULTURAL_FIT_LABELS, TECHNICAL_FIT_LABELS } from '@/types/interviewNote';
import {
  DECISION_OPTIONS,
  REPORT_COLORS as C,
  REPORT_HINTS as H,
  REPORT_TITLE,
  linkedinHref,
  reportPlaceAndDate,
} from './reportModel';
import { assuntoMetricas } from '../helpers/metricasPdf';

/**
 * Versão do parecer escrita direto em PDF (texto real, selecionável), usada para
 * salvar na pasta. Espelha o layout de PrintableInterviewReport: ao mudar um, mude o outro.
 * Fonte Exo (public/fonts/exo).
 */

const fontUrl = (file: string) => new URL(`${import.meta.env.BASE_URL}fonts/exo/${file}`, window.location.origin).href;

Font.register({
  family: 'Exo',
  fonts: [
    { src: fontUrl('Exo-Regular.ttf'), fontWeight: 400 },
    { src: fontUrl('Exo-Italic.ttf'), fontWeight: 400, fontStyle: 'italic' },
    { src: fontUrl('Exo-SemiBold.ttf'), fontWeight: 600 },
    { src: fontUrl('Exo-Bold.ttf'), fontWeight: 700 },
  ],
});
Font.registerHyphenationCallback((word) => [word]);

const s = StyleSheet.create({
  page: { paddingTop: 34, paddingBottom: 46, paddingHorizontal: 42, fontFamily: 'Exo', fontSize: 9.5, color: C.ink, lineHeight: 1.4 },
  title: { textAlign: 'center', fontWeight: 700, fontSize: 13, marginTop: 6, paddingBottom: 5, borderBottomWidth: 1.5, borderBottomColor: C.cyan, marginBottom: 12 },
  section: { borderWidth: 0.75, borderColor: C.border, marginBottom: 8 },
  sectionTitle: { fontWeight: 700, fontSize: 10, paddingHorizontal: 7, paddingVertical: 5, borderBottomWidth: 1.5, borderBottomColor: C.cyan },
  row: { flexDirection: 'row', borderTopWidth: 0.75, borderTopColor: C.border },
  firstRow: { borderTopWidth: 0 },
  cell: { paddingHorizontal: 7, paddingVertical: 5, borderLeftWidth: 0.75, borderLeftColor: C.border },
  firstCell: { borderLeftWidth: 0 },
  label: { backgroundColor: C.labelBg },
  labelText: { fontWeight: 700 },
  hint: { fontStyle: 'italic', fontSize: 7, color: C.hint, marginTop: 1, lineHeight: 1.3 },
  colHead: { fontWeight: 700, fontSize: 7.5, textAlign: 'center' },
  note: { fontStyle: 'italic', fontSize: 8.5, color: '#334155', marginTop: 2 },
  bullet: { flexDirection: 'row', marginBottom: 2 },
  bulletDot: { width: 9 },
  options: { flexDirection: 'row', flexWrap: 'wrap' },
  option: { marginRight: 16, marginBottom: 2 },
  signature: { marginTop: 32 },
  signatureName: { width: '50%', borderBottomWidth: 0.75, borderBottomColor: C.ink, paddingBottom: 2, paddingLeft: 3, minHeight: 14 },
  signatureRole: { fontWeight: 700, marginTop: 4, paddingLeft: 3 },
  signatureDate: { marginTop: 9, paddingLeft: 3 },
  pageNumber: { position: 'absolute', right: 42, bottom: 20, fontSize: 7, color: '#94A3B8' },
});

/** Remove emojis e símbolos fora do Latin-1 que a fonte não desenha. */
const clean = (v?: string): string =>
  (v ?? '')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\n -~ -ÿ–—•…€]/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();

const STAR = '8,1 10.2,5.6 15.2,6.3 11.6,9.8 12.5,14.8 8,12.4 3.5,14.8 4.4,9.8 0.8,6.3 5.8,5.6';

const Stars: React.FC<{ score: number }> = ({ score }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
    {[1, 2, 3, 4, 5].map((i) => (
      <Svg key={i} width={10} height={10} viewBox="0 0 16 16" style={{ marginHorizontal: 0.75 }}>
        <Polygon points={STAR} fill={i <= score ? C.cyan : 'none'} stroke={i <= score ? C.cyan : '#B8C6D6'} strokeWidth={1.2} />
      </Svg>
    ))}
  </View>
);

type Col = { width?: string; flex?: number };

/** Célula de tabela: `first` tira a borda esquerda; `label` aplica o fundo e o negrito do rótulo. */
const Cell: React.FC<{ col: Col; first?: boolean; label?: boolean; children: React.ReactNode }> = ({ col, first, label, children }) => (
  <View style={[s.cell, col, first ? s.firstCell : {}, label ? s.label : {}]}>{children}</View>
);

const LabelCell: React.FC<{ col: Col; first?: boolean; text: string; hint?: string }> = ({ col, first, text, hint }) => (
  <Cell col={col} first={first} label>
    <Text style={s.labelText}>{text}</Text>
    {hint ? <Text style={s.hint}>{hint}</Text> : null}
  </Cell>
);

const Row: React.FC<{ first?: boolean; children: React.ReactNode }> = ({ first, children }) => (
  <View style={[s.row, first ? s.firstRow : {}]} wrap={false}>
    {children}
  </View>
);

const Section: React.FC<{ n: number; title: string; splittable?: boolean; children: React.ReactNode }> = ({ n, title, splittable, children }) => (
  <View style={s.section} wrap={splittable ? true : false}>
    <Text style={s.sectionTitle} minPresenceAhead={40}>
      {n}. {title}
    </Text>
    {children}
  </View>
);

const LBL: Col = { width: '28%' };
const VAL: Col = { flex: 1 };

const TextRow: React.FC<{ first?: boolean; label: string; hint?: string; children: React.ReactNode }> = ({ first, label, hint, children }) => (
  <Row first={first}>
    <LabelCell col={LBL} first text={label} hint={hint} />
    <Cell col={VAL}>{typeof children === 'string' ? <Text>{children}</Text> : children}</Cell>
  </Row>
);

interface Props {
  noteData: InterviewNoteData;
  roleHint?: string;
}

export const PdfInterviewReport: React.FC<Props> = ({ noteData, roleHint }) => {
  const p = noteData.personalData;
  const fit = noteData.fitEvaluation;
  const hasFit = !!fit && (fit.culturalFit > 0 || fit.technicalFit > 0);
  const linkedin = linkedinHref(p.linkedin);
  const name = clean(p.name) || 'Não identificado';
  let n = 0;

  const ID_L: Col = { width: '17%' };
  const ID_V1: Col = { width: '33%' };
  const ID_L2: Col = { width: '19%' };
  const ID_V2: Col = { flex: 1 };

  const FIT_N: Col = { width: '18%' };

  const fitRow = (label: string, hint: string, score: number, labels: Record<number, string>, notes?: string) => (
    <Row>
      <LabelCell col={LBL} first text={label} hint={hint} />
      <Cell col={FIT_N}>
        {score > 0 ? (
          <>
            <Stars score={score} />
            <Text style={{ textAlign: 'center', fontWeight: 700, fontSize: 8.5, marginTop: 2 }}>{score}/5</Text>
          </>
        ) : (
          <Text style={{ textAlign: 'center' }}>–</Text>
        )}
      </Cell>
      <Cell col={VAL}>
        <Text style={{ fontWeight: 700 }}>{score > 0 ? labels[score] || 'Avaliado pelo entrevistador' : 'Não avaliado'}</Text>
        {notes ? <Text style={s.note}>{clean(notes)}</Text> : null}
      </Cell>
    </Row>
  );

  return (
    <Document title={`Parecer - ${name}`} creator="Briefly Lele" subject={assuntoMetricas(noteData, roleHint)}>
      <Page size="A4" style={s.page}>
        <Text style={s.title}>{REPORT_TITLE}</Text>

        <Section n={++n} title="Identificação do candidato">
          <Row first>
            <LabelCell col={ID_L} first text="Candidato" />
            <Cell col={ID_V1}><Text>{name}</Text></Cell>
            <LabelCell col={ID_L2} text="Vaga" />
            <Cell col={ID_V2}><Text>{clean(roleHint) || 'Não especificada'}</Text></Cell>
          </Row>
          <Row>
            <LabelCell col={ID_L} first text="Idade" />
            <Cell col={ID_V1}><Text>{clean(p.age) || 'Não informada'}</Text></Cell>
            <LabelCell col={ID_L2} text="Salário atual" />
            <Cell col={ID_V2}><Text>{clean(noteData.currentSalary) || 'Não informado'}</Text></Cell>
          </Row>
          <Row>
            <LabelCell col={ID_L} first text="Formação" />
            <Cell col={VAL}><Text>{clean(p.education) || 'Não informada'}</Text></Cell>
          </Row>
          <Row>
            <LabelCell col={ID_L} first text="Contexto familiar" />
            <Cell col={VAL}><Text>{clean(p.familyContext) || 'Não mencionado'}</Text></Cell>
          </Row>
          {linkedin ? (
            <Row>
              <LabelCell col={ID_L} first text="LinkedIn" />
              <Cell col={VAL}>
                <Link src={linkedin} style={{ color: C.ink, textDecoration: 'none' }}>
                  {clean(p.linkedin)}
                </Link>
              </Cell>
            </Row>
          ) : null}
        </Section>

        {hasFit && fit ? (
          <Section n={++n} title="Avaliação de fit do recrutador">
            <Row first>
              <Cell col={LBL} first><Text style={[s.colHead, { textAlign: 'left', color: C.hint }]}>Critério</Text></Cell>
              <Cell col={FIT_N}><Text style={s.colHead}>Nota</Text></Cell>
              <Cell col={VAL}><Text style={s.colHead}>Classificação e observações</Text></Cell>
            </Row>
            {fitRow('Fit cultural', H.culturalFit, fit.culturalFit, CULTURAL_FIT_LABELS, fit.culturalNotes)}
            {fitRow('Fit técnico', H.technicalFit, fit.technicalFit, TECHNICAL_FIT_LABELS, fit.technicalNotes)}
          </Section>
        ) : null}

        <Section n={++n} title="Trajetória profissional" splittable>
          {/* Texto longo: a linha pode quebrar entre páginas */}
          <View style={[s.row, s.firstRow]}>
            <LabelCell col={LBL} first text="Experiências" hint={H.experience} />
            <Cell col={VAL}>
              <Text>{clean(noteData.professionalExperience) || 'Nenhuma experiência detalhada na transcrição.'}</Text>
            </Cell>
          </View>
        </Section>

        <Section n={++n} title="Competências">
          <TextRow first label="Comunicação" hint={H.communication}>
            {clean(noteData.skills.communication) || 'Não informada na entrevista.'}
          </TextRow>
          <TextRow label="Soft skills" hint={H.softSkills}>
            {noteData.skills.softSkills.map(clean).filter(Boolean).join(' · ') || 'Nenhuma registrada.'}
          </TextRow>
          <TextRow label="Hard skills" hint={H.hardSkills}>
            {noteData.skills.hardSkills.map(clean).filter(Boolean).join(' · ') || 'Nenhuma registrada.'}
          </TextRow>
        </Section>

        <Section n={++n} title="Próxima etapa">
          <TextRow first label="Pontos a investigar" hint={H.nextSteps}>
            {noteData.nextStepsSuggestions.length > 0 ? (
              <View>
                {noteData.nextStepsSuggestions.map((step, i) => (
                  <View key={i} style={s.bullet}>
                    <Text style={s.bulletDot}>•</Text>
                    <Text style={{ flex: 1 }}>{clean(step)}</Text>
                  </View>
                ))}
              </View>
            ) : (
              'Nenhum ponto adicional registrado.'
            )}
          </TextRow>
        </Section>

        {noteData.observations ? (
          <Section n={++n} title="Observações gerais">
            <TextRow first label="Logística e disponibilidade" hint={H.observations}>
              {clean(noteData.observations)}
            </TextRow>
          </Section>
        ) : null}

        <Section n={++n} title="Conclusão">
          <TextRow first label="Encaminhamento" hint={H.decision}>
            <View style={s.options}>
              {DECISION_OPTIONS.map((opt) => {
                const selected = noteData.decisionStatus === opt.id;
                return (
                  <Text key={opt.id} style={[s.option, selected ? { fontWeight: 700 } : {}]}>
                    ( {selected ? 'X' : '   '} ) {opt.label}
                  </Text>
                );
              })}
            </View>
          </TextRow>
          <TextRow label="Parecer final" hint={H.finalVerdict}>
            {clean(noteData.finalVerdict) || 'Parecer final não preenchido.'}
          </TextRow>
        </Section>

        <View style={s.signature} wrap={false}>
          <Text style={s.signatureName}>{clean(noteData.interviewer) || ' '}</Text>
          <Text style={s.signatureRole}>Entrevistador(a) responsável</Text>
          <Text style={s.signatureDate}>{reportPlaceAndDate()}</Text>
        </View>

        <Text
          style={s.pageNumber}
          fixed
          render={({ pageNumber, totalPages }) => (totalPages > 1 ? `Página ${pageNumber} de ${totalPages}` : '')}
        />
      </Page>
    </Document>
  );
};

export default PdfInterviewReport;
