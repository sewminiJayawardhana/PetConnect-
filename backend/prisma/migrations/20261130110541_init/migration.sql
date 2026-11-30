-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADOPTER', 'PROVIDER', 'ADMIN');

-- CreateEnum
CREATE TYPE "AccountStatus" AS ENUM ('ACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "ProviderType" AS ENUM ('SHELTER', 'INDIVIDUAL');

-- CreateEnum
CREATE TYPE "PetType" AS ENUM ('DOG', 'CAT');

-- CreateEnum
CREATE TYPE "PetGender" AS ENUM ('MALE', 'FEMALE', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "PetSize" AS ENUM ('SMALL', 'MEDIUM', 'LARGE');

-- CreateEnum
CREATE TYPE "EnergyLevel" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- CreateEnum
CREATE TYPE "GroomingLevel" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- CreateEnum
CREATE TYPE "ExperienceLevel" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'EXPERIENCED');

-- CreateEnum
CREATE TYPE "CompatibilityFlag" AS ENUM ('YES', 'NO', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "HealthCondition" AS ENUM ('GOOD', 'SPECIAL_NEEDS', 'TREATMENT_ONGOING', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "PetAdoptionStatus" AS ENUM ('AVAILABLE', 'RESERVED', 'ADOPTED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "AgeRangePreference" AS ENUM ('ANY', 'PUPPY_KITTEN', 'YOUNG', 'ADULT', 'SENIOR');

-- CreateEnum
CREATE TYPE "HomeType" AS ENUM ('APARTMENT', 'HOUSE_WITH_GARDEN');

-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'CANCELLED', 'COMPLETED');

-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('OPEN', 'RESOLVED', 'DISMISSED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "phone" TEXT,
    "location" TEXT,
    "bio" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'ADOPTER',
    "accountStatus" "AccountStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProviderProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "providerType" "ProviderType" NOT NULL DEFAULT 'INDIVIDUAL',
    "organizationName" TEXT,
    "description" TEXT,
    "contactNumber" TEXT,
    "address" TEXT,
    "district" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProviderProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pet" (
    "id" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "externalDatasetId" TEXT,
    "isDemoRecord" BOOLEAN NOT NULL DEFAULT false,
    "name" TEXT NOT NULL,
    "petType" "PetType" NOT NULL,
    "breed" TEXT NOT NULL,
    "ageMonths" INTEGER NOT NULL,
    "gender" "PetGender" NOT NULL DEFAULT 'UNKNOWN',
    "color" TEXT NOT NULL,
    "size" "PetSize" NOT NULL,
    "weightKg" DOUBLE PRECISION NOT NULL,
    "vaccinated" "CompatibilityFlag" NOT NULL DEFAULT 'UNKNOWN',
    "healthCondition" "HealthCondition" NOT NULL DEFAULT 'UNKNOWN',
    "timeInShelterDays" INTEGER NOT NULL DEFAULT 0,
    "adoptionFee" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "previousOwner" "CompatibilityFlag" NOT NULL DEFAULT 'UNKNOWN',
    "energyLevel" "EnergyLevel" NOT NULL,
    "temperament" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "apartmentFriendly" "CompatibilityFlag" NOT NULL DEFAULT 'UNKNOWN',
    "goodWithChildren" "CompatibilityFlag" NOT NULL DEFAULT 'UNKNOWN',
    "goodWithOtherPets" "CompatibilityFlag" NOT NULL DEFAULT 'UNKNOWN',
    "experienceRequired" "ExperienceLevel" NOT NULL DEFAULT 'BEGINNER',
    "dailyExerciseHours" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "groomingLevel" "GroomingLevel" NOT NULL DEFAULT 'LOW',
    "trainingRequired" "CompatibilityFlag" NOT NULL DEFAULT 'UNKNOWN',
    "description" TEXT NOT NULL,
    "district" TEXT,
    "location" TEXT NOT NULL,
    "adoptionStatus" "PetAdoptionStatus" NOT NULL DEFAULT 'AVAILABLE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PetImage" (
    "id" TEXT NOT NULL,
    "petId" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "publicId" TEXT,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PetImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdopterProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "preferredPetType" "PetType",
    "preferredAgeRange" "AgeRangePreference" NOT NULL DEFAULT 'ANY',
    "preferredSize" "PetSize",
    "homeType" "HomeType" NOT NULL,
    "preferredEnergyLevel" "EnergyLevel" NOT NULL,
    "experienceLevel" "ExperienceLevel" NOT NULL DEFAULT 'BEGINNER',
    "hasChildren" BOOLEAN NOT NULL DEFAULT false,
    "hasOtherPets" BOOLEAN NOT NULL DEFAULT false,
    "dailyAvailableHours" DOUBLE PRECISION NOT NULL DEFAULT 1.5,
    "preferredGroomingLevel" "GroomingLevel" NOT NULL DEFAULT 'LOW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdopterProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Favorite" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "petId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Favorite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdoptionApplication" (
    "id" TEXT NOT NULL,
    "petId" TEXT NOT NULL,
    "adopterId" TEXT NOT NULL,
    "reasonForAdoption" TEXT NOT NULL,
    "petCareExperience" TEXT NOT NULL,
    "livingEnvironment" "HomeType" NOT NULL,
    "hasChildren" BOOLEAN NOT NULL DEFAULT false,
    "hasOtherPets" BOOLEAN NOT NULL DEFAULT false,
    "contactNumber" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "status" "ApplicationStatus" NOT NULL DEFAULT 'PENDING',
    "providerNotes" TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdoptionApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdoptionStatusHistory" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "previousStatus" "ApplicationStatus",
    "newStatus" "ApplicationStatus" NOT NULL,
    "changedBy" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdoptionStatusHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Report" (
    "id" TEXT NOT NULL,
    "reporterId" TEXT NOT NULL,
    "petId" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" "ReportStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "ProviderProfile_userId_key" ON "ProviderProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Pet_externalDatasetId_key" ON "Pet"("externalDatasetId");

-- CreateIndex
CREATE INDEX "Pet_providerId_idx" ON "Pet"("providerId");

-- CreateIndex
CREATE INDEX "Pet_petType_adoptionStatus_idx" ON "Pet"("petType", "adoptionStatus");

-- CreateIndex
CREATE INDEX "Pet_size_energyLevel_idx" ON "Pet"("size", "energyLevel");

-- CreateIndex
CREATE INDEX "Pet_location_idx" ON "Pet"("location");

-- CreateIndex
CREATE INDEX "PetImage_petId_idx" ON "PetImage"("petId");

-- CreateIndex
CREATE UNIQUE INDEX "AdopterProfile_userId_key" ON "AdopterProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Favorite_userId_petId_key" ON "Favorite"("userId", "petId");

-- CreateIndex
CREATE INDEX "AdoptionApplication_petId_status_idx" ON "AdoptionApplication"("petId", "status");

-- CreateIndex
CREATE INDEX "AdoptionApplication_adopterId_status_idx" ON "AdoptionApplication"("adopterId", "status");

-- CreateIndex
CREATE INDEX "AdoptionStatusHistory_applicationId_idx" ON "AdoptionStatusHistory"("applicationId");

-- CreateIndex
CREATE INDEX "Report_status_idx" ON "Report"("status");

-- CreateIndex
CREATE INDEX "Report_petId_idx" ON "Report"("petId");

-- AddForeignKey
ALTER TABLE "ProviderProfile" ADD CONSTRAINT "ProviderProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pet" ADD CONSTRAINT "Pet_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "ProviderProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PetImage" ADD CONSTRAINT "PetImage_petId_fkey" FOREIGN KEY ("petId") REFERENCES "Pet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdopterProfile" ADD CONSTRAINT "AdopterProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Favorite" ADD CONSTRAINT "Favorite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Favorite" ADD CONSTRAINT "Favorite_petId_fkey" FOREIGN KEY ("petId") REFERENCES "Pet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdoptionApplication" ADD CONSTRAINT "AdoptionApplication_petId_fkey" FOREIGN KEY ("petId") REFERENCES "Pet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdoptionApplication" ADD CONSTRAINT "AdoptionApplication_adopterId_fkey" FOREIGN KEY ("adopterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdoptionStatusHistory" ADD CONSTRAINT "AdoptionStatusHistory_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "AdoptionApplication"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdoptionStatusHistory" ADD CONSTRAINT "AdoptionStatusHistory_changedBy_fkey" FOREIGN KEY ("changedBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_petId_fkey" FOREIGN KEY ("petId") REFERENCES "Pet"("id") ON DELETE CASCADE ON UPDATE CASCADE;
