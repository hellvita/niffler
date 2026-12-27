'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/shared/Button';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { isDriveConfigured } from '@/lib/env';
import {
  useConnectDrive,
  useDisconnectDrive,
  useDriveStatus,
  usePickDriveFolder,
  useSyncDrive,
} from '@/lib/hooks/useDriveBackup';

let pickerOpenedForCallback = false;

export function DriveBackupSection({ justConnected = false }: { justConnected?: boolean }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const { data, isLoading } = useDriveStatus();
  const connect = useConnectDrive();
  const disconnect = useDisconnectDrive();
  const pick = usePickDriveFolder();
  const sync = useSyncDrive();
  const pickFolder = pick.mutate;
  const connected = data?.connected === true;
  const folderName = data?.folderName;
  const busy = pick.isPending || sync.isPending || disconnect.isPending;

  useEffect(() => {
    if (!justConnected || pickerOpenedForCallback || !isDriveConfigured()) return;
    pickerOpenedForCallback = true;
    pickFolder(undefined, { onSettled: () => router.replace('/settings') });
  }, [justConnected, pickFolder, router]);

  if (!isDriveConfigured() || isLoading) return null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline gap-2 flex-wrap">
        <p className="text-sm text-[var(--color-text-secondary)]">
          Back up the combined spreadsheet to a Google Drive folder.
        </p>
        {connected && (
          <Button
            variant="text-destructive"
            loading={disconnect.isPending}
            disabled={busy}
            onClick={() => setConfirm(true)}
          >
            Disconnect
          </Button>
        )}
      </div>
      {connected && folderName && (
        <p className="text-sm text-[var(--color-text-primary)]">
          <span className="text-[var(--color-text-secondary)]">Current folder: </span>
          {folderName}
        </p>
      )}
      {!connected ? (
        <div>
          <Button
            variant="secondary"
            size="sm"
            loading={connect.isPending}
            onClick={() => connect.mutate()}
          >
            Connect
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            loading={pick.isPending}
            disabled={busy}
            onClick={() => pick.mutate()}
          >
            {folderName ? 'Change folder' : 'Choose folder'}
          </Button>
          {folderName && (
            <Button
              variant="secondary"
              size="sm"
              loading={sync.isPending}
              disabled={!data.canSync || busy}
              onClick={() => sync.mutate()}
            >
              Sync
            </Button>
          )}
        </div>
      )}
      {confirm && (
        <ConfirmDialog
          message="Disconnect Google Drive? The spreadsheet stays in Drive."
          confirmLabel="Disconnect"
          destructive
          onConfirm={() => disconnect.mutate(undefined, { onSettled: () => setConfirm(false) })}
          onCancel={() => setConfirm(false)}
        />
      )}
    </div>
  );
}
