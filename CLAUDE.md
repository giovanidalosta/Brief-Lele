# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Projeto

Briefly Lele: SPA React 18 + TypeScript + Vite que transforma transcrições de entrevistas (Teams) em pareceres via LLM. 100% client-side: chamadas a Gemini/OpenAI/Anthropic saem do navegador; chaves e histórico ficam em `localStorage`. UI e prompts em pt-BR.

## Comandos

`npm run dev` (Vite, :5173) · `npm run build` (tsc -b + vite) · `npm run lint` (oxlint). Sem testes.

## Arquitetura

- Aliases: `@`, `~types`, `~components`, `~features` (`vite.config.ts` + `tsconfig.app.json`).
- `src/App.tsx` orquestra todo o estado; sem router/store. Fluxo: `NoteInputSection` → `generateInterviewNote` (`features/interview-analysis/api/llmService.ts`) → `NoteResultSection` / `PrintableInterviewReport` / `HistoryDrawer`.
- A LLM devolve JSON no formato `InterviewNoteData` (`src/types/interviewNote.ts`). Ao mudar o schema do prompt, atualize junto: o tipo, `shared/sampleInterviewNotes.ts`, `NoteResultSection` e `PrintableInterviewReport`.
- Importação rápida: `components/DownloadsInbox.tsx` + `hooks/useDownloadsWatcher.ts` monitoram a pasta Downloads (File System Access API, só Chrome/Edge) atrás de `.vtt`/`.docx` do Teams e oferecem importar; `helpers/batchFileImport.ts` lê `.txt/.vtt/.docx` (mammoth) e extrai o nome do candidato do arquivo do Teams. No OneDrive a transcrição é um `.mp4` sem texto: só dá para baixá-la pelo player web.
- `helpers/teamsParser.ts` higieniza transcrições do Teams; `helpers/historyStorage.ts` persiste o histórico.
- Modo Lote (vários pareceres da mesma vaga): `BatchWorkspace` + `hooks/useBatchGeneration.ts`; a fila é `helpers/batchQueue.ts` (concorrência 2, retry em 429/5xx). Só `AuthError` (401/403) aborta o lote; erro de um candidato isola o cartão. Cada parecer pronto vai ao histórico (limite 50, sem deduplicar por nome). `LlmConfigPanel` e `FitStarsInput` são compartilhados com o modo Individual.
- `localStorage`: `recruiter_default_provider`, `recruiter_api_key_<provider>`, `recruiter_theme_mode`, `recruiter_candidate_history_v1`, `recruiter_onedrive_url` (link da pasta Gravações), `recruiter_downloads_seen` (transcrições já tratadas). O handle da pasta Downloads fica no IndexedDB (`briefly`/`handles`).
- Tema MUI em `src/theme/appTheme.ts`.
- PDF: `window.print()` + `@media print` em `src/index.css`; o nome do arquivo vem de `document.title` (definido em `handlePrint`).
- Parecer: `PrintableInterviewReport` (impressão) e `PdfInterviewReport` (`@react-pdf`, salvar na pasta) se espelham; textos, cores e opções de decisão ficam em `components/reportModel.ts`. Fonte Exo em `public/fonts/exo`. O CSS de impressão esconde todo `<header>`/`<footer>`: não use essas tags no parecer.

## Notas

- `types/recruiter.ts` é legado, mas fornece `TranscriptTurn` ao `teamsParser.ts`.
- Gemini: padrão `gemini-2.5-flash`. "Automático" tenta só modelos Flash; modelo escolhido usa só ele. Chave no header `x-goog-api-key`.
- Commits: Conventional Commits em português (`feat(candidate): ...`).
