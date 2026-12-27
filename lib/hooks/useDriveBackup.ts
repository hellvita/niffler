'use client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '@/lib/api/errors';
import {
  disconnectDrive,
  getDriveAuthorizeUrl,
  getDriveStatus,
  pickDriveFolder,
  syncDrive,
} from '@/lib/api/drive';
import { isDriveConfigured } from '@/lib/env';
import { DRIVE_STATUS_KEY } from './invalidations';

type Qc = ReturnType<typeof useQueryClient>;

function invalidate(qc: Qc) {
  return qc.invalidateQueries({ queryKey: DRIVE_STATUS_KEY });
}

function onGrantLost(qc: Qc, error: unknown) {
  if (error instanceof ApiError && error.status === 401) invalidate(qc);
}

export function useDriveStatus() {
  return useQuery({
    queryKey: DRIVE_STATUS_KEY,
    queryFn: getDriveStatus,
    enabled: isDriveConfigured(),
  });
}

export function useConnectDrive() {
  return useMutation({
    mutationFn: getDriveAuthorizeUrl,
    onSuccess: (url) => window.location.assign(url),
  });
}

export function useDisconnectDrive() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: disconnectDrive, onSuccess: () => invalidate(qc) });
}

export function useSyncDrive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: syncDrive,
    onSuccess: () => invalidate(qc),
    onError: (error) => onGrantLost(qc, error),
  });
}

export function usePickDriveFolder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: pickDriveFolder,
    onSuccess: () => invalidate(qc),
    onError: (error) => onGrantLost(qc, error),
  });
}
