import { createTheme, Theme } from '@mui/material/styles';

/**
 * Tema do Briefly Lele
 * Suporte completo a Modo Noturno (padrão) e Modo Claro com máxima legibilidade.
 */
export const createAppTheme = (mode: 'dark' | 'light' = 'dark'): Theme => {
  const isDark = mode === 'dark';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: isDark ? '#19CFF5' : '#09A8C9', // --c-light / --c-primary oficial
        dark: isDark ? '#09A8C9' : '#078ba7',
        light: isDark ? '#67E8F9' : '#19CFF5',
        contrastText: isDark ? '#0B111E' : '#FFFFFF',
      },
      secondary: {
        main: isDark ? '#A855F7' : '#101720',
        dark: isDark ? '#7928CA' : '#0A0E14',
        light: isDark ? '#C084FC' : '#2D3748',
        contrastText: '#FFFFFF',
      },
      background: {
        default: isDark ? '#0B111E' : '#F4F7FE',
        paper: isDark ? '#131D31' : '#FFFFFF',
      },
      text: {
        primary: isDark ? '#F8FAFC' : '#1E293B',
        secondary: isDark ? '#94A3B8' : '#64748B',
      },
      info: {
        main: isDark ? '#19CFF5' : '#09A8C9',
        light: isDark ? 'rgba(25, 207, 245, 0.15)' : '#E0F8FD',
      },
      success: {
        main: '#10B981',
        light: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
      },
      warning: {
        main: '#F59E0B',
        light: isDark ? 'rgba(245, 158, 11, 0.15)' : '#FFFBEB',
      },
      error: {
        main: '#EF4444',
        light: isDark ? 'rgba(239, 68, 68, 0.15)' : '#FEF2F2',
      },
      divider: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
    },
    typography: {
      fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      h4: {
        fontWeight: 800,
        color: isDark ? '#FFFFFF' : '#101720',
        letterSpacing: '-0.02em',
      },
      h5: {
        fontWeight: 800,
        color: isDark ? '#FFFFFF' : '#101720',
        letterSpacing: '-0.02em',
      },
      h6: {
        fontWeight: 700,
        color: isDark ? '#F8FAFC' : '#101720',
      },
      subtitle1: {
        fontSize: '0.95rem',
        fontWeight: 600,
        color: isDark ? '#F8FAFC' : '#1E293B',
      },
      subtitle2: {
        fontSize: '0.8rem',
        fontWeight: 700,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        color: isDark ? '#94A3B8' : '#64748B',
      },
      body1: {
        fontSize: '0.925rem',
        lineHeight: 1.6,
        color: isDark ? '#F1F5F9' : '#1E293B',
      },
      body2: {
        fontSize: '0.85rem',
        lineHeight: 1.5,
        color: isDark ? '#94A3B8' : '#64748B',
      },
      button: {
        textTransform: 'none',
        fontWeight: 700,
      },
    },
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: isDark ? '#0B111E' : '#F4F7FE',
            color: isDark ? '#F8FAFC' : '#1E293B',
            transition: 'background-color 0.25s ease, color 0.25s ease',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            boxShadow: 'none',
            padding: '8px 18px',
            fontWeight: 700,
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          },
          containedPrimary: {
            backgroundColor: isDark ? '#19CFF5' : '#09A8C9',
            color: isDark ? '#0B111E' : '#FFFFFF',
            boxShadow: isDark
              ? '0 4px 14px rgba(25, 207, 245, 0.35)'
              : '0 4px 10px rgba(9, 168, 201, 0.3)',
            '&:hover': {
              backgroundColor: isDark ? '#20D9FF' : '#078ba7',
              boxShadow: isDark
                ? '0 6px 18px rgba(25, 207, 245, 0.45)'
                : '0 6px 14px rgba(9, 168, 201, 0.4)',
              transform: 'translateY(-1px)',
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            backgroundImage: 'none',
            backgroundColor: isDark ? '#131D31' : '#FFFFFF',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
            boxShadow: isDark
              ? '0 8px 32px rgba(0, 0, 0, 0.35)'
              : '0 2px 8px rgba(0, 0, 0, 0.04)',
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          },
        },
      },
      MuiTextField: {
        defaultProps: {
          variant: 'outlined',
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            color: isDark ? '#F8FAFC' : '#1E293B',
            backgroundColor: isDark ? 'rgba(11, 17, 30, 0.7)' : '#FFFFFF',
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: isDark ? 'rgba(255, 255, 255, 0.16)' : '#CBD5E1',
              transition: 'border-color 0.2s ease',
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: isDark ? 'rgba(25, 207, 245, 0.6)' : '#09A8C9',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: isDark ? '#19CFF5' : '#09A8C9',
              borderWidth: '1.5px',
            },
          },
          input: {
            color: isDark ? '#F8FAFC' : '#1E293B',
            '&::placeholder': {
              color: isDark ? '#94A3B8' : '#94A3B8',
              opacity: isDark ? 0.8 : 1,
            },
          },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: {
            color: isDark ? '#94A3B8' : '#64748B',
            fontWeight: 500,
            '&.Mui-focused': {
              color: isDark ? '#19CFF5' : '#09A8C9',
              fontWeight: 600,
            },
          },
        },
      },
      MuiSelect: {
        styleOverrides: {
          root: {
            color: isDark ? '#F8FAFC' : '#1E293B',
          },
          icon: {
            color: isDark ? '#94A3B8' : '#64748B',
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            backgroundColor: isDark ? '#131D31' : '#FFFFFF',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #E2E8F0',
            color: isDark ? '#F8FAFC' : '#1E293B',
            boxShadow: isDark
              ? '0 12px 36px rgba(0, 0, 0, 0.5)'
              : '0 8px 24px rgba(0, 0, 0, 0.08)',
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            color: isDark ? '#F8FAFC' : '#1E293B',
            fontSize: '0.875rem',
            '&:hover': {
              backgroundColor: isDark ? 'rgba(25, 207, 245, 0.12)' : 'rgba(9, 168, 201, 0.08)',
            },
            '&.Mui-selected': {
              backgroundColor: isDark ? 'rgba(25, 207, 245, 0.2)' : 'rgba(9, 168, 201, 0.15)',
              '&:hover': {
                backgroundColor: isDark ? 'rgba(25, 207, 245, 0.28)' : 'rgba(9, 168, 201, 0.22)',
              },
            },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            backgroundColor: isDark ? '#131D31' : '#FFFFFF',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #E2E8F0',
            color: isDark ? '#F8FAFC' : '#1E293B',
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontWeight: 700,
            borderRadius: 8,
            fontSize: '0.72rem',
          },
        },
      },
      MuiDivider: {
        styleOverrides: {
          root: {
            borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
          },
        },
      },
    },
  });
};

// Instância padrão do tema em modo noturno (padrão solicitado)
export const appDarkTheme = createAppTheme('dark');
export const appLightTheme = createAppTheme('light');
export const appTheme = appDarkTheme;
