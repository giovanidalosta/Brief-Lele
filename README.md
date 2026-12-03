# Briefly Lele — Anotações e Pareceres de Entrevista

Aplicação moderna e ágil desenvolvida para apoiar recrutadores, analistas de Talent Acquisition e lideranças na transformação instantânea de transcrições de entrevistas (como as do Microsoft Teams) em pareceres estruturados, objetivos e padronizados.

---

## 🚀 Funcionalidades

- **Higienização Inteligente de Transcrições do Teams**: Remove automaticamente ruídos, timestamps e formatações brutas do Microsoft Teams, organizando a fala por participante e economizando tokens de IA.
- **Estruturação Padronizada de Entrevista**:
  - Dados Pessoais (Nome, Formação, Idade, Contexto familiar);
  - Experiências Profissionais consolidadas;
  - Histórico e Pretensão Salarial;
  - Matriz de Skills (Comunicação, Soft Skills e Hard Skills);
  - Sugestões de perguntas estratégicas para a próxima etapa (fase técnica/gestor);
  - Observações gerais e Parecer Final do Recrutador.
- **Suporte Multi-Provedor de LLM**: Compatível com **Google Gemini**, **OpenAI (ChatGPT)** e **Anthropic Claude**, com seleção ágil de modelos.
- **Privacidade Total (Client-Side)**: As chaves de API e os dados das entrevistas ficam armazenados exclusivamente no seu navegador local (`localStorage`), sem tráfego por servidores intermediários.
- **Exportação & Histórico**: Histórico local de pareceres gerados, cópia formatada em 1 clique para colar no Notion, Word ou Teams.

---

## 🛠️ Tecnologias

- **Frontend**: [React 18](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vitejs.dev/)
- **UI & Estilização**: [Material UI v6/v7](https://mui.com/), [Lucide React](https://lucide.dev/)
- **Visual & Gráficos**: [Three.js](https://threejs.org/), [Canvas Confetti](https://www.npmjs.com/package/canvas-confetti)
- **Linter**: [Oxlint](https://oxc.rs/)

---

## 💻 Como Rodar Localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) (versão 18 ou superior)
- `npm` ou `yarn` / `pnpm`

### Instalação

```bash
# Acesse o diretório do projeto
cd Briefly-Lele

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

Abra seu navegador em `http://localhost:5173`.

### Build de Produção

```bash
npm run build
```
Os arquivos otimizados e prontos para deploy (ex: Render Static Site, Vercel ou Netlify) serão gerados na pasta `dist/`.

---

## 📄 Licença

Uso pessoal.
