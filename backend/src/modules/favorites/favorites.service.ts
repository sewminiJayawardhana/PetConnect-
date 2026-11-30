import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';

@Injectable()
export class FavoritesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string) {
    const favs = await this.prisma.favorite.findMany({
      where: { userId },
      include: { pet: { include: { images: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return favs.map((f) => f.pet);
  }

  async add(userId: string, petId: string) {
    const pet = await this.prisma.pet.findUnique({ where: { id: petId } });
    if (!pet) throw new NotFoundException('Pet not found');

    return this.prisma.favorite.upsert({
      where: { userId_petId: { userId, petId } },
      update: {},
      create: { userId, petId },
    });
  }

  async remove(userId: string, petId: string) {
    const existing = await this.prisma.favorite.findUnique({
      where: { userId_petId: { userId, petId } },
    });
    if (!existing) throw new NotFoundException('Favorite not found');
    await this.prisma.favorite.delete({ where: { id: existing.id } });
    return { removed: true, petId };
  }
}
