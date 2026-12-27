import { apiGet, apiMutate } from './client';
import { env } from '@/lib/env';

export interface DriveStatus {
  connected: boolean;
  folderName: string | null;
  canSync: boolean;
  hasData: boolean;
}

export const getDriveStatus = () => apiGet<DriveStatus>('drive/status');

export async function getDriveAuthorizeUrl(): Promise<string> {
  const { url } = await apiGet<{ url: string }>('drive/authorize-url');
  return url;
}

export async function getDriveAccessToken(): Promise<string> {
  const { accessToken } = await apiGet<{ accessToken: string }>('drive/access-token');
  return accessToken;
}

export const setDriveFolder = (folderId: string, folderName: string) =>
  apiMutate<null>('POST', 'drive/folder', { folderId, folderName });

export const disconnectDrive = () => apiMutate<null>('DELETE', 'drive');

export const syncDrive = () => apiMutate<null>('POST', 'drive/sync');

type Folder = { id: string; name: string };
type View = {
  setIncludeFolders: (v: boolean) => View;
  setSelectFolderEnabled: (v: boolean) => View;
  setMimeTypes: (v: string) => View;
};
type Builder = {
  addView: (v: View) => Builder;
  setOAuthToken: (t: string) => Builder;
  setDeveloperKey: (k: string) => Builder;
  setAppId: (id: string) => Builder;
  setOrigin: (o: string) => Builder;
  setCallback: (cb: (d: { action: string; docs?: Folder[] }) => void) => Builder;
  build: () => { setVisible: (v: boolean) => void };
};

function googleHost() {
  return window as unknown as {
    gapi: { load: (name: string, cb: () => void) => void };
    google: {
      picker: {
        DocsView: new () => View;
        PickerBuilder: new () => Builder;
        Action: { PICKED: string; CANCEL: string };
      };
    };
  };
}

async function loadPicker(): Promise<void> {
  const host = googleHost();
  if (host.google?.picker) return;
  if (!host.gapi) {
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://apis.google.com/js/api.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Google Picker failed to load.'));
      document.body.appendChild(script);
    });
  }
  await new Promise<void>((resolve) => googleHost().gapi.load('picker', resolve));
}

function openFolderPicker(token: string): Promise<Folder | null> {
  return new Promise((resolve) => {
    const { picker } = googleHost().google;
    const view = new picker.DocsView()
      .setIncludeFolders(true)
      .setSelectFolderEnabled(true)
      .setMimeTypes('application/vnd.google-apps.folder');
    new picker.PickerBuilder()
      .addView(view)
      .setOAuthToken(token)
      .setDeveloperKey(env.GOOGLE_DRIVE_API_KEY)
      .setAppId(env.GOOGLE_CLOUD_PROJECT_NUMBER)
      .setOrigin(window.location.origin)
      .setCallback((data) => {
        if (data.action === picker.Action.PICKED && data.docs?.[0]) resolve(data.docs[0]);
        if (data.action === picker.Action.CANCEL) resolve(null);
      })
      .build()
      .setVisible(true);
  });
}

export async function pickDriveFolder(): Promise<void> {
  const token = await getDriveAccessToken();
  await loadPicker();
  const folder = await openFolderPicker(token);
  if (!folder) return;
  await setDriveFolder(folder.id, folder.name);
}
