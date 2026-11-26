import type { AuthSession, AuthUser } from '../types/auth';

const STORAGE_KEY = 'study_planner_auth_session';

let memorySession: AuthSession | null = null;

const getStorage = (): Storage | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

export const readAuthSession = (): AuthSession | null => {
  if (memorySession) {
    return memorySession;
  }

  const storage = getStorage();
  if (!storage) {
    return null;
  }

  const raw = storage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.accessToken === 'string' && parsed.user) {
      memorySession = {
        user: parsed.user,
        accessToken: parsed.accessToken,
        refreshToken: parsed.refreshToken,
      };
      return memorySession;
    }
  } catch {
    storage.removeItem(STORAGE_KEY);
  }

  return null;
};

export const saveAuthSession = (session: AuthSession): void => {
  memorySession = session;
  const storage = getStorage();
  storage?.setItem(STORAGE_KEY, JSON.stringify(session));
};

export const clearAuthSession = (): void => {
  memorySession = null;
  const storage = getStorage();
  storage?.removeItem(STORAGE_KEY);
};

export const getAccesToken = (): string | null => readAuthSession()?.accessToken || null;

export const getStoredUser = (): AuthUser | null => readAuthSession()?.user || null;

export const hasActiveSession = (): boolean => Boolean(getAccesToken());
