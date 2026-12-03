import React from 'react';
import { Box, Typography } from '@mui/material';

interface SectionHeaderProps {
  title: string;
  badge?: string;
  action?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, badge, action }) => {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, my: 1.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
        <Typography
          sx={{
            color: '#718096', // --c-muted oficial
            fontWeight: 800,
            fontSize: '0.78rem',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
          }}
        >
          {title}
        </Typography>

        {badge && (
          <Box
            sx={{
              backgroundColor: 'rgba(9, 168, 201, 0.12)',
              color: '#09A8C9', // --c-primary oficial
              px: 1.2,
              py: 0.2,
              borderRadius: '12px',
              fontSize: '0.7rem',
              fontWeight: 700,
              letterSpacing: '0.03em',
            }}
          >
            {badge}
          </Box>
        )}

        <Box sx={{ flex: 1, height: '1px', backgroundColor: '#E2E8F0' }} />
      </Box>

      {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
    </Box>
  );
};

export default SectionHeader;
