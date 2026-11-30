# PetConnect – Backend Architecture Document

> **Document Status:** Draft for Approval  
> **Backend Root:** `backend/`  
> **Architecture Pattern:** Modular Monolith (NestJS + Prisma + PostgreSQL)

---

## 1. System Architecture Overview

PetConnect uses a **three-tier architecture** where the React frontend communicates exclusively with the NestJS backend (`/api/v1`). NestJS owns authentication, authorization, business workflows, PostgreSQL persistence, Cloudinary image uploads, and acts as the sole gateway to the future Python FastAPI ML recommendation service.

```mermaid
flowchart LR
    FE["React + Vite Frontend"] -->|"REST / JWT (/api/v1)"| API["NestJS Modular Monolith"]
    API -->|"Prisma ORM"| DB[("Neon PostgreSQL")]
    API -->|"Multer + SDK"| CLD["Cloudinary (Pet Images)"]
    API -->|"Internal HTTP + API Key (Future)"| ML["Python FastAPI + Scikit-learn"]
```

---

## 2. Modular Monolith Architecture & Folder Structure

```text
backend/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── datasets/
│   └── pets.csv
├── scripts/
│   └── import-pets.ts
├── src/
│   ├── common/
│   │   ├── decorators/              # @Roles(), @CurrentUser()
│   │   ├── guards/                  # JwtAuthGuard, RolesGuard
│   │   ├── filters/                 # HttpExceptionFilter
│   │   ├── pipes/                   # ValidationPipe config
│   │   ├── dto/                     # PaginationQueryDto, PaginatedResponseDto
│   │   └── enums/                   # Shared TS/Prisma enums
│   ├── config/
│   │   ├── app.config.ts
│   │   ├── jwt.config.ts
│   │   └── cloudinary.config.ts
│   ├── prisma/
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   ├── integrations/
│   │   ├── cloudinary/              # CloudinaryService
│   │   └── ml/                      # MlClientService (HTTP + timeout + fallback)
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── providers/
│   │   ├── pets/
│   │   ├── uploads/
│   │   ├── adopter-profiles/
│   │   ├── favorites/
│   │   ├── adoptions/
│   │   ├── recommendations/
│   │   ├── admin/
│   │   ├── reports/
│   │   └── health/
│   ├── app.module.ts
│   └── main.ts
├── test/
│   ├── auth.e2e-spec.ts
│   ├── pets.e2e-spec.ts
│   └── adoptions.e2e-spec.ts
├── .env.example
├── .gitignore
├── nest-cli.json
├── package.json
├── tsconfig.json
└── README.md
```

---

## 3. Layer Responsibilities

1. **Controller Layer (`*.controller.ts`):** Parses route params, query DTOs, and body DTOs; applies `@UseGuards()` and `@Roles()`; delegates to services; returns HTTP responses. Zero business logic or Prisma calls in controllers.
2. **DTO & Validation Layer (`dto/*.dto.ts`):** `class-validator` and `class-transformer` enforce strict input shapes. Global `ValidationPipe` strips unknown fields (`whitelist: true`) and rejects unexpected properties (`forbidNonWhitelisted: true`).
3. **Service Layer (`*.service.ts`):** Owns business rules, resource ownership checks, state transitions, and Prisma transactions.
4. **Data Access Layer (`PrismaService`):** Used directly by feature services (no redundant generic repository wrappers).
5. **Integration Layer (`src/integrations/`):** Encapsulates external I/O (Cloudinary SDK, FastAPI ML HTTP client).

---

## 4. Module Dependency Graph

```mermaid
flowchart TD
    APP["AppModule"] --> CFG["ConfigModule (Global)"]
    APP --> PRISMA["PrismaModule (Global)"]
    APP --> AUTH["AuthModule"]
    APP --> USERS["UsersModule"]
    APP --> PROV["ProvidersModule"]
    APP --> PETS["PetsModule"]
    APP --> UPL["UploadsModule"]
    APP --> ADP["AdopterProfilesModule"]
    APP --> FAV["FavoritesModule"]
    APP --> ADOPT["AdoptionsModule"]
    APP --> REC["RecommendationsModule"]
    APP --> REP["ReportsModule"]
    APP --> ADM["AdminModule"]
    APP --> HLT["HealthModule"]

    PETS --> UPL
    ADOPT --> PETS
    REC --> PETS
    ADM --> USERS
    ADM --> PETS
    ADM --> ADOPT
    ADM --> REP
```

---

## 5. Authentication & Authorization Flow

### Authentication (Stateless JWT for MVP)
1. **Register (`POST /api/v1/auth/register`):** Validates email uniqueness, restricts role to `ADOPTER` or `PROVIDER` (rejects `ADMIN`), hashes password with `bcrypt` (10 rounds), creates `User` (and empty `ProviderProfile` if `PROVIDER`), returns `{ user, accessToken }`.
2. **Login (`POST /api/v1/auth/login`):** Verifies email + bcrypt hash + `accountStatus === 'ACTIVE'`, signs JWT (`sub`, `email`, `role`) with `JWT_EXPIRES_IN=7d`, returns `{ user, accessToken }`.
3. **MVP Session Strategy:** The frontend stores `accessToken` in `localStorage` and sends `Authorization: Bearer <token>`. Logout clears client token. Refresh tokens / server-side token revocation are deferred post-MVP to keep the architecture lean.

### Authorization (RBAC + Ownership)
- `JwtAuthGuard` validates the Bearer JWT and attaches `req.user`.
- `RolesGuard` checks `@Roles(...)` metadata against `req.user.role`.
- **Service-Level Ownership:** Every mutation (`updatePet`, `deletePet`, `reviewApplication`, `cancelApplication`) verifies `resource.providerId === currentUser.providerProfile.id` or `application.adopterId === currentUser.id`, throwing `ForbiddenException` (`403`) on mismatch.

---

## 6. Request Lifecycle

```mermaid
sequenceDiagram
    participant C as Client
    participant G as Guards (JWT + Roles)
    participant P as ValidationPipe
    participant CTRL as Controller
    participant SVC as Service
    participant DB as Prisma / PostgreSQL

    C->>G: HTTP Request + Bearer JWT
    G-->>C: 401 / 403 if invalid
    G->>P: Validated User
    P-->>C: 400 Bad Request if DTO invalid
    P->>CTRL: Clean DTO
    CTRL->>SVC: Execute Business Logic
    SVC->>DB: Query / $transaction
    DB-->>SVC: Result
    SVC-->>CTRL: Domain Response
    CTRL-->>C: 200 / 201 JSON
```

---

## 7. Image Storage Integration (Cloudinary)

- `POST /api/v1/pets/:id/images` uses `FilesInterceptor('images', 5)` with Multer memory storage.
- Validates MIME types (`image/jpeg`, `image/png`, `image/webp`) and max file size (`5 MB`).
- Verifies pet ownership before uploading to Cloudinary folder `petconnect/pets/{petId}`.
- Saves `imageUrl` (`secure_url`) and `publicId` in `PetImage`.
- `DELETE /api/v1/pets/:id/images/:imageId` deletes from Cloudinary first (or logs warning if already missing) and removes the `PetImage` row.

---

## 8. Error Handling Strategy

A global `HttpExceptionFilter` normalizes all errors into a consistent JSON structure compatible with Axios error handling in the frontend:

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "details": ["email must be an email"],
  "timestamp": "2026-11-30T10:00:00.000Z",
  "path": "/api/v1/auth/register"
}
```

- Prisma known errors (`P2002` unique violation → `409 Conflict`, `P2025` record not found → `404 Not Found`) are mapped cleanly without leaking SQL or stack traces.

---

## 9. Environment Configuration (`.env.example`)

```env
PORT=3000
NODE_ENV=development

DATABASE_URL="postgresql://user:password@ep-example.neon.tech/petconnect?sslmode=require"

JWT_SECRET="replace-with-strong-32-char-secret"
JWT_EXPIRES_IN="7d"

FRONTEND_URL="http://localhost:5173"

CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""

ML_SERVICE_URL="http://localhost:8000"
ML_SERVICE_ENABLED="false"
ML_REQUEST_TIMEOUT_MS="5000"
ML_SERVICE_API_KEY=""
```

---

## 10. Future ML Service Integration

- `RecommendationsService` always queries PostgreSQL for `AVAILABLE` pets and applies mandatory eligibility filters first.
- If `ML_SERVICE_ENABLED=true`, `MlClientService` sends sanitized pet attributes + user preferences to `POST ${ML_SERVICE_URL}/predict` with header `X-API-Key: ${ML_SERVICE_API_KEY}` and timeout `ML_REQUEST_TIMEOUT_MS`.
- On any timeout, network error, or `ML_SERVICE_ENABLED=false`, `RecommendationsService` seamlessly falls back to `RuleBasedRecommendationStrategy` and returns `source: "rule-based-fallback"` vs `"ml-service"`.
