'use client';

import React, { useEffect } from 'react';
import { signalRService } from '@/services/signalrService';
import { getCookie } from 'cookies-next';

export default function SignalRProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const token = getCookie('accessToken');
    if (token) {
      signalRService.start();
    }
    return () => {
      signalRService.stop();
    };
  }, []);

  return <>{children}</>;
}
