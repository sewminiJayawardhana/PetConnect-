import type { User, UserStatus } from '@/types/user.types';
import { api, delay, USE_MOCK } from './api';
import { getStoredUsers, saveStoredUsers } from './auth.service';

export const userService = {
  async getAllUsers(): Promise<User[]> {
    if (!USE_MOCK) {
      const { data } = await api.get<User[]>('/admin/users');
      return data;
    }
    await delay(180);
    return getStoredUsers();
  },

  async updateUserStatus(userId: string, status: UserStatus): Promise<User> {
    if (!USE_MOCK) {
      const { data } = await api.patch<User>(`/admin/users/${userId}/status`, { status });
      return data;
    }
    await delay(180);
    let updated: User | undefined;
    const next = getStoredUsers().map((u) => {
      if (u.id !== userId) return u;
      updated = { ...u, status };
      return updated;
    });
    saveStoredUsers(next);
    if (!updated) throw new Error('User not found');
    return updated;
  },

  async updateProfile(userId: string, patch: Partial<User>): Promise<User> {
    if (!USE_MOCK) {
      const { data } = await api.patch<User>('/users/me', patch);
      return data;
    }
    await delay(200);
    let updated: User | undefined;
    const next = getStoredUsers().map((u) => {
      if (u.id !== userId) return u;
      updated = { ...u, ...patch };
      return updated;
    });
    saveStoredUsers(next);
    if (!updated) throw new Error('User not found');
    return updated;
  },
};
