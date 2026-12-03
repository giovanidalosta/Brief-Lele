import type { InterviewNoteData } from '@/types/interviewNote';

export interface SampleScenarioNote {
  id: string;
  candidateName: string;
  candidateLinkedin?: string;
  roleHint: string;
  transcript: string;
  noteData: InterviewNoteData;
}

export const SAMPLE_INTERVIEW_NOTES: SampleScenarioNote[] = [
  {
    id: 'lucas-silveira',
    candidateName: 'Lucas Silveira',
    candidateLinkedin: 'https://www.linkedin.com/in/lucas-silveira-dev',
    roleHint: 'Desenvolvedor Fullstack Sênior (React & Node.js)',
    transcript: `WEBVTT

00:00:02.100 --> 00:00:06.500
<v Camila Rocha>Olá Lucas, boa tarde! Prazer falar com você. Tudo certo por aí?

00:00:06.800 --> 00:00:11.200
<v Lucas Silveira>Boa tarde, Camila! O prazer é todo meu, tudo ótimo graças a Deus. Animado pelo papo. Tenho 31 anos, sou formado em Ciência da Computação pela USP e moro aqui em Floripa com minha esposa e nosso filho pequeno de 2 anos.

00:00:11.500 --> 00:00:19.400
<v Camila Rocha>Legal! Conta um pouquinho da sua trajetória recente e o que você vem fazendo nos últimos projetos em que atuou.

00:00:19.800 --> 00:00:34.900
<v Lucas Silveira>Claro. Eu atuo com desenvolvimento web há cerca de 7 anos. Nos últimos 4 anos, estive como pleno e sênior na FinTech Alpha, liderando o front em React com TypeScript e sustentando os serviços de pagamentos em Node.js com NestJS e PostgreSQL.

00:00:35.200 --> 00:00:43.000
<v Camila Rocha>Muito bom. E como era o tamanho do time e a sua atuação com os outros desenvolvedores?

00:00:43.300 --> 00:00:58.500
<v Lucas Silveira>Tínhamos um squad de 6 pessoas. Eu era a referência técnica no dia a dia, fazendo code review criterioso, apoiando dois desenvolvedores juniores que entraram no time e alinhando arquitetura com o tech lead do capítulo.

00:00:58.800 --> 00:01:06.900
<v Camila Rocha>Você pode citar uma situação desafiadora que viveu em produção e como resolveu?

00:01:07.200 --> 00:01:29.800
<v Lucas Silveira>Tivemos um caso crítico no checkout durante a Black Friday. O banco PostgreSQL bateu 100% de conexões por causa de queries N+1 não indexadas em uma rota legada. Eu identifiquei o gargalo nos logs do Datadog, apliquei índices nas chaves estrangeiras, implementei um pool de conexões otimizado com PgBouncer e criamos cache via Redis, reduzindo o tempo de resposta de 2.8s para 180ms.

00:01:30.100 --> 00:01:37.400
<v Camila Rocha>Excelente resolução. Em relação a Cloud e DevOps, como é sua familiaridade com AWS e Docker?

00:01:37.800 --> 00:01:54.600
<v Lucas Silveira>Com Docker eu trabalho diariamente, crio os Dockerfiles e Compose locais para subir a stack inteira. Na AWS, eu já consumi muito S3, RDS e acompanho os deploys no ECS via GitHub Actions. Mas não cheguei a configurar infraestrutura do zero com Terraform ou trabalhar diretamente com Lambdas serverless.

00:01:55.000 --> 00:02:03.200
<v Camila Rocha>Entendido. E sobre pretensão, modelo de trabalho e aviso prévio?

00:02:03.500 --> 00:02:16.800
<v Lucas Silveira>Hoje recebo R$ 13.000 CLT e estou buscando uma posição remota ou híbrida bem flexível. Minha pretensão salarial está em R$ 14.500 CLT. Tenho disponibilidade para iniciar em 30 dias após a proposta formal.`,
    noteData: {
      personalData: {
        name: 'Lucas Silveira',
        linkedin: 'https://www.linkedin.com/in/lucas-silveira-dev',
        education: 'Bacharelado em Ciência da Computação pela USP',
        age: '31 anos',
        familyContext: 'Casado, 1 filho pequeno de 2 anos, residente em Florianópolis / SC',
      },
      professionalExperience:
        '7 anos de experiência em desenvolvimento web. Nos últimos 4 anos atuou como Desenvolvedor Fullstack Pleno e Sênior na FinTech Alpha, liderando front-end em React + TypeScript e sustentando serviços de pagamentos em Node.js (NestJS) com banco de dados PostgreSQL. Experiência comprovada em squad ágil de 6 pessoas exercendo mentoria técnica ativa de desenvolvedores juniores e conduzindo code reviews criteriosos. Histórico de resolução de incidentes críticos de concorrência com PgBouncer, indexação e cache Redis.',
      currentSalary: 'Atual: R$ 13.000,00 CLT | Pretensão: R$ 14.500,00 CLT',
      skills: {
        communication:
          'Comunicação clara, articulada, objetiva e estruturada. Demonstrou ótima didática para explicar desafios de arquitetura e postura paciente para mentoria.',
        softSkills: [
          'Liderança Técnica',
          'Mentoria de Pares',
          'Resolução de Problemas Sob Pressão',
          'Trabalho em Equipe',
          'Comunicação Clara',
        ],
        hardSkills: [
          'React',
          'TypeScript',
          'Node.js',
          'NestJS',
          'PostgreSQL',
          'Redis',
          'PgBouncer',
          'Docker',
          'Docker Compose',
          'CI/CD (GitHub Actions)',
          'AWS (ECS, S3, RDS)',
        ],
      },
      nextStepsSuggestions: [
        'Aprofundar na entrevista com o Gestor o nível de autonomia com Cloud AWS além do consumo de serviços básicos (Terraform, CloudFormation, Lambdas).',
        'Validar padrões arquiteturais adotados em microsserviços e resiliência de mensageria (RabbitMQ/Kafka).',
        'Investigar estratégias de testes automatizados adotadas (Jest, Cypress, testes de carga com k6).',
      ],
      observations:
        'Disponibilidade para início em 30 dias (aviso prévio padrão). Preferência declarada por modelo 100% remoto ou híbrido flexível. Candidato demonstrou forte alinhamento com a cultura da empresa.',
      finalVerdict:
        'Perfil Sênior muito consistente e recomendado para a próxima fase técnica. Demonstrou maturidade na resolução de incidentes sob pressão, domínio do ecossistema React/Node e excelente habilidade interpessoal.',
      decisionStatus: 'avancar',
      fitEvaluation: {
        culturalFit: 5,
        technicalFit: 4,
        culturalNotes: 'Comunicação muito clara, postura colaborativa com juniores e alinhado aos valores de transparência.',
        technicalNotes: 'Forte domínio em React, Node e banco de dados; aprofundar conhecimento avançado em Cloud/Terraform.',
      },
    },
  },
  {
    id: 'mariana-costa',
    candidateName: 'Mariana Costa',
    candidateLinkedin: 'https://www.linkedin.com/in/mariana-costa-qa',
    roleHint: 'Analista de Suporte e QA Pleno',
    transcript: `WEBVTT

00:00:01.000 --> 00:00:05.200
<v Camila Rocha>Mariana, bem-vinda! Pode nos contar um pouco sobre você e seus estudos?

00:00:05.500 --> 00:00:14.300
<v Mariana Costa>Olá Camila! Tenho 26 anos, sou formada em Análise e Desenvolvimento de Sistemas pela FATEC e atualmente estou concluindo uma pós em Qualidade de Software. Moro com meus pais aqui em Curitiba.

00:00:14.600 --> 00:00:23.000
<v Camila Rocha>Perfeito. E como tem sido o seu trabalho com testes e atendimento técnico nos últimos anos?

00:00:23.500 --> 00:00:38.200
<v Mariana Costa>Trabalhei 3 anos na SoftSolutions como Suporte N2 e QA Pleno. Eu fazia triagem de bugs de clientes, investigava no PostgreSQL com queries e fazia testes exploratórios e automatizados com Cypress em rotas de API REST.

00:00:38.500 --> 00:00:46.000
<v Camila Rocha>E quanto a pretensão salarial e contratação?

00:00:46.300 --> 00:00:54.000
<v Mariana Costa>Hoje ganho R$ 4.200 CLT. Minha pretensão é de R$ 5.000 CLT ou R$ 7.000 PJ. Tenho início imediato.`,
    noteData: {
      personalData: {
        name: 'Mariana Costa',
        linkedin: 'https://www.linkedin.com/in/mariana-costa-qa',
        education: 'Tecnólogo em ADS (FATEC) e pós-graduação em Qualidade de Software em andamento',
        age: '26 anos',
        familyContext: 'Solteira, mora com os pais em Curitiba / PR',
      },
      professionalExperience:
        '3 anos de experiência na SoftSolutions atuando na fronteira entre Suporte N2 e QA Pleno. Atuação com triagem de falhas em produção, investigação em banco de dados PostgreSQL com consultas SQL complexas, execução de testes exploratórios de regressão e automação inicial com Cypress para validação de endpoints REST.',
      currentSalary: 'Atual: R$ 4.200,00 CLT | Pretensão: R$ 5.000,00 CLT ou R$ 7.000,00 PJ',
      skills: {
        communication:
          'Boa clareza, tom empático, objetiva ao descrever rotinas de chamados e comunicação amigável.',
        softSkills: [
          'Empatia com Usuário',
          'Atenção a Detalhes',
          'Organização de Chamados',
          'Resolução Rápida de Dúvidas',
        ],
        hardSkills: [
          'PostgreSQL',
          'SQL Queries',
          'Cypress',
          'Testes de API REST (Postman)',
          'Jira / Confluence',
          'Metodologias Ágeis (Scrum)',
        ],
      },
      nextStepsSuggestions: [
        'Avaliar em profundidade a familiaridade com testes de carga e segurança de APIs.',
        'Explorar autonomia na elaboração de planos formais de teste (Test Plans) e matrizes de rastreabilidade.',
      ],
      observations:
        'Disponibilidade para início imediato. Aceita tanto modelo CLT quanto PJ. Ótima postura de aprendizado contínuo.',
      finalVerdict:
        'Candidata com excelente fit para o squad de Sustentação & Qualidade. Perfil analítico, comunicativo e com base sólida em SQL e automação básica.',
      decisionStatus: 'avancar',
      fitEvaluation: {
        culturalFit: 4,
        technicalFit: 3,
        culturalNotes: 'Demonstrou muita vontade de aprender e foco em qualidade do atendimento.',
        technicalNotes: 'Bons fundamentos em SQL e automação com Cypress; validar testes de carga.',
      },
    },
  },
];
