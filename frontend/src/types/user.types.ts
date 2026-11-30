export type UserRole = 'ADOPTER' | 'PROVIDER' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'SUSPENDED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  phone?: string;
  location?: string;
  avatarUrl?: string;
  bio?: string;
  organizationName?: string;
  createdAt: string;
}

export interface AuthSession {
  user: User;
  accessToken: string;
}
