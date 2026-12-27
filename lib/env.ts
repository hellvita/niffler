function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Required environment variable "${name}" is not set`);
  return value;
}

export const env = {
  get INTERNAL_API_URL() {
    return requireEnv('INTERNAL_API_URL');
  },
  get GOOGLE_DRIVE_CLIENT_ID() {
    return process.env.NEXT_PUBLIC_GOOGLE_DRIVE_CLIENT_ID ?? '';
  },
  get GOOGLE_DRIVE_API_KEY() {
    return process.env.NEXT_PUBLIC_GOOGLE_DRIVE_API_KEY ?? '';
  },
  get GOOGLE_CLOUD_PROJECT_NUMBER() {
    return process.env.NEXT_PUBLIC_GOOGLE_CLOUD_PROJECT_NUMBER ?? '';
  },
};

export function isDriveConfigured(): boolean {
  return Boolean(
    env.GOOGLE_DRIVE_CLIENT_ID && env.GOOGLE_DRIVE_API_KEY && env.GOOGLE_CLOUD_PROJECT_NUMBER
  );
}
