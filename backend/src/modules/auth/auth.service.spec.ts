import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '@/prisma/prisma.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  const mockPrisma = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };
  const mockJwt = {
    signAsync: jest.fn().mockResolvedValue('mock-jwt-token'),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: JwtService, useValue: mockJwt },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  it('rejects duplicate email registration', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({ id: 'u1', email: 'test@petconnect.lk' });
    await expect(
      service.register({
        fullName: 'Test User',
        email: 'test@petconnect.lk',
        password: 'password123',
        role: 'ADOPTER',
      })
    ).rejects.toThrow(ConflictException);
  });

  it('rejects invalid login credentials', async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);
    await expect(
      service.login({ email: 'missing@petconnect.lk', password: 'password123' })
    ).rejects.toThrow(UnauthorizedException);
  });

  it('returns user and token on valid login', async () => {
    const hash = await bcrypt.hash('demo1234', 10);
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'u1',
      email: 'adopter@petconnect.lk',
      passwordHash: hash,
      role: 'ADOPTER',
      accountStatus: 'ACTIVE',
      fullName: 'Amaya',
    });

    const res = await service.login({ email: 'adopter@petconnect.lk', password: 'demo1234' });
    expect(res.accessToken).toBe('mock-jwt-token');
    expect((res.user as Record<string, unknown>).passwordHash).toBeUndefined();
  });
});
