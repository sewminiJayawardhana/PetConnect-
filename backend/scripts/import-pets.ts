import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'csv-parse/sync';
import {
  CompatibilityFlag,
  EnergyLevel,
  ExperienceLevel,
  GroomingLevel,
  HealthCondition,
  PetGender,
  PetSize,
  PetType,
  PrismaClient,
} from '@prisma/client';

const prisma = new PrismaClient();

function toFlag(val: string | undefined): CompatibilityFlag {
  const norm = (val ?? '').trim().toLowerCase();
  if (norm === '1' || norm === 'yes' || norm === 'true') return CompatibilityFlag.YES;
  if (norm === '0' || norm === 'no' || norm === 'false') return CompatibilityFlag.NO;
  return CompatibilityFlag.UNKNOWN;
}

function toSize(val: string | undefined): PetSize {
  const norm = (val ?? '').trim().toUpperCase();
  if (norm === 'SMALL') return PetSize.SMALL;
  if (norm === 'LARGE') return PetSize.LARGE;
  return PetSize.MEDIUM;
}

function toEnergy(val: string | undefined): EnergyLevel {
  const norm = (val ?? '').trim().toUpperCase();
  if (norm === 'LOW') return EnergyLevel.LOW;
  if (norm === 'HIGH') return EnergyLevel.HIGH;
  return EnergyLevel.MEDIUM;
}

function toGrooming(val: string | undefined): GroomingLevel {
  const norm = (val ?? '').trim().toUpperCase();
  if (norm === 'MEDIUM') return GroomingLevel.MEDIUM;
  if (norm === 'HIGH') return GroomingLevel.HIGH;
  return GroomingLevel.LOW;
}

function toExperience(val: string | undefined): ExperienceLevel {
  const norm = (val ?? '').trim().toUpperCase();
  if (norm === 'INTERMEDIATE') return ExperienceLevel.INTERMEDIATE;
  if (norm === 'EXPERIENCED') return ExperienceLevel.EXPERIENCED;
  return ExperienceLevel.BEGINNER;
}

function toGender(val: string | undefined): PetGender {
  const norm = (val ?? '').trim().toUpperCase();
  if (norm === 'MALE') return PetGender.MALE;
  if (norm === 'FEMALE') return PetGender.FEMALE;
  return PetGender.UNKNOWN;
}

function toHealth(val: string | undefined): HealthCondition {
  const norm = (val ?? '').trim().toUpperCase();
  if (norm === 'GOOD') return HealthCondition.GOOD;
  if (norm.includes('SPECIAL')) return HealthCondition.SPECIAL_NEEDS;
  if (norm.includes('TREATMENT')) return HealthCondition.TREATMENT_ONGOING;
  return HealthCondition.UNKNOWN;
}

async function run() {
  const csvPath = path.resolve(__dirname, '../datasets/pets.csv');
  const content = fs.readFileSync(csvPath, 'utf-8');
  const rows = parse(content, { columns: true, skip_empty_lines: true }) as Record<string, string>[];

  const demoProvider = await prisma.providerProfile.findFirst();
  if (!demoProvider) {
    throw new Error('No ProviderProfile found. Run `npm run prisma:seed` first.');
  }

  let imported = 0;
  for (const row of rows) {
    const rawType = (row.PetType ?? '').trim().toUpperCase();
    if (rawType !== 'DOG' && rawType !== 'CAT') continue;

    const ageMonths = Number(row.AgeMonths);
    const weightKg = Number(row.WeightKg);
    const adoptionFee = Number(row.AdoptionFee ?? 0);
    if (!row.PetID || Number.isNaN(ageMonths) || ageMonths < 0 || Number.isNaN(weightKg) || weightKg <= 0) {
      continue;
    }

    // Note: AdoptionLikelihood is intentionally excluded from database storage and ML features.
    await prisma.pet.upsert({
      where: { externalDatasetId: row.PetID.trim() },
      update: {},
      create: {
        providerId: demoProvider.id,
        externalDatasetId: row.PetID.trim(),
        isDemoRecord: true,
        name: row.Name?.trim() || `Pet ${row.PetID}`,
        petType: rawType as PetType,
        breed: row.Breed?.trim() || 'Mixed Breed',
        ageMonths,
        gender: toGender(row.Gender),
        color: row.Color?.trim() || 'Unknown',
        size: toSize(row.Size),
        weightKg,
        vaccinated: toFlag(row.Vaccinated),
        healthCondition: toHealth(row.HealthCondition),
        timeInShelterDays: Math.max(0, Number(row.TimeInShelterDays ?? 0)),
        adoptionFee: Math.max(0, adoptionFee),
        previousOwner: toFlag(row.PreviousOwner),
        energyLevel: toEnergy(row.EnergyLevel),
        temperament: (row.Temperament ?? '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        apartmentFriendly: toFlag(row.ApartmentFriendly),
        goodWithChildren: toFlag(row.GoodWithChildren),
        goodWithOtherPets: toFlag(row.GoodWithOtherPets),
        experienceRequired: toExperience(row.ExperienceRequired),
        dailyExerciseHours: Math.max(0.5, Number(row.DailyExerciseHours ?? 1)),
        groomingLevel: toGrooming(row.GroomingLevel),
        trainingRequired: toFlag(row.TrainingRequired),
        description: `Demonstration listing imported from dataset (${row.PetID}).`,
        location: row.Location?.trim() || 'Colombo',
      },
    });
    imported++;
  }

  console.log(`CSV import complete. Processed ${imported} valid dog/cat records.`);
}

run()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
