import type { InterviewNoteData, LLMConfig, FitEvaluation } from '@/types/interviewNote';
import { CULTURAL_FIT_LABELS, TECHNICAL_FIT_LABELS } from '@/types/interviewNote';
import { detectTeamsFormat, parseTeamsTranscript } from '../helpers/teamsParser';

interface GenerateNoteParams {
  rawTranscript: string;
  candidateName?: string;
  candidateLinkedin?: string;
  interviewer?: string;
  roleHint?: string;
  fitEvaluation?: FitEvaluation;
  config: LLMConfig;
  /** Lista de modelos já resolvida (usada pelo lote para não listar os modelos a cada chamada). */
  models?: string[];
}

const SYSTEM_PROMPT = `Você é um Recrutador Sênior e Especialista em Talent Acquisition.
Sua missão é ler e analisar detalhadamente a transcrição de uma entrevista de emprego e gerar uma anotação de entrevista rigorosamente estruturada, objetiva, profissional e completa.

O modelo padronizado que você deve preencher contém as seguintes seções:
1. Dados Pessoais:
   - Nome do candidato
   - Formação (graduações, cursos, especializações, certificações)
   - Idade (se mencionada na conversa; caso contrário "Não informada")
   - Contexto familiar (composição familiar, filhos, estado civil ou rotina pessoal se tiver sido compartilhado de forma espontânea; caso contrário "Não mencionado")
2. Experiências Profissionais:
   - Histórico das empresas, cargos, responsabilidades, tecnologias utilizadas e principais realizações mencionadas.
3. Salário Atual:
   - Salário atual, histórico salarial e/ou pretensão salarial mencionada na entrevista.
4. Skills:
   - Comunicação: avaliação qualitativa da articulação, clareza, fluência verbal e capacidade de síntese do candidato.
   - Soft: lista de competências comportamentais demonstradas com base nas falas (ex: liderança, proatividade, inteligência emocional, trabalho em equipe, adaptabilidade).
   - Hard: lista de competências técnicas, frameworks, linguagens, ferramentas ou metodologias dominadas.
5. Sugestões do que investigar na próxima etapa:
   - Lista de perguntas cirúrgicas e tópicos específicos (técnicos ou culturais) para o Gestor aprofundar na próxima fase.
6. Obs:
   - Observações gerais relevantes, disponibilidade de início, modelo de trabalho (remoto/híbrido/presencial) desejado, restrições ou pontos de atenção.
7. Parecer final:
   - Conclusão geral e sintética do recrutador sobre o perfil do candidato e recomendação para o processo.

REGRAS OBRIGATÓRIAS:
- Extraia apenas fatos verídicos presentes na transcrição.
- NUNCA invente informações. Se um campo não foi abordado na transcrição, marque com transparência como "Não abordado na entrevista".
- Responda EXCLUSIVAMENTE em formato JSON com a seguinte estrutura válida:
{
  "personalData": {
    "name": "string",
    "education": "string",
    "age": "string",
    "familyContext": "string"
  },
  "professionalExperience": "string",
  "currentSalary": "string",
  "skills": {
    "communication": "string",
    "softSkills": ["string"],
    "hardSkills": ["string"]
  },
  "nextStepsSuggestions": ["string"],
  "observations": "string",
  "finalVerdict": "string"
}`;

/**
 * Função principal para gerar anotação de entrevista com o provedor de LLM configurado
 */
export async function generateInterviewNote({
  rawTranscript,
  candidateName,
  candidateLinkedin,
  interviewer,
  roleHint,
  fitEvaluation,
  config,
  models,
}: GenerateNoteParams): Promise<InterviewNoteData> {
  const { provider, apiKey, model } = config;

  if (!apiKey || apiKey.trim().length === 0) {
    throw new Error('Chave de API não informada. Por favor, insira uma chave de API válida para o provedor selecionado.');
  }

  // Se for transcrição bruta do Teams (com UUIDs, timestamps, tags <v>), higieniza para economizar tokens e aumentar a precisão da IA
  let processedTranscript = rawTranscript.trim();
  if (detectTeamsFormat(processedTranscript)) {
    const { cleanedText } = parseTeamsTranscript(processedTranscript);
    if (cleanedText && cleanedText.length > 50) {
      processedTranscript = cleanedText;
    }
  }

  let fitContext = '';
  if (fitEvaluation && (fitEvaluation.culturalFit > 0 || fitEvaluation.technicalFit > 0)) {
    const cultDesc = CULTURAL_FIT_LABELS[fitEvaluation.culturalFit] || '';
    const techDesc = TECHNICAL_FIT_LABELS[fitEvaluation.technicalFit] || '';
    fitContext = `
AVALIAÇÃO PRÉVIA DO RECRUTADOR (CRITÉRIOS DE FIT):
- Fit Cultural: ${fitEvaluation.culturalFit > 0 ? `${fitEvaluation.culturalFit}/5 estrelas ${cultDesc ? `(${cultDesc})` : ''}` : 'Não avaliado'}
${fitEvaluation.culturalNotes?.trim() ? `  Observações sobre cultura: "${fitEvaluation.culturalNotes.trim()}"` : ''}
- Fit Técnico: ${fitEvaluation.technicalFit > 0 ? `${fitEvaluation.technicalFit}/5 estrelas ${techDesc ? `(${techDesc})` : ''}` : 'Não avaliado'}
${fitEvaluation.technicalNotes?.trim() ? `  Observações técnicas: "${fitEvaluation.technicalNotes.trim()}"` : ''}

DIRETRIZ DE CALIBRAÇÃO OBRIGATÓRIA:
O entrevistador avaliou o candidato com base nos critérios acima. Você DEVE usar essas avaliações prévias para calibrar o tom do seu parecer:
1. No 'finalVerdict' (Parecer final), sintetize como a experiência e as falas do candidato corroboram ou justificam as avaliações de Fit Cultural (${fitEvaluation.culturalFit}/5) e Fit Técnico (${fitEvaluation.technicalFit}/5) dadas pelo recrutador.
2. Em 'nextStepsSuggestions' (Sugestões para próxima etapa com gestor), se o Fit Técnico for moderado ou apresentar ressalvas, formule perguntas técnicas cirúrgicas para o gestor validar; se o Fit Cultural tiver pontos de atenção, recomende investigações comportamentais específicas.
3. Garanta que o parecer reflita uma visão integrada entre as percepções humanas do recrutador e as evidências da transcrição.
`;
  }

  const userContent = `DADOS ADICIONAIS:
Nome do Candidato informado: ${candidateName?.trim() || 'Identificar a partir da conversa'}
LinkedIn do Candidato: ${candidateLinkedin?.trim() || 'Não informado'}
Vaga / Posição Pretendida: ${roleHint?.trim() || 'Não especificada'}
${fitContext}
TRANSCRIÇÃO COMPLETA DA ENTREVISTA:
${processedTranscript}

Retorne apenas o JSON puro conforme instruído, sem nenhum bloco de texto introdutório ou markdown adicional.`;

  let noteData: InterviewNoteData;
  switch (provider) {
    case 'gemini':
      noteData = await callGemini(apiKey.trim(), userContent, model, models);
      break;
    case 'openai':
      noteData = await callOpenAI(apiKey.trim(), userContent, model, models);
      break;
    case 'claude':
      noteData = await callClaude(apiKey.trim(), userContent, model, models);
      break;
    default:
      throw new Error(`Provedor de LLM desconhecido: ${provider}`);
  }

  if (candidateName?.trim()) {
    noteData.personalData.name = candidateName.trim();
  }
  if (interviewer?.trim()) {
    noteData.interviewer = interviewer.trim();
  }
  if (candidateLinkedin?.trim()) {
    noteData.personalData.linkedin = candidateLinkedin.trim();
  }
  if (fitEvaluation) {
    noteData.fitEvaluation = fitEvaluation;
  }

  return noteData;
}

/**
 * Modelos Gemini padrão (usados quando a listagem da conta falha), do mais ao menos preferido.
 */
const GEMINI_FALLBACK_MODELS = ['gemini-3.8-flash', 'gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash-latest'];

/** Modelos que aceitam generateContent mas não servem para gerar o parecer em texto/JSON. */
const GEMINI_EXCLUDED_PATTERN = /embedding|tts|image|imagen|live|audio|vision|aqa|robotics|computer-use|learnlm|gemma/i;

/** Erros em que tentar outro modelo não adianta (chave inválida, requisição malformada, sem permissão). */
function isFatalGeminiStatus(status: number): boolean {
  return status === 400 || status === 401 || status === 403;
}

class GeminiFatalError extends Error {}

/**
 * Erro de autenticação (401/403) em qualquer provedor: a chave é inválida ou sem permissão.
 * O lote interrompe a fila inteira ao ver este erro, pois os demais candidatos falhariam igual.
 */
export class AuthError extends Error {}

export function isAuthError(err: unknown): boolean {
  return err instanceof AuthError;
}

/** Falha passageira (limite de taxa, instabilidade do servidor ou rede) em que vale tentar de novo. */
export function isTransientError(err: unknown): boolean {
  if (err instanceof AuthError) return false;
  if (err instanceof TypeError) return true;
  const message = err instanceof Error ? err.message : '';
  return /HTTP (429|5\d\d)\b/.test(message);
}

/** Lista os modelos Flash do Gemini disponíveis para a chave (ou a lista padrão se a listagem falhar). */
async function resolveGeminiModels(apiKey: string): Promise<string[]> {
  const headers = { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey };
  let modelsToTry = [...GEMINI_FALLBACK_MODELS];
  try {
    const listRes = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers });
    if (listRes.ok) {
      const listData = await listRes.json();
      const available: string[] = (listData.models || [])
        .filter((m: any) => m.supportedGenerationMethods?.includes('generateContent'))
        .map((m: any) => String(m.name).replace(/^models\//, ''))
        .filter((name: string) => name.startsWith('gemini-') && /flash/i.test(name) && !GEMINI_EXCLUDED_PATTERN.test(name));
      // Prioriza os modelos padrão que a conta realmente possui; depois os demais (limitado)
      const preferred = GEMINI_FALLBACK_MODELS.filter((m) => available.includes(m));
      const others = available.filter((m) => !preferred.includes(m)).slice(0, 3);
      if (preferred.length + others.length > 0) {
        modelsToTry = [...preferred, ...others];
      }
    } else if (isFatalGeminiStatus(listRes.status)) {
      const message = `[Gemini] HTTP ${listRes.status}: chave de API inválida ou sem permissão.`;
      throw listRes.status === 400 ? new GeminiFatalError(message) : new AuthError(message);
    }
  } catch (e) {
    if (e instanceof GeminiFatalError || e instanceof AuthError) throw e;
    // Falha de rede/listagem: segue com a lista padrão
  }
  return modelsToTry;
}

/**
 * Chamada à API Google Gemini
 */
async function callGemini(
  apiKey: string,
  userContent: string,
  selectedModel?: string,
  resolvedModels?: string[]
): Promise<InterviewNoteData> {
  const headers = { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey };
  // Lista já resolvida (lote) > modelo escolhido explicitamente > listagem da conta
  const modelsToTry = resolvedModels ?? (selectedModel ? [selectedModel] : await resolveGeminiModels(apiKey));

  let lastError: unknown = null;

  for (const model of modelsToTry) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [{ text: `${SYSTEM_PROMPT}\n\n${userContent}` }],
              },
            ],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.2,
            },
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        const err = new Error(`[Gemini ${model}] HTTP ${response.status}: ${errorText}`);
        if (response.status === 401 || response.status === 403) throw new AuthError(err.message);
        if (isFatalGeminiStatus(response.status)) throw new GeminiFatalError(err.message);
        throw err;
      }

      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        throw new Error(`[Gemini ${model}] Nenhuma resposta gerada.`);
      }

      return cleanAndParseJson(rawText);
    } catch (err) {
      if (err instanceof GeminiFatalError || err instanceof AuthError) throw err;
      lastError = err;
      console.warn(`Tentativa Gemini (${model}) falhou:`, err);
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Falha ao conectar com a API Gemini.');
}

/** Erros em que tentar outro modelo não adianta (chave inválida ou sem permissão). */
function isFatalAuthStatus(status: number): boolean {
  return status === 401 || status === 403;
}

class ProviderFatalError extends Error {}

/** Extrai a mensagem de erro de uma resposta JSON da OpenAI/Anthropic, ou devolve o texto cru. */
function extractApiError(errorText: string): string {
  try {
    return JSON.parse(errorText).error?.message || errorText;
  } catch {
    return errorText;
  }
}

/** Tenta cada modelo em ordem; só interrompe em erro de chave/permissão. */
async function tryModelsInOrder(
  label: string,
  models: string[],
  call: (model: string) => Promise<InterviewNoteData>
): Promise<InterviewNoteData> {
  let lastError: unknown = null;
  for (const model of models) {
    try {
      return await call(model);
    } catch (err) {
      if (err instanceof ProviderFatalError || err instanceof AuthError) throw err;
      lastError = err;
      console.warn(`Tentativa ${label} (${model}) falhou:`, err);
    }
  }
  throw lastError instanceof Error ? lastError : new Error(`Falha ao conectar com a API ${label}.`);
}

const OPENAI_FALLBACK_MODELS = ['gpt-4o-mini', 'gpt-4o'];
const OPENAI_EXCLUDED_PATTERN =
  /audio|realtime|image|tts|transcribe|search|embedding|moderation|instruct|codex|vision|whisper|dall-e|sora|davinci|babbage|computer-use|deep-research|-chat-latest|\d{4}-\d{2}-\d{2}|-\d{4}$/i;

/** Pontua o modelo: família mais nova primeiro e, dentro dela, a variante mini (mais barata e suficiente aqui). */
function openAiModelScore(id: string): number {
  const version = parseFloat(id.match(/^gpt-(\d+(?:\.\d+)?)/)?.[1] ?? '0');
  const isMini = /mini/i.test(id) ? 1 : 0;
  const isNano = /nano/i.test(id) ? -2 : 0;
  const isPro = /-pro/i.test(id) ? -3 : 0;
  return version * 10 + isMini + isNano + isPro;
}

/** Modelos de raciocínio (o-series, gpt-5) rejeitam temperature diferente do padrão. */
function openAiAcceptsTemperature(id: string): boolean {
  return !/^(o\d|gpt-5)/i.test(id);
}

async function resolveOpenAiModels(apiKey: string): Promise<string[]> {
  try {
    const res = await fetch('https://api.openai.com/v1/models', { headers: { Authorization: `Bearer ${apiKey}` } });
    if (res.ok) {
      const data = await res.json();
      const available: string[] = (data.data || [])
        .map((m: any) => String(m.id))
        .filter((id: string) => /^gpt-/i.test(id) && !OPENAI_EXCLUDED_PATTERN.test(id))
        .sort((a: string, b: string) => openAiModelScore(b) - openAiModelScore(a));
      if (available.length > 0) return available.slice(0, 4);
    } else if (isFatalAuthStatus(res.status)) {
      throw new AuthError(`[OpenAI] HTTP ${res.status}: chave de API inválida ou sem permissão.`);
    }
  } catch (e) {
    if (e instanceof ProviderFatalError || e instanceof AuthError) throw e;
  }
  return OPENAI_FALLBACK_MODELS;
}

/**
 * Chamada à API OpenAI (ChatGPT). Sem modelo escolhido, usa os modelos disponíveis na chave.
 */
async function callOpenAI(
  apiKey: string,
  userContent: string,
  selectedModel?: string,
  resolvedModels?: string[]
): Promise<InterviewNoteData> {
  const models = resolvedModels ?? (selectedModel ? [selectedModel] : await resolveOpenAiModels(apiKey));

  return tryModelsInOrder('OpenAI', models, async (model) => {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userContent },
        ],
        response_format: { type: 'json_object' },
        ...(openAiAcceptsTemperature(model) ? { temperature: 0.2 } : {}),
      }),
    });

    if (!response.ok) {
      const message = extractApiError(await response.text());
      const err = new Error(`[OpenAI ${model}] HTTP ${response.status}: ${message}`);
      if (isFatalAuthStatus(response.status)) throw new AuthError(err.message);
      throw err;
    }

    const data = await response.json();
    const rawText = data?.choices?.[0]?.message?.content;
    if (!rawText) {
      throw new Error(`[OpenAI ${model}] Nenhuma resposta retornada.`);
    }

    return cleanAndParseJson(rawText);
  });
}

const CLAUDE_FALLBACK_MODELS = ['claude-sonnet-5-5', 'claude-haiku-5-5'];

async function resolveClaudeModels(apiKey: string): Promise<string[]> {
  try {
    const res = await fetch('https://api.anthropic.com/v1/models?limit=100', {
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
    });
    if (res.ok) {
      const data = await res.json();
      // A API devolve do mais novo para o mais antigo; preferimos Sonnet, depois Haiku e por fim Opus.
      const ids: string[] = (data.data || []).map((m: any) => String(m.id)).filter((id: string) => id.startsWith('claude-'));
      const ordered = [
        ...ids.filter((id) => /sonnet/i.test(id)),
        ...ids.filter((id) => /haiku/i.test(id)),
        ...ids.filter((id) => /opus/i.test(id)),
      ];
      if (ordered.length > 0) return ordered.slice(0, 4);
    } else if (isFatalAuthStatus(res.status)) {
      throw new AuthError(`[Claude] HTTP ${res.status}: chave de API inválida ou sem permissão.`);
    }
  } catch (e) {
    if (e instanceof ProviderFatalError || e instanceof AuthError) throw e;
  }
  return CLAUDE_FALLBACK_MODELS;
}

/**
 * Chamada à API Anthropic Claude. Sem modelo escolhido, usa os modelos disponíveis na chave.
 */
async function callClaude(
  apiKey: string,
  userContent: string,
  selectedModel?: string,
  resolvedModels?: string[]
): Promise<InterviewNoteData> {
  const models = resolvedModels ?? (selectedModel ? [selectedModel] : await resolveClaudeModels(apiKey));

  return tryModelsInOrder('Claude', models, async (model) => {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model,
        max_tokens: 8000,
        temperature: 0.2,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: userContent }],
      }),
    });

    if (!response.ok) {
      const message = extractApiError(await response.text());
      const err = new Error(`[Claude ${model}] HTTP ${response.status}: ${message}`);
      if (isFatalAuthStatus(response.status)) throw new AuthError(err.message);
      throw err;
    }

    const data = await response.json();
    if (data?.stop_reason === 'max_tokens') {
      throw new ProviderFatalError('A resposta do Claude foi truncada por limite de tokens. Tente uma transcrição menor.');
    }
    const textBlock = data?.content?.find((c: any) => c.type === 'text');
    const rawText = textBlock?.text;
    if (!rawText) {
      throw new Error(`[Claude ${model}] Nenhuma resposta retornada.`);
    }

    return cleanAndParseJson(rawText);
  });
}

/**
 * Resolve a lista de modelos a usar. Com modelo escolhido devolve só ele; senão consulta o provedor.
 * O lote chama isto uma vez e repassa o resultado a cada geração.
 */
export async function resolveModels(config: LLMConfig): Promise<string[]> {
  const { provider, model } = config;
  const apiKey = config.apiKey.trim();
  if (model) return [model];
  switch (provider) {
    case 'gemini':
      return resolveGeminiModels(apiKey);
    case 'openai':
      return resolveOpenAiModels(apiKey);
    case 'claude':
      return resolveClaudeModels(apiKey);
    default:
      throw new Error(`Provedor de LLM desconhecido: ${provider}`);
  }
}

/**
 * Sanitiza e faz o parse seguro do JSON retornado pela LLM
 */
function cleanAndParseJson(raw: string): InterviewNoteData {
  let cleaned = raw.trim();
  // Remove markdown code fences se existirem
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
  // Se a IA adicionou texto antes/depois do JSON, extrai do primeiro '{' ao último '}'
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace > 0 || (lastBrace !== -1 && lastBrace < cleaned.length - 1)) {
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      cleaned = cleaned.slice(firstBrace, lastBrace + 1);
    }
  }

  try {
    const parsed = JSON.parse(cleaned);
    return {
      personalData: {
        name: parsed.personalData?.name || 'Não informado',
        education: parsed.personalData?.education || 'Não informada',
        age: parsed.personalData?.age || 'Não informada',
        familyContext: parsed.personalData?.familyContext || 'Não informado',
      },
      professionalExperience: parsed.professionalExperience || 'Não informado',
      currentSalary: parsed.currentSalary || 'Não informado',
      skills: {
        communication: parsed.skills?.communication || 'Não informada',
        softSkills: Array.isArray(parsed.skills?.softSkills) ? parsed.skills.softSkills : [],
        hardSkills: Array.isArray(parsed.skills?.hardSkills) ? parsed.skills.hardSkills : [],
      },
      nextStepsSuggestions: Array.isArray(parsed.nextStepsSuggestions) ? parsed.nextStepsSuggestions : [],
      observations: parsed.observations || 'Nenhuma observação.',
      finalVerdict: parsed.finalVerdict || 'Não informado.',
    };
  } catch {
    console.error('Falha ao parsear JSON da LLM:', raw);
    throw new Error('A resposta da IA não pôde ser convertida para o formato de anotação esperado.');
  }
}
