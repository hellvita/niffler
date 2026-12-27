import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  disconnectDrive,
  getDriveAccessToken,
  getDriveAuthorizeUrl,
  getDriveStatus,
  setDriveFolder,
  syncDrive,
} from '@/lib/api/drive';

function mockFetch(status: number, body?: unknown) {
  const bodyStr = body !== undefined ? JSON.stringify(body) : null;
  const headers: HeadersInit = bodyStr ? { 'Content-Type': 'application/json' } : {};
  return vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(new Response(bodyStr, { status, headers }));
}

describe('getDriveStatus', () => {
  afterEach(() => vi.restoreAllMocks());

  it('GETs /api/proxy/drive/status', async () => {
    const spy = mockFetch(200, {
      connected: false,
      folderName: null,
      canSync: false,
      hasData: false,
    });
    const result = await getDriveStatus();
    expect(spy).toHaveBeenCalledWith('/api/proxy/drive/status');
    expect(result.connected).toBe(false);
    expect(result.canSync).toBe(false);
  });
});

describe('getDriveAuthorizeUrl', () => {
  afterEach(() => vi.restoreAllMocks());

  it('returns the url from GET /api/proxy/drive/authorize-url', async () => {
    mockFetch(200, { url: 'https://accounts.google.com/o/oauth2/v2/auth' });
    await expect(getDriveAuthorizeUrl()).resolves.toBe(
      'https://accounts.google.com/o/oauth2/v2/auth'
    );
  });
});

describe('getDriveAccessToken', () => {
  afterEach(() => vi.restoreAllMocks());

  it('returns the access token from GET /api/proxy/drive/access-token', async () => {
    mockFetch(200, { accessToken: 'ya29.token' });
    await expect(getDriveAccessToken()).resolves.toBe('ya29.token');
  });
});

describe('setDriveFolder', () => {
  afterEach(() => vi.restoreAllMocks());

  it('POSTs folderId and folderName to /api/proxy/drive/folder', async () => {
    const spy = mockFetch(204);
    await setDriveFolder('folder-1', 'Backups');
    const [url, init] = spy.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/proxy/drive/folder');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({
      folderId: 'folder-1',
      folderName: 'Backups',
    });
  });
});

describe('disconnectDrive', () => {
  afterEach(() => vi.restoreAllMocks());

  it('DELETEs /api/proxy/drive', async () => {
    const spy = mockFetch(204);
    await disconnectDrive();
    const [url, init] = spy.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/proxy/drive');
    expect(init.method).toBe('DELETE');
  });
});

describe('syncDrive', () => {
  afterEach(() => vi.restoreAllMocks());

  it('POSTs /api/proxy/drive/sync', async () => {
    const spy = mockFetch(204);
    await syncDrive();
    const [url, init] = spy.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/proxy/drive/sync');
    expect(init.method).toBe('POST');
  });
});
