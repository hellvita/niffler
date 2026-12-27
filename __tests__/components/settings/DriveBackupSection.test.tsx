import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '@/src/test/msw/server';
import { renderWithProviders } from '@/src/test/utils/render';
import { DriveBackupSection } from '@/components/settings/DriveBackupSection';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn() }),
}));

vi.mock('@/lib/env', () => ({
  isDriveConfigured: () => true,
  env: {
    GOOGLE_DRIVE_CLIENT_ID: 'id',
    GOOGLE_DRIVE_API_KEY: 'key',
    GOOGLE_CLOUD_PROJECT_NUMBER: '1',
  },
}));

function stubStatus(status: {
  connected: boolean;
  folderName: string | null;
  canSync: boolean;
  hasData: boolean;
}) {
  server.use(http.get('/api/proxy/drive/status', () => HttpResponse.json(status)));
}

describe('DriveBackupSection', () => {
  beforeEach(() => {
    stubStatus({ connected: false, folderName: null, canSync: false, hasData: false });
  });

  it('hides Sync until a folder is stored', async () => {
    stubStatus({ connected: true, folderName: null, canSync: true, hasData: true });
    renderWithProviders(<DriveBackupSection />);

    expect(await screen.findByRole('button', { name: /choose folder/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^sync$/i })).not.toBeInTheDocument();
  });

  it('shows Sync next to Change folder once a folder is stored', async () => {
    stubStatus({
      connected: true,
      folderName: 'Backups',
      canSync: true,
      hasData: true,
    });
    renderWithProviders(<DriveBackupSection />);

    expect(await screen.findByRole('button', { name: /change folder/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^sync$/i })).toBeInTheDocument();
  });

  it('disables Sync when canSync is false', async () => {
    stubStatus({
      connected: true,
      folderName: 'Backups',
      canSync: false,
      hasData: true,
    });
    renderWithProviders(<DriveBackupSection />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /^sync$/i })).toBeDisabled();
    });
  });

  it('enables Sync when canSync is true', async () => {
    stubStatus({
      connected: true,
      folderName: 'Backups',
      canSync: true,
      hasData: true,
    });
    renderWithProviders(<DriveBackupSection />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /^sync$/i })).toBeEnabled();
    });
  });
});
