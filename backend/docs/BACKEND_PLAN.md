# PetConnect – Backend Implementation Plan

> **Document Status:** Draft for Approval  
> **Target Timeline:** ~7–10 Days (Remaining Solo Project Window)  
> **Backend Root:** `backend/`  
> **Architecture Style:** NestJS Modular Monolith + PostgreSQL (Prisma) + Neon

---

## 1. Project Overview

**PetConnect** is an intelligent pet adoption platform connecting potential adopters with animal shelters and individual pet providers. With the React + TypeScript + Vite frontend already implemented in `frontend/` (currently running on `VITE_USE_MOCK=true`), the backend will provide a secure, production-ready REST API (`/api/v1`) backed by PostgreSQL, Prisma ORM, JWT authentication, and Cloudinary image storage.

Machine Learning is scoped strictly to **personalized pet recommendations** and will be implemented in a separate Python/FastAPI service in a later phase (Phase 12). The NestJS backend must remain **100% functional** when the ML service is disabled or unavailable by using a clean rule-based recommendation fallback.

---

## 2. Existing Frontend Analysis

An inspection of `frontend/src/` and `frontend/docs/` revealed the following actual state:

### Implemented Frontend Modules & Services
- **Auth (`AuthContext.tsx`, `auth.service.ts`):** Expects `{ user, accessToken }` from `POST /auth/login` and `POST /auth/register`, stores JWT in `localStorage` (`petconnect_token`), and sends `Authorization: Bearer <token>` via Axios interceptor (`api.ts`).
- **Pets (`pet.service.ts`, `pet.types.ts`):** Supports search, filters (`petType`, `size`, `energyLevel`, `ageGroup`, `apartmentFriendlyOnly`, `goodWithChildrenOnly`, `goodWithOtherPetsOnly`, `status`, `sortBy`), single pet lookup, provider pet list, create/update/delete, and status updates.
- **Adoptions (`adoption.service.ts`, `adoption.types.ts`):** Supports submitting applications, `GET /adoptions/me`, provider request list, single request detail, status transitions, and admin adoption/report views.
- **Recommendations (`recommendation.service.ts`, `recommendation.types.ts`):** Sends 10 lifestyle/preference inputs (`preferredPetType`, `preferredAgeRange`, `preferredSize`, `homeType`, `preferredEnergyLevel`, `previousExperience`, `hasChildren`, `hasOtherPets`, `dailyTimeAvailableHours`, `preferredGroomingLevel`) and expects `{ pet, compatibilityScore, matchingReasons }[]`.
- **Favorites (`useFavorites.ts`):** Currently stored only in `localStorage` (`petconnect_favorites_<userId>`). Needs backend `/favorites` endpoints and frontend hook wiring in Phase 10.
- **Users (`user.service.ts`):** Profile update (`PATCH /users/me`) and admin user list/status toggle.

### Identified Frontend ↔ Backend Gaps & Inconsistencies
1. **API Prefix:** `frontend/.env` has `VITE_API_BASE_URL=http://localhost:3000/api`; backend uses `/api/v1` → update `VITE_API_BASE_URL` in Phase 10.
2. **Application Status Naming:** Frontend uses `WITHDRAWN`, whereas backend spec uses `CANCELLED`. Standardize on `CANCELLED` in backend and update frontend enum/label in Phase 10.
3. **Pet Availability Status Naming:** Frontend uses `PENDING` and `UNAVAILABLE`, whereas backend spec uses `RESERVED` and `ARCHIVED`. Align to `AVAILABLE | RESERVED | ADOPTED | ARCHIVED` in Phase 10.
4. **Pet ID & Images Shape:** Frontend uses `petId` and `images: string[]`; backend `Pet` uses `id` and `PetImage[]`. Backend DTOs or frontend service adapters will map cleanly in Phase 10.
5. **User vs. Provider Profile Split:** Frontend stores `organizationName` and `bio` directly on `User`. Backend splits `User` and `ProviderProfile` (1:1).
6. **Public Report Submission:** `AdminReportsPage.tsx` exists, but `PetDetailsPage.tsx` does not yet have a "Report Listing" button/modal. Backend will provide `POST /reports`; frontend can add the button in Phase 10.

---

## 3. Backend Objectives

1. Deliver a clean, modular NestJS REST API (`/api/v1`) aligned with the existing frontend.
2. Persist all data in **Neon PostgreSQL** via **Prisma ORM** with strict relational integrity and transactions.
3. Secure all protected routes with **Passport JWT**, **Role-Based Access Control (RBAC)**, and **service-level resource ownership checks**.
4. Integrate **Cloudinary** (via Multer) for validated pet image uploads and cleanup.
5. Support CSV dataset seeding for dogs and cats without polluting real provider listings or assuming unknown health/behavior traits.
6. Provide a reliable **rule-based recommendation fallback** behind a clean integration interface for the future Python FastAPI ML service.

---

## 4. Functional & Non-Functional Requirements

### Functional Requirements
- **Auth & Users:** Registration (`ADOPTER` / `PROVIDER` only—never `ADMIN`), login, `GET /auth/me`, profile updates.
- **Providers:** Provider profile management, dashboard KPIs, owned pet listings, incoming adoption requests.
- **Pets & Uploads:** Full CRUD with ownership checks, search/filter/sort/pagination, availability status management, Cloudinary multi-image upload/delete.
- **Adopter Profiles & Favorites:** Save/update 10-field lifestyle profile, add/remove/list favorite pets without duplicates.
- **Adoptions:** Submit application, prevent duplicate active applications, prevent self-application, transactional status transitions (`PENDING` → `UNDER_REVIEW` → `APPROVED`/`REJECTED` → `COMPLETED` or `CANCELLED`), and `AdoptionStatusHistory` audit trail.
- **Recommendations:** Eligibility filtering + rule-based scoring fallback + HTTP client interface for future FastAPI ML service.
- **Admin & Reports:** Dashboard stats, user status moderation, pet listing moderation, adoption monitoring, report creation & resolution.
- **Health:** `/api/v1/health` reporting API and PostgreSQL connectivity.

### Non-Functional Requirements
- **Security:** Bcrypt password hashing (10+ salt rounds), Helmet headers, CORS restricted to `FRONTEND_URL`, `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`, Throttler rate limiting on auth/write endpoints.
- **Reliability:** Transactional updates for adoption approval/completion; graceful timeout & fallback if ML service is down.
- **Documentation:** Interactive Swagger/OpenAPI docs at `/api/docs`.
- **Code Quality:** Strict TypeScript, zero `any`, ESLint + Prettier, Jest unit tests + Supertest E2E tests.

---

## 5. MVP Scope vs. Deferred Features

### Essential MVP (Phases 1–11)
- Auth (`register`, `login`, `me`), Users (`me`), Providers (`me`, `dashboard`, `pets`, `adoption-requests`)
- Pets CRUD + search/filter/pagination + Cloudinary image upload/delete
- Adopter lifestyle profile (`GET`/`PUT`) + Favorites (`GET`/`POST`/`DELETE`)
- Full transactional Adoption workflow (`submit`, `me`, `detail`, `status`, `cancel`, `complete`) + `AdoptionStatusHistory`
- Recommendations endpoint with rule-based fallback
- Admin dashboard, user/pet/adoption management, Reports (`POST /reports`, admin list/status)
- Health check + Swagger + CSV seed script + core Jest/Supertest tests

### Deferred / Post-MVP (Phase 12–13 & Future)
- Separate Python FastAPI + Scikit-learn ML service (Phase 12)
- Refresh token rotation / Redis token blocklist (MVP uses stateless JWT with reasonable expiration e.g. `7d`)
- Email/SMS notifications on application status changes
- Dockerization & GitHub Actions CI/CD (optional enhancement after core deployment)

---

## 6. Module Responsibilities

| Module | Core Responsibility |
|---|---|
| `AuthModule` | Register, login, Bcrypt hashing, Passport JWT strategy, `JwtAuthGuard`, `RolesGuard` |
| `UsersModule` | Authenticated user profile retrieval & updates |
| `ProvidersModule` | Provider profile management, provider dashboard stats, owned pets & requests |
| `PetsModule` | Pet CRUD, search/filter/sort/pagination, availability updates, ownership validation |
| `UploadsModule` | Multer validation (type/size), Cloudinary upload & deletion |
| `AdopterProfilesModule` | Create/update/get 10-field lifestyle profile |
| `FavoritesModule` | Add/remove/list favorite pets |
| `AdoptionsModule` | Application submission, lifecycle state machine, Prisma transactions, status history |
| `RecommendationsModule` | Eligibility filtering, rule-based fallback, ML HTTP client integration |
| `ReportsModule` | Submit listing reports, admin listing & resolution |
| `AdminModule` | Platform KPIs, user suspension, pet moderation, adoption monitoring |
| `HealthModule` | Database & service health check |

---

## 7. Implementation Phases & Estimated Timeline

| Phase | Description | Est. Effort |
|---|---|---|
| **Phase 1** | NestJS init, ConfigModule, env validation, Helmet, CORS, Throttler, Swagger, `HealthModule` | 0.5 day |
| **Phase 2** | Prisma schema, Neon PostgreSQL connection, initial migration, `seed.ts` (Admin + demo users) & `import-pets.ts` CSV seeder | 1 day |
| **Phase 3** | `AuthModule` (register, login, JWT, Passport, Guards) | 0.5 day |
| **Phase 4** | `UsersModule` & `ProvidersModule` | 0.5 day |
| **Phase 5** | `PetsModule` & `UploadsModule` (Cloudinary + Multer) | 1.5 days |
| **Phase 6** | `AdopterProfilesModule` & `FavoritesModule` | 0.5 day |
| **Phase 7** | `AdoptionsModule` (transactional workflow + `AdoptionStatusHistory`) | 1.5 days |
| **Phase 8** | `AdminModule` & `ReportsModule` | 0.5 day |
| **Phase 9** | `RecommendationsModule` (eligibility + rule-based fallback + ML interface) | 0.5 day |
| **Phase 10** | Frontend integration (switch `VITE_USE_MOCK=false`, align enums/URLs, wire Favorites & Report modal) | 1 day |
| **Phase 11** | Jest unit tests, Supertest E2E tests, Swagger verification, security review | 1 day |
| **Phase 12** | Separate Python FastAPI + Scikit-learn ML service & NestJS integration | Later phase |
| **Phase 13** | Final cloud deployment (Neon + Backend + Frontend) & end-to-end verification | 1 day |

---

## 8. Dependency Requirements

- **Core:** `@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`, `@nestjs/config`, `@nestjs/jwt`, `@nestjs/passport`, `@nestjs/swagger`, `@nestjs/throttler`
- **Database:** `prisma`, `@prisma/client`
- **Auth & Security:** `passport`, `passport-jwt`, `bcrypt`, `helmet`
- **Validation:** `class-validator`, `class-transformer`, `joi` (or `zod` for env validation)
- **Integrations & Uploads:** `cloudinary`, `multer`, `@nestjs/axios` (or native `fetch` / `axios`), `csv-parse` (for CSV import script)
- **Dev & Testing:** `jest`, `supertest`, `@types/bcrypt`, `@types/multer`, `@types/passport-jwt`, `@types/supertest`, `eslint`, `prettier`

---

## 9. Task Checklist

### Phase 1: Backend Initialization and Configuration
- [ ] Initialize NestJS TypeScript project in `backend/`
- [ ] Configure `ConfigModule` with environment variable validation
- [ ] Configure global `/api/v1` prefix, `ValidationPipe` (`whitelist`, `transform`), Helmet, CORS, and Throttler
- [ ] Set up Swagger (`/api/docs`) and `HealthModule` (`GET /api/v1/health`)

### Phase 2: Database Schema, Migrations, and Seed Data
- [ ] Author `prisma/schema.prisma` with all entities, enums, indexes, and relations
- [ ] Connect Neon PostgreSQL and run initial Prisma migration
- [ ] Create `prisma/seed.ts` (initial Admin, demo Adopter, demo Providers)
- [ ] Create `scripts/import-pets.ts` for validated CSV dataset import (`datasets/pets.csv`)

### Phase 3: Authentication and Authorization
- [ ] Implement `AuthModule` (`register`, `login`, `me`) with Bcrypt & JWT
- [ ] Implement `JwtAuthGuard`, `RolesGuard`, `@Roles()`, and `@CurrentUser()` decorators
- [ ] Enforce rate limiting on `/auth/login` and `/auth/register`

### Phase 4: User and Provider Profile Management
- [ ] Implement `UsersModule` (`GET /users/me`, `PATCH /users/me`)
- [ ] Implement `ProvidersModule` (`GET/PATCH /providers/me`, dashboard stats, owned pets, adoption requests)

### Phase 5: Pet Management and Image Uploads
- [ ] Implement `PetsModule` (CRUD, search/filter/sort/pagination, availability updates, ownership checks)
- [ ] Implement `UploadsModule` + Cloudinary integration (`POST /pets/:id/images`, `DELETE /pets/:id/images/:imageId`)

### Phase 6: Adopter Profiles and Favorites
- [ ] Implement `AdopterProfilesModule` (`GET /adopter-profiles/me`, `PUT /adopter-profiles/me`)
- [ ] Implement `FavoritesModule` (`GET /favorites`, `POST /favorites/:petId`, `DELETE /favorites/:petId`)

### Phase 7: Adoption Application Workflow
- [ ] Implement `AdoptionsModule` (`POST /adoptions`, `GET /adoptions/me`, `GET /adoptions/:id`)
- [ ] Implement transactional status transitions (`status`, `cancel`, `complete`) + `AdoptionStatusHistory`
- [ ] Enforce duplicate active application prevention & self-application prevention

### Phase 8: Admin Features and Reporting
- [ ] Implement `ReportsModule` (`POST /reports`, admin list & status resolution)
- [ ] Implement `AdminModule` (dashboard stats, user status moderation, pet moderation, adoptions list)

### Phase 9: Recommendation API and Rule-Based Fallback
- [ ] Implement `RecommendationsModule` (`POST /recommendations/pets`)
- [ ] Implement mandatory eligibility filtering + rule-based scoring strategy
- [ ] Implement `MlServiceClient` with `ML_SERVICE_ENABLED` flag, timeout, and graceful fallback

### Phase 10: Frontend Integration
- [ ] Update `frontend/.env` (`VITE_API_BASE_URL=http://localhost:3000/api/v1`, `VITE_USE_MOCK=false`)
- [ ] Align `ApplicationStatus` (`CANCELLED`) and `AdoptionStatus` (`RESERVED`, `ARCHIVED`) in frontend
- [ ] Wire `useFavorites` to `/favorites` and add Report modal on `PetDetailsPage`

### Phase 11: API Testing, Security Checks, and Documentation
- [ ] Write Jest unit tests (auth, ownership, adoption state machine, recommendation fallback)
- [ ] Write Supertest E2E tests (`auth.e2e-spec.ts`, `pets.e2e-spec.ts`, `adoptions.e2e-spec.ts`)
- [ ] Verify Swagger documentation and security headers

### Phase 12 & 13: ML Service & Final Deployment
- [ ] Build & integrate Python FastAPI + Scikit-learn service (see `ML_IMPLEMENTATION_PLAN.md`)
- [ ] Deploy backend, Neon DB, and frontend; run end-to-end smoke tests

---

## 10. Acceptance Criteria

1. All `/api/v1` endpoints documented in `API_CONTRACT.md` function with proper status codes and DTO validation.
2. Providers cannot modify other providers' pets/requests; adopters cannot access others' applications/profiles; public registration cannot create `ADMIN` users.
3. Completing an adoption atomically sets the application to `COMPLETED`, the pet to `ADOPTED`, and records `AdoptionStatusHistory`.
4. `POST /recommendations/pets` works reliably with `ML_SERVICE_ENABLED=false` or when the ML service times out.
5. `npm test` and `npm run test:e2e` pass against a test database.

---

## 11. Risks and Assumptions

| Risk / Assumption | Mitigation |
|---|---|
| **Frontend/Backend Enum Drift** | Documented exact mapping (`WITHDRAWN`→`CANCELLED`, `PENDING/UNAVAILABLE`→`RESERVED/ARCHIVED`) to align in Phase 10. |
| **Concurrent Adoption Approvals** | Use Prisma `$transaction` checking pet `adoptionStatus === 'AVAILABLE'` before reserving. |
| **Cloudinary Upload Failures** | Validate MIME type (`jpeg/png/webp`) and max size (`5MB`) before streaming to Cloudinary; return clear `502`/`400` errors. |
| **Neon Cold Starts / Connection Limits** | Use Prisma connection pooling URL (`?pgbouncer=true` if pooled) and `/health` check. |
