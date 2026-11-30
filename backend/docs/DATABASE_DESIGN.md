# PetConnect – Database Design Document

> **Database:** PostgreSQL (Neon Cloud)  
> **ORM:** Prisma ORM  
> **Primary Keys:** UUID (`@id @default(uuid())`)

---

## 1. Enum Definitions

```prisma
enum UserRole {
  ADOPTER
  PROVIDER
  ADMIN
}

enum AccountStatus {
  ACTIVE
  SUSPENDED
}

enum ProviderType {
  SHELTER
  INDIVIDUAL
}

enum PetType {
  DOG
  CAT
}

enum PetGender {
  MALE
  FEMALE
  UNKNOWN
}

enum PetSize {
  SMALL
  MEDIUM
  LARGE
}

enum EnergyLevel {
  LOW
  MEDIUM
  HIGH
}

enum GroomingLevel {
  LOW
  MEDIUM
  HIGH
}

enum ExperienceLevel {
  BEGINNER
  INTERMEDIATE
  EXPERIENCED
}

enum CompatibilityFlag {
  YES
  NO
  UNKNOWN
}

enum HealthCondition {
  GOOD
  SPECIAL_NEEDS
  TREATMENT_ONGOING
  UNKNOWN
}

enum PetAdoptionStatus {
  AVAILABLE
  RESERVED
  ADOPTED
  ARCHIVED
}

enum AgeRangePreference {
  ANY
  PUPPY_KITTEN
  YOUNG
  ADULT
  SENIOR
}

enum HomeType {
  APARTMENT
  HOUSE_WITH_GARDEN
}

enum ApplicationStatus {
  PENDING
  UNDER_REVIEW
  APPROVED
  REJECTED
  CANCELLED
  COMPLETED
}

enum ReportStatus {
  OPEN
  RESOLVED
  DISMISSED
}
```

---

## 2. Entity & Field Specifications

### 2.1 `User`
| Field | Type | Constraints / Default | Notes |
|---|---|---|---|
| `id` | `String` (UUID) | `@id @default(uuid())` | Primary key |
| `fullName` | `String` | Required | Maps to frontend `name` |
| `email` | `String` | `@unique` | Indexed for login |
| `passwordHash` | `String` | Required | Never returned in API responses |
| `phone` | `String?` | Nullable | Optional contact number |
| `location` | `String?` | Nullable | City / district |
| `bio` | `String?` | Nullable | Matches frontend `ProfilePage` |
| `role` | `UserRole` | `@default(ADOPTER)` | `ADMIN` only via seed |
| `accountStatus` | `AccountStatus` | `@default(ACTIVE)` | Used for suspension |
| `createdAt` | `DateTime` | `@default(now())` | |
| `updatedAt` | `DateTime` | `@updatedAt` | |

### 2.2 `ProviderProfile` (1:1 with `User`)
| Field | Type | Constraints / Default | Notes |
|---|---|---|---|
| `id` | `String` (UUID) | `@id @default(uuid())` | Primary key |
| `userId` | `String` (UUID) | `@unique`, FK → `User.id` (`onDelete: Cascade`) | |
| `providerType` | `ProviderType` | `@default(INDIVIDUAL)` | `SHELTER` or `INDIVIDUAL` |
| `organizationName` | `String?` | Nullable | Shelter/rescue name |
| `description` | `String?` | Nullable | |
| `contactNumber` | `String?` | Nullable | Public shelter contact |
| `address` | `String?` | Nullable | |
| `district` | `String?` | Nullable | |
| `createdAt` | `DateTime` | `@default(now())` | |
| `updatedAt` | `DateTime` | `@updatedAt` | |

### 2.3 `Pet` (Many:1 with `ProviderProfile`)
| Field | Type | Constraints / Default | Notes |
|---|---|---|---|
| `id` | `String` (UUID) | `@id @default(uuid())` | Primary key |
| `providerId` | `String` (UUID) | FK → `ProviderProfile.id`, Indexed | Owner provider |
| `externalDatasetId` | `String?` | `@unique` | Populated only by CSV import (`PetID`) |
| `isDemoRecord` | `Boolean` | `@default(false)` | Distinguishes synthetic CSV pets from real listings |
| `name` | `String` | Required | |
| `petType` | `PetType` | Indexed | `DOG \| CAT` |
| `breed` | `String` | Required | |
| `ageMonths` | `Int` | Required | |
| `gender` | `PetGender` | `@default(UNKNOWN)` | |
| `color` | `String` | Required | |
| `size` | `PetSize` | Indexed | `SMALL \| MEDIUM \| LARGE` |
| `weightKg` | `Float` | Required | |
| `vaccinated` | `CompatibilityFlag` | `@default(UNKNOWN)` | Never assumed `YES` |
| `healthCondition` | `HealthCondition` | `@default(UNKNOWN)` | |
| `timeInShelterDays` | `Int` | `@default(0)` | |
| `adoptionFee` | `Decimal(10, 2)` | `@default(0)` | Monetary decimal |
| `previousOwner` | `CompatibilityFlag` | `@default(UNKNOWN)` | Preserves unknown history |
| `energyLevel` | `EnergyLevel` | Indexed | |
| `temperament` | `String[]` | `@default([])` | PostgreSQL text array |
| `apartmentFriendly` | `CompatibilityFlag` | `@default(UNKNOWN)` | |
| `goodWithChildren` | `CompatibilityFlag` | `@default(UNKNOWN)` | |
| `goodWithOtherPets` | `CompatibilityFlag` | `@default(UNKNOWN)` | |
| `experienceRequired` | `ExperienceLevel` | `@default(BEGINNER)` | |
| `dailyExerciseHours` | `Float` | `@default(1.0)` | |
| `groomingLevel` | `GroomingLevel` | `@default(LOW)` | |
| `trainingRequired` | `CompatibilityFlag` | `@default(UNKNOWN)` | |
| `description` | `String` | Required | |
| `district` | `String?` | Nullable | |
| `location` | `String` | Indexed | |
| `adoptionStatus` | `PetAdoptionStatus` | `@default(AVAILABLE)`, Indexed | `AVAILABLE \| RESERVED \| ADOPTED \| ARCHIVED` |
| `createdAt` | `DateTime` | `@default(now())` | |
| `updatedAt` | `DateTime` | `@updatedAt` | |

### 2.4 `PetImage` (Many:1 with `Pet`)
- `id` (UUID PK), `petId` (FK → `Pet.id`, `onDelete: Cascade`), `imageUrl` (String), `publicId` (String?, Cloudinary public ID), `isPrimary` (Boolean `@default(false)`), `createdAt`.

### 2.5 `AdopterProfile` (1:1 with `User`)
- `id` (UUID PK), `userId` (`@unique`, FK → `User.id`, `onDelete: Cascade`)
- `preferredPetType` (`PetType?` — `null` represents `ANY`), `preferredAgeRange` (`AgeRangePreference @default(ANY)`), `preferredSize` (`PetSize?` — `null` represents `ANY`), `homeType` (`HomeType`), `preferredEnergyLevel` (`EnergyLevel`), `experienceLevel` (`ExperienceLevel`), `hasChildren` (`Boolean`), `hasOtherPets` (`Boolean`), `dailyAvailableHours` (`Float`), `preferredGroomingLevel` (`GroomingLevel`), `createdAt`, `updatedAt`.

### 2.6 `Favorite` (Join Entity: `User` ↔ `Pet`)
- `id` (UUID PK), `userId` (FK → `User.id`, `onDelete: Cascade`), `petId` (FK → `Pet.id`, `onDelete: Cascade`), `createdAt`.
- **Unique Constraint:** `@@unique([userId, petId])` prevents duplicate favorites.

### 2.7 `AdoptionApplication` (Many:1 with `Pet` & `User`)
- `id` (UUID PK), `petId` (FK → `Pet.id`), `adopterId` (FK → `User.id`), `reasonForAdoption` (`String`), `petCareExperience` (`String`), `livingEnvironment` (`HomeType`), `hasChildren` (`Boolean`), `hasOtherPets` (`Boolean`), `contactNumber` (`String`), `location` (`String`), `status` (`ApplicationStatus @default(PENDING)`), `providerNotes` (`String?`), `submittedAt` (`@default(now())`), `reviewedAt` (`DateTime?`), `completedAt` (`DateTime?`), `updatedAt`.
- **Indexes:** `@@index([petId, status])`, `@@index([adopterId, status])`.

### 2.8 `AdoptionStatusHistory` (Many:1 with `AdoptionApplication`)
- `id` (UUID PK), `applicationId` (FK → `AdoptionApplication.id`, `onDelete: Cascade`), `previousStatus` (`ApplicationStatus?`), `newStatus` (`ApplicationStatus`), `changedBy` (UUID FK → `User.id`), `notes` (`String?`), `createdAt`.

### 2.9 `Report` (Many:1 with `User` & `Pet`)
- `id` (UUID PK), `reporterId` (FK → `User.id`), `petId` (FK → `Pet.id`), `reason` (`String`), `description` (`String`), `status` (`ReportStatus @default(OPEN)`), `createdAt`, `resolvedAt` (`DateTime?`).

---

## 3. Mermaid ER Diagram

```mermaid
erDiagram
    User ||--o| ProviderProfile : "has (if PROVIDER)"
    User ||--o| AdopterProfile : "has (if ADOPTER)"
    User ||--o{ Favorite : "saves"
    User ||--o{ AdoptionApplication : "submits"
    User ||--o{ Report : "files"
    ProviderProfile ||--o{ Pet : "owns"
    Pet ||--o{ PetImage : "has"
    Pet ||--o{ Favorite : "saved in"
    Pet ||--o{ AdoptionApplication : "receives"
    Pet ||--o{ Report : "reported in"
    AdoptionApplication ||--o{ AdoptionStatusHistory : "tracks"
```

---

## 4. Dataset Import Strategy (`scripts/import-pets.ts`)

1. **Validation:** Verify required CSV headers (`PetID`, `PetType`, `Breed`, `AgeMonths`, `Color`, `Size`, `WeightKg`, `Vaccinated`, `HealthCondition`, `TimeInShelterDays`, `AdoptionFee`, `PreviousOwner`, plus extended attributes).
2. **Filtering & Sanity Checks:**
   - Only import `DOG` and `CAT` records for MVP.
   - Reject rows with negative `AgeMonths`, `WeightKg <= 0`, or `AdoptionFee < 0`.
   - Map missing/empty boolean/tri-state fields strictly to `UNKNOWN` (never `YES`).
3. **Deduplication & Provenance:**
   - Upsert using `externalDatasetId = PetID` so re-running the script never duplicates rows.
   - Set `isDemoRecord = true` and assign to the seeded demo shelter provider (`provider@petconnect.lk`).
   - **Exclude `AdoptionLikelihood`** from storage/recommendation logic—it is not used as a feature.
4. **Post-Import Source of Truth:** PostgreSQL is the sole source of truth once seeded; new provider listings go straight to PostgreSQL and are immediately visible to recommendations.

---

## 5. Adoption Workflow & Transaction Strategy

### Valid Status Transitions
- `PENDING` → `UNDER_REVIEW`, `APPROVED`, `REJECTED`, `CANCELLED`
- `UNDER_REVIEW` → `APPROVED`, `REJECTED`, `CANCELLED`
- `APPROVED` → `COMPLETED`, `CANCELLED`
- Terminal states (`REJECTED`, `CANCELLED`, `COMPLETED`) cannot transition further.

### Transactional Rules (`prisma.$transaction`)
1. **Approve (`APPROVED`):**
   - Lock/check pet `adoptionStatus === 'AVAILABLE'` (throw `409 Conflict` if already `RESERVED`/`ADOPTED`).
   - Verify no other `APPROVED` application exists for the pet.
   - Update application → `APPROVED`, set `reviewedAt`, update pet → `RESERVED`, insert `AdoptionStatusHistory`.
2. **Complete (`COMPLETED`):**
   - Verify application is `APPROVED`.
   - Update application → `COMPLETED` (`completedAt = now`), update pet → `ADOPTED`, auto-reject all other `PENDING`/`UNDER_REVIEW` applications for that pet (`status = 'REJECTED'`, `providerNotes = 'Pet has been adopted by another applicant'`), and log `AdoptionStatusHistory` entries.
3. **Cancel (`CANCELLED`):**
   - If cancelling an `APPROVED` application, atomically release the pet back to `AVAILABLE` (provided it is currently `RESERVED`).
