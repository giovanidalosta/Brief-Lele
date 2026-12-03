import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';

export const Footer: React.FC = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: isDark ? '#0A0F1D' : '#FFFFFF',
        borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
        px: { xs: 2.5, md: 4 },
        py: 2.5,
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
        mt: 8,
        transition: 'background-color 0.25s ease, border-color 0.25s ease',
      }}
    >
      <Typography
        variant="body2"
        sx={{
          color: isDark ? '#94A3B8' : '#64748B',
          fontSize: '0.85rem',
          fontWeight: 500,
        }}
      >
        Briefly Lele
      </Typography>
    </Box>
  );
};

export default Footer;
