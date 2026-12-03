import type React from 'react';
import { Sparkles, Cpu, Brain } from 'lucide-react';
import type { LLMProvider } from '@/types/interviewNote';

/** Dados de apresentação de cada provedor de IA (nome, ícone, onde obter a chave). */
export const PROVIDERS_INFO: Record<
  LLMProvider,
  {
    name: string;
    icon: React.ElementType;
    keyHelpUrl: string;
    keyPlaceholder: string;
    badgeColor: string;
  }
> = {
  gemini: {
    name: 'Google Gemini',
    icon: Sparkles,
    keyHelpUrl: 'https://aistudio.google.com/app/apikey',
    keyPlaceholder: 'AIzaSy...',
    badgeColor: '#19CFF5',
  },
  openai: {
    name: 'OpenAI (ChatGPT)',
    icon: Cpu,
    keyHelpUrl: 'https://platform.openai.com/api-keys',
    keyPlaceholder: 'sk-proj-...',
    badgeColor: '#10A37F',
  },
  claude: {
    name: 'Anthropic Claude',
    icon: Brain,
    keyHelpUrl: 'https://console.anthropic.com/settings/keys',
    keyPlaceholder: 'sk-ant-api...',
    badgeColor: '#D97706',
  },
};
