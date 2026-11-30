import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CloudinaryService } from '@/integrations/cloudinary/cloudinary.service';

@Injectable()
export class UploadsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinary: CloudinaryService
  ) {}

  async uploadPetImages(petId: string, userId: string, files: Express.Multer.File[]) {
    if (!files || files.length === 0) {
      throw new BadRequestException('At least one image file is required');
    }

    const pet = await this.prisma.pet.findUnique({
      where: { id: petId },
      include: { provider: true, images: true },
    });
    if (!pet) throw new NotFoundException('Pet not found');
    if (pet.provider.userId !== userId) {
      throw new ForbiddenException('You can only upload images for your own pets');
    }

    const uploaded = [];
    for (let i = 0; i < files.length; i++) {
      const { imageUrl, publicId } = await this.cloudinary.uploadImage(
        files[i],
        `petconnect/pets/${petId}`
      );
      const record = await this.prisma.petImage.create({
        data: {
          petId,
          imageUrl,
          publicId,
          isPrimary: pet.images.length === 0 && i === 0,
        },
      });
      uploaded.push(record);
    }

    return uploaded;
  }

  async deletePetImage(petId: string, imageId: string, userId: string) {
    const image = await this.prisma.petImage.findUnique({
      where: { id: imageId },
      include: { pet: { include: { provider: true } } },
    });
    if (!image || image.petId !== petId) {
      throw new NotFoundException('Pet image not found');
    }
    if (image.pet.provider.userId !== userId) {
      throw new ForbiddenException('You can only delete images for your own pets');
    }

    if (image.publicId) {
      await this.cloudinary.deleteImage(image.publicId);
    }
    await this.prisma.petImage.delete({ where: { id: imageId } });
    return { deleted: true, id: imageId };
  }
}
