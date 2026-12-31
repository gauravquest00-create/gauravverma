'use client';

import { useEffect } from 'react';

export function PwaRegistrar() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/gavracadminportal/sw.js', { scope: '/gavracadminportal/' })
        .catch(() => {});
    }
  }, []);
  return null;
}
