import React from 'react';
import { colors, fontStack } from '../styleTokens';

export const StatusScreen: React.FC<{ message: string; tone?: 'muted' | 'error' }> = ({ message, tone = 'muted' }) => (
  <div
    style={{
      minHeight: '100vh',
      background: colors.bg,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: fontStack,
      padding: 24,
      textAlign: 'center',
      color: tone === 'error' ? colors.red : colors.subLabel,
      fontSize: 14,
    }}
  >
    {message}
  </div>
);

export default StatusScreen;
