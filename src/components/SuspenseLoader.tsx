import React from 'react';
import { Box, Skeleton } from '@mui/material';

interface SuspenseLoaderProps {
  children?: React.ReactNode;
  height?: number | string;
}

export const SuspenseLoader: React.FC<SuspenseLoaderProps> = ({ children, height = 240 }) => {
  return (
    <Box sx={{ width: '100%', minHeight: height }}>
      {children || (
        <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Skeleton variant="rectangular" height={50} sx={{ borderRadius: 2 }} />
          <Skeleton variant="text" width="60%" height={30} />
          <Skeleton variant="rectangular" height={120} sx={{ borderRadius: 2 }} />
        </Box>
      )}
    </Box>
  );
};

export default SuspenseLoader;
