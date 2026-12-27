import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '@/src/test/msw/server';
import { renderWithProviders } from '@/src/test/utils/render';
import { ExportAllSection } from '@/components/settings/ExportAllSection';
import { downloadAllExportCombined } from '@/lib/api/export';

vi.mock('@/lib/api/export', () => ({
  downloadAllExportZip: vi.fn(),
  downloadAllExportCombined: vi.fn(),
}));

describe('ExportAllSection', () => {
  beforeEach(() => {
    vi.mocked(downloadAllExportCombined).mockReset();
    server.use(
      http.get('/api/proxy/summary/all-time', () =>
        HttpResponse.json({
          initialBudget: 0,
          totalIncome: 0,
          totalExpenses: 25,
          totalLimitDiff: 0,
          currentBalance: -25,
          net: -25,
        })
      )
    );
  });

  it('downloads the combined spreadsheet', async () => {
    renderWithProviders(<ExportAllSection />);
    const button = await screen.findByRole('button', { name: /download combined xlsx/i });
    await waitFor(() => expect(button).toBeEnabled());
    await userEvent.click(button);
    await waitFor(() => {
      expect(downloadAllExportCombined).toHaveBeenCalledOnce();
    });
  });
});
