import type { QueryClient } from '@tanstack/react-query';

export const DRIVE_STATUS_KEY = ['drive', 'status'] as const;

function invalidateDriveStatus(qc: QueryClient) {
  qc.invalidateQueries({ queryKey: DRIVE_STATUS_KEY });
}

export function invalidateForDate(qc: QueryClient, date: string) {
  const [year, month] = date.split('-');
  qc.invalidateQueries({ queryKey: ['summary', 'day', date] });
  qc.invalidateQueries({ queryKey: ['summary', 'month', year, month] });
  qc.invalidateQueries({ queryKey: ['summary', 'all-time'] });
  invalidateDriveStatus(qc);
}

export function invalidateForLimit(qc: QueryClient) {
  qc.invalidateQueries({ queryKey: ['limits'] });
  qc.invalidateQueries({ queryKey: ['summary'] });
  invalidateDriveStatus(qc);
}

export function invalidateForCategory(qc: QueryClient) {
  qc.invalidateQueries({ queryKey: ['categories'] });
  // Day summaries embed category names — bust them so the day view stays fresh
  qc.invalidateQueries({ queryKey: ['summary', 'day'] });
  invalidateDriveStatus(qc);
}
