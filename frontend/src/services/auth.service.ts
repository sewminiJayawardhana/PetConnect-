import { mockUsers } from '@/data/mockUsers';
import type { LoginFormValues, RegisterFormValues } from '@/schemas/auth.schema';
import type { AuthSession, User } from '@/types/user.types';
import { api, delay, USE_MOCK } from './api';

const USERS_STORAGE_KEY = 'petconnect_mock_users';

export function normalizeUser(raw: Record<string, unknown>): User {
  const providerProfile = raw.providerProfile as Record<string, unknown> | undefined;
  return {
    id: String(raw.id ?? ''),
    name: String(raw.name ?? raw.fullName ?? 'User'),
    email: String(raw.email ?? ''),
    role: (raw.role as User['role']) ?? 'ADOPTER',
    status: (raw.status ?? raw.accountStatus ?? 'ACTIVE') as User['status'],
    phone: raw.phone ? String(raw.phone) : undefined,
    location: raw.location ? String(raw.location) : undefined,
    bio: raw.bio ? String(raw.bio) : undefined,
    organizationName:
      (raw.organizationName as string | undefined) ??
      (providerProfile?.organizationName as string | undefined),
    createdAt: String(raw.createdAt ?? new Date().toISOString()),
  };
}

export function getStoredUsers(): User[] {
  const raw = localStorage.getItem(USERS_STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(mockUsers));
    return mockUsers;
  }
  return JSON.parse(raw) as User[];
}

export function saveStoredUsers(users: User[]) {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

export const authService = {
  async login(values: LoginFormValues): Promise<AuthSession> {
    if (!USE_MOCK) {
      const { data } = await api.post<{ user: Record<string, unknown>; accessToken: string }>(
        '/auth/login',
        values
      );
      return {
        user: normalizeUser(data.user),
        accessToken: data.accessToken,
      };
    }
    await delay(250);
    const users = getStoredUsers();
    const found = users.find((u) => u.email.toLowerCase() === values.email.toLowerCase());
    if (!found) {
      throw new Error('Invalid email or password. Try one of the demo accounts below.');
    }
    if (found.status === 'SUSPENDED') {
      throw new Error('Your account has been suspended. Please contact support.');
    }
    return {
      user: found,
      accessToken: `mock-jwt-${found.id}-${Date.now()}`,
    };
  },

  async register(values: RegisterFormValues): Promise<AuthSession> {
    if (!USE_MOCK) {
      const { data } = await api.post<{ user: Record<string, unknown>; accessToken: string }>(
        '/auth/register',
        {
          fullName: values.name,
          email: values.email,
          password: values.password,
          role: values.role,
          location: values.location,
        }
      );
      return {
        user: normalizeUser(data.user),
        accessToken: data.accessToken,
      };
    }
    await delay(300);
    const users = getStoredUsers();
    if (users.some((u) => u.email.toLowerCase() === values.email.toLowerCase())) {
      throw new Error('An account with this email already exists.');
    }
    const newUser: User = {
      id: `user-${Date.now()}`,
      name: values.name,
      email: values.email,
      role: values.role,
      status: 'ACTIVE',
      location: values.location,
      createdAt: new Date().toISOString(),
    };
    saveStoredUsers([newUser, ...users]);
    return {
      user: newUser,
      accessToken: `mock-jwt-${newUser.id}-${Date.now()}`,
    };
  },
};
