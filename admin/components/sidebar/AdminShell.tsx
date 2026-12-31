'use client';

import { ReactNode } from 'react';

/**
 * Backward-compatible passthrough: the persistent sidebar & auth guard now live
 * in AdminLayoutWrapper inside app/layout.tsx so switching admin pages never
 * remounts the shell or reloads/flashes the screen.
 */
export function AdminShell({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
