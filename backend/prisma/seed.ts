import { PrismaClient, UserRole, ProviderType } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('demo1234', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@petconnect.lk' },
    update: {},
    create: {
      fullName: 'Nadia Fernando',
      email: 'admin@petconnect.lk',
      passwordHash,
      phone: '+94 77 999 0001',
      location: 'Colombo',
      bio: 'Platform Administrator & Welfare Moderator',
      role: UserRole.ADMIN,
    },
  });

  const adopter = await prisma.user.upsert({
    where: { email: 'adopter@petconnect.lk' },
    update: {},
    create: {
      fullName: 'Amaya Perera',
      email: 'adopter@petconnect.lk',
      passwordHash,
      phone: '+94 77 456 7890',
      location: 'Colombo',
      bio: 'Software engineer living in a pet-friendly apartment.',
      role: UserRole.ADOPTER,
    },
  });

  const providerUser = await prisma.user.upsert({
    where: { email: 'provider@petconnect.lk' },
    update: {},
    create: {
      fullName: 'Paws & Haven Shelter',
      email: 'provider@petconnect.lk',
      passwordHash,
      phone: '+94 11 268 4455',
      location: 'Colombo',
      bio: 'Non-profit animal rescue and adoption center caring for rescued dogs and cats.',
      role: UserRole.PROVIDER,
      providerProfile: {
        create: {
          providerType: ProviderType.SHELTER,
          organizationName: 'Paws & Haven Animal Shelter',
          description: 'Verified shelter in Colombo.',
          contactNumber: '+94 11 268 4455',
          district: 'Colombo',
        },
      },
    },
    include: { providerProfile: true },
  });

  if (providerUser.providerProfile) {
    const existingCount = await prisma.pet.count({
      where: { providerId: providerUser.providerProfile.id },
    });

    if (existingCount === 0) {
      await prisma.pet.create({
        data: {
          providerId: providerUser.providerProfile.id,
          name: 'Charlie',
          petType: 'DOG',
          breed: 'Mixed Breed',
          ageMonths: 6,
          gender: 'MALE',
          color: 'Golden Tan & White',
          size: 'MEDIUM',
          weightKg: 11.5,
          vaccinated: 'YES',
          healthCondition: 'GOOD',
          timeInShelterDays: 34,
          adoptionFee: 3500,
          previousOwner: 'NO',
          energyLevel: 'MEDIUM',
          temperament: ['Friendly', 'Playful', 'Curious'],
          apartmentFriendly: 'YES',
          goodWithChildren: 'YES',
          goodWithOtherPets: 'YES',
          experienceRequired: 'BEGINNER',
          dailyExerciseHours: 1.5,
          groomingLevel: 'LOW',
          trainingRequired: 'YES',
          description:
            'Charlie is an affectionate young pup who loves morning walks and learning basic commands.',
          location: 'Colombo',
          district: 'Colombo',
          images: {
            create: [
              {
                imageUrl:
                  'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80',
                isPrimary: true,
              },
            ],
          },
        },
      });

      await prisma.pet.create({
        data: {
          providerId: providerUser.providerProfile.id,
          name: 'Luna',
          petType: 'CAT',
          breed: 'Domestic Shorthair',
          ageMonths: 24,
          gender: 'FEMALE',
          color: 'Grey Tabby & White',
          size: 'SMALL',
          weightKg: 3.8,
          vaccinated: 'YES',
          healthCondition: 'GOOD',
          timeInShelterDays: 42,
          adoptionFee: 5000,
          previousOwner: 'YES',
          energyLevel: 'LOW',
          temperament: ['Gentle', 'Affectionate', 'Calm'],
          apartmentFriendly: 'YES',
          goodWithChildren: 'YES',
          goodWithOtherPets: 'UNKNOWN',
          experienceRequired: 'BEGINNER',
          dailyExerciseHours: 1.0,
          groomingLevel: 'LOW',
          trainingRequired: 'NO',
          description:
            'Luna is a gentle, affectionate, and playful cat who enjoys calm indoor environments.',
          location: 'Colombo',
          district: 'Colombo',
          images: {
            create: [
              {
                imageUrl:
                  'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=900&q=80',
                isPrimary: true,
              },
            ],
          },
        },
      });
    }
  }

  console.log('Seeded:', { admin: admin.email, adopter: adopter.email, provider: providerUser.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
