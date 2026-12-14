import type { AuthUser } from '@/types/report';

/** Masa berlaku sesi login: 30 menit sejak login berhasil. */
export const AUTH_SESSION_TTL_MINUTES = 30;
export const AUTH_SESSION_TTL_MS = AUTH_SESSION_TTL_MINUTES * 60 * 1000;

export const SESSION_STORAGE_KEY = 'gbb_auth_session_v1';
export const LOCAL_STORAGE_KEY = 'gbb_auth_remember_v1';

export interface StoredAuthSession {
  user: AuthUser;
  issuedAt: number;
  expiresAt: number;
}

function readStorageValue(key: string, persistent: boolean): string | null {
  try {
    const storage = persistent ? localStorage : sessionStorage;
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function removeStorageValue(key: string, persistent: boolean): void {
  try {
    const storage = persistent ? localStorage : sessionStorage;
    storage.removeItem(key);
  } catch {
    // Abaikan bila storage dibatasi oleh browser.
  }
}

function writeStorageValue(
  key: string,
  value: string,
  persistent: boolean,
): void {
  try {
    const storage = persistent ? localStorage : sessionStorage;
    storage.setItem(key, value);
  } catch {
    // Abaikan bila storage dibatasi oleh browser.
  }
}

export function parseAuthSession(raw: string | null): StoredAuthSession | null {
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<StoredAuthSession> | null;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.issuedAt !== 'number' ||
      typeof parsed.expiresAt !== 'number' ||
      !parsed.user ||
      typeof parsed.user.id !== 'string'
    ) {
      return null;
    }

    return {
      user: parsed.user,
      issuedAt: parsed.issuedAt,
      expiresAt: parsed.expiresAt,
    };
  } catch {
    return null;
  }
}

export function isAuthSessionExpired(session: StoredAuthSession): boolean {
  return session.expiresAt <= Date.now();
}

export function clearStoredAuthSession(): void {
  removeStorageValue(SESSION_STORAGE_KEY, false);
  removeStorageValue(LOCAL_STORAGE_KEY, true);
}

/**
 * Sesi baru selalu diberi masa berlaku tetap 30 menit. "Ingat saya" hanya
 * menentukan apakah sesi bertahan di localStorage (lintas tab/restart),
 * bukan memperpanjang masa berlaku token.
 */
export function writeStoredAuthSession(
  user: AuthUser,
  rememberMe: boolean,
): StoredAuthSession {
  const issuedAt = Date.now();
  const session: StoredAuthSession = {
    user,
    issuedAt,
    expiresAt: issuedAt + AUTH_SESSION_TTL_MS,
  };
  const serialized = JSON.stringify(session);

  writeStorageValue(SESSION_STORAGE_KEY, serialized, false);
  if (rememberMe) {
    writeStorageValue(LOCAL_STORAGE_KEY, serialized, true);
  } else {
    removeStorageValue(LOCAL_STORAGE_KEY, true);
  }

  return session;
}

/**
 * Membaca sesi aktif dan langsung membersihkan sesi kedaluwarsa maupun data
 * format lama (tanpa `expiresAt`) agar token 30 menit selalu ditegakkan.
 */
export function readStoredAuthSession(): StoredAuthSession | null {
  const fromSession = parseAuthSession(
    readStorageValue(SESSION_STORAGE_KEY, false),
  );
  const fromLocal = parseAuthSession(readStorageValue(LOCAL_STORAGE_KEY, true));
  const session = fromSession ?? fromLocal;

  if (!session || isAuthSessionExpired(session)) {
    clearStoredAuthSession();
    return null;
  }

  return session;
}
