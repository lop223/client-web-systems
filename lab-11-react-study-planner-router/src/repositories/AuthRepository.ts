import { httpClient } from '../api/httpClient';
import type { ApiAuthLoginResponse, ApiAuthUser } from '../types/api';
import type { AuthSession, AuthUser, LoginCredentials } from '../types/auth';

const toAuthUser = (apiUser: ApiAuthUser): AuthUser => ({
  id: apiUser.id,
  username: apiUser.username,
  email: apiUser.email,
  firstName: apiUser.firstName,
  lastName: apiUser.lastName,
  image: apiUser.image,
});

export interface AuthRepository {
  login(credentials: LoginCredentials, signal?: AbortSignal): Promise<AuthSession>;
  getMe(accessToken?: string, signal?: AbortSignal): Promise<AuthUser>;
}

export const authRepository: AuthRepository = {
  async login(credentials: LoginCredentials, signal?: AbortSignal): Promise<AuthSession> {
    const response = await httpClient.post<ApiAuthLoginResponse>(
      '/auth/login',
      {
        username: credentials.username,
        password: credentials.password,
      },
      { signal }
    );

    return {
      user: toAuthUser(response),
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
    };
  },

  async getMe(accessToken?: string, signal?: AbortSignal): Promise<AuthUser> {
    const response = await httpClient.get<ApiAuthUser>('/auth/me', {
      signal,
      requiresAuth: true,
      ...(accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : {}),
    });

    return toAuthUser(response);
  },
};
