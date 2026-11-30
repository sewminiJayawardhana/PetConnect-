import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ProviderType, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '@/prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const role = dto.role === 'PROVIDER' ? UserRole.PROVIDER : UserRole.ADOPTER;

    const user = await this.prisma.user.create({
      data: {
        fullName: dto.fullName,
        email: dto.email.toLowerCase(),
        passwordHash,
        role,
        location: dto.location,
        ...(role === UserRole.PROVIDER
          ? {
              providerProfile: {
                create: {
                  providerType: ProviderType.INDIVIDUAL,
                  organizationName: dto.fullName,
                  district: dto.location,
                },
              },
            }
          : {}),
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        accountStatus: true,
        phone: true,
        location: true,
        bio: true,
        createdAt: true,
      },
    });

    const accessToken = await this.signToken(user.id, user.email, user.role);
    return { user, accessToken };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (user.accountStatus === 'SUSPENDED') {
      throw new ForbiddenException('Your account has been suspended');
    }

    const accessToken = await this.signToken(user.id, user.email, user.role);
    const { passwordHash: _, ...safeUser } = user;
    return { user: safeUser, accessToken };
  }

  async getMe(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        accountStatus: true,
        phone: true,
        location: true,
        bio: true,
        createdAt: true,
        providerProfile: true,
      },
    });
  }

  private signToken(sub: string, email: string, role: UserRole) {
    return this.jwtService.signAsync({ sub, email, role });
  }
}
