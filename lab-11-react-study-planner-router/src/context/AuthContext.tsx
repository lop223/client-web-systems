import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { HttpError } from '../api/httpClient';
import { clearAuthSession, readAuthSession, saveAuthSession } from '../auth/authStorage';
import { authRepository } from '../repositories/AuthRepository';
import type { AuthUser, LoginCredentials } from '../types/auth';
import { AuthContext, type AuthContextValue } from './authContextDefinition';

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
}

const getInitialAuthState = (): AuthState => {
  const session = readAuthSession();

  if (!session) {
    return {
      user: null,
      accessToken: null,
    };
  }

  return {
    user: session.user,
    accessToken: session.accessToken,
  };
};

const getAuthErrorMessage = (error: unknown): string => {
  if (error instanceof HttpError) {
    if (error.status === 400 || error.status === 401) {
      return 'Невірне ім’я користувача або пароль';
    }
    return `Помилка авторизації (${error.status})`;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Не вдалося виконати вхід';
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [authState, setAuthState] = useState<AuthState>(getInitialAuthState);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authState.accessToken) {
      return;
    }

    const controller = new AbortController();

    authRepository
      .getMe(authState.accessToken, controller.signal)
      .then((user) => {
        setAuthState((prev) => {
          if (!prev.accessToken) {
            return prev;
          }

          saveAuthSession({
            user,
            accessToken: prev.accessToken,
          });

          return {
            ...prev,
            user,
          };
        });
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }

        if (err instanceof HttpError && (err.status === 401 || err.status === 403)) {
          clearAuthSession();
          setAuthState({ user: null, accessToken: null });
        }
      });

    return () => controller.abort();
  }, [authState.accessToken]);

  const login = useCallback(async (credentials: LoginCredentials): Promise<AuthUser | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const session = await authRepository.login(credentials);
      saveAuthSession(session);

      const currentUser = await authRepository.getMe(session.accessToken);
      const fullSession = {
        ...session,
        user: currentUser,
      };

      saveAuthSession(fullSession);
      setAuthState({
        user: currentUser,
        accessToken: fullSession.accessToken,
      });

      return currentUser;
    } catch (err) {
      clearAuthSession();
      setAuthState({ user: null, accessToken: null });
      setError(getAuthErrorMessage(err));
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    clearAuthSession();
    setAuthState({ user: null, accessToken: null });
    setError(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value: AuthContextValue = {
    user: authState.user,
    accessToken: authState.accessToken,
    isAuthenticated: Boolean(authState.user && authState.accessToken),
    isLoading,
    error,
    login,
    logout,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
