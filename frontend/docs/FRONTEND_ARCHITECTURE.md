# PetConnect – Frontend Architecture Document

> **Document Status:** Draft for Approval  
> **Frontend Root:** `frontend/`

---

## 1. Recommended Folder Structure

Building on the proposed structure, below is the refined, lean folder layout for `frontend/`. Only folders and files required by the approved plan will be created during implementation.

```text
frontend/
├── public/
│   └── images/                      # Static fallback/hero pet images
├── docs/
│   ├── ui-references/               # UI reference screenshots
│   ├── FRONTEND_PLAN.md             # Implementation plan & checklist
│   └── FRONTEND_ARCHITECTURE.md     # Architecture specification
├── src/
│   ├── assets/                      # Imported SVGs, logos, illustrations
│   ├── components/
│   │   ├── ui/                      # shadcn/ui primitives (Button, Card, Input, etc.)
│   │   ├── common/                  # Navbar, Footer, Logo, StatusBadge, EmptyState, ConfirmDialog
│   │   ├── pets/                    # PetCard, PetFilters, PetGallery, PetAttributeBadge
│   │   ├── forms/                   # PetForm, LifestyleStepper, ImageUploadField
│   │   ├── adoption/                # AdoptionTimeline, RequestActionModal
│   │   └── dashboard/               # DashboardSidebar, StatCard, ActivityChart
│   ├── layouts/
│   │   ├── PublicLayout.tsx         # Shared Navbar + Footer
│   │   ├── AuthLayout.tsx           # Centered card layout for Login/Register
│   │   ├── AdopterLayout.tsx        # Navbar + optional Adopter sub-nav/container
│   │   ├── ProviderLayout.tsx       # Collapsible Sidebar + Topbar
│   │   └── AdminLayout.tsx          # Collapsible Sidebar + Topbar
│   ├── pages/
│   │   ├── public/                  # LandingPage, BrowsePetsPage, PetDetailsPage, HowItWorksPage, AboutPage
│   │   ├── auth/                    # LoginPage, RegisterPage
│   │   ├── adopter/                 # QuestionnairePage, RecommendationsPage, AdoptionApplicationPage, FavoritesPage, MyApplicationsPage, ProfilePage
│   │   ├── provider/                # ProviderDashboardPage, ProviderPetsPage, ProviderPetFormPage, ProviderRequestsPage, ProviderRequestDetailPage
│   │   ├── admin/                   # AdminDashboardPage, AdminUsersPage, AdminPetsPage, AdminAdoptionsPage, AdminReportsPage
│   │   └── errors/                  # UnauthorizedPage, NotFoundPage
│   ├── routes/
│   │   ├── AppRoutes.tsx
│   │   ├── ProtectedRoute.tsx
│   │   └── RoleBasedRoute.tsx
│   ├── services/
│   │   ├── api.ts                   # Axios instance + interceptors
│   │   ├── auth.service.ts
│   │   ├── pet.service.ts
│   │   ├── adoption.service.ts
│   │   ├── recommendation.service.ts
│   │   └── user.service.ts
│   ├── context/
│   │   └── AuthContext.tsx          # Auth user, token, login/logout/register
│   ├── hooks/                       # useDebounce, useFavorites, etc.
│   ├── types/                       # pet.types.ts, user.types.ts, adoption.types.ts, recommendation.types.ts
│   ├── schemas/                     # Zod validation schemas
│   ├── constants/                   # Routes, status labels/colors, filter options
│   ├── utils/                       # Formatters (age, currency), badge helpers
│   ├── lib/
│   │   └── utils.ts                 # cn() helper for shadcn/ui
│   ├── data/
│   │   ├── mockPets.ts
│   │   ├── mockUsers.ts
│   │   ├── mockAdoptions.ts
│   │   └── mockRecommendations.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 2. Architecture Explanation

PetConnect follows a **layered, feature-oriented SPA architecture**:

1. **Presentation Layer (`pages/`, `layouts/`, `components/`):** Purely responsible for rendering UI, handling user interaction, and displaying loading/error/empty states. Components never import `src/data/*` directly.
2. **Routing & Access Layer (`routes/`):** Maps URLs to lazy-loaded pages and enforces authentication (`ProtectedRoute`) and role checks (`RoleBasedRoute`).
3. **State Layer (`context/`, `hooks/`, React Hook Form):** `AuthContext` holds global session state; local/page state manages filters, pagination, and fetched lists; RHF manages form state.
4. **Service & Integration Layer (`services/`):** Encapsulates all data access behind async TypeScript functions. Uses `VITE_USE_MOCK` to switch cleanly between `src/data/` mock stores and NestJS REST endpoints via `api.ts`.
5. **Domain & Validation Layer (`types/`, `schemas/`, `utils/`):** Centralizes TypeScript models, Zod validation rules, and pure formatting helpers.

---

## 3. Responsibilities of Each Folder

| Folder | Responsibility |
|---|---|
| `components/ui/` | Unmodified or lightly themed shadcn/ui primitives. |
| `components/common/` | App-wide reusable UI (`Navbar`, `Footer`, `StatusBadge`, `ConfirmDialog`). |
| `components/pets/` | Pet domain UI (`PetCard`, `PetFilters`, `PetGallery`, `PetAttributeBadge`). |
| `components/forms/` | Complex multi-field forms shared across routes (`PetForm`, `LifestyleStepper`). |
| `components/adoption/` | Adoption workflow components (`AdoptionTimeline`). |
| `components/dashboard/` | Provider & Admin shell components (`DashboardSidebar`, `StatCard`, `ActivityChart`). |
| `layouts/` | Page shells defining navigation chrome and responsive containers. |
| `pages/` | Route-level containers orchestrating services, loading states, and components. |
| `services/` | API communication and mock-mode adapters. |
| `context/` | Global React Context providers (`AuthContext`). |
| `types/` & `schemas/` | Domain contracts and Zod runtime validation. |
| `data/` | Isolated mock datasets for frontend-only development. |

---

## 4. Component Hierarchy

```text
App
├── AuthProvider
│   └── BrowserRouter
│       ├── AppRoutes
│       │   ├── PublicLayout (Navbar + Outlet + Footer)
│       │   │   ├── LandingPage → PetCard[]
│       │   │   ├── BrowsePetsPage → PetFilters + PetCard[] + Pagination
│       │   │   └── PetDetailsPage → PetGallery + PetAttributeBadge[] + ActionCard
│       │   ├── AuthLayout
│       │   │   ├── LoginPage
│       │   │   └── RegisterPage
│       │   ├── AdopterLayout (ProtectedRoute + RoleBasedRoute['ADOPTER'])
│       │   │   ├── QuestionnairePage → LifestyleStepper
│       │   │   ├── RecommendationsPage → PetFilters + PetCard[match][]
│       │   │   ├── AdoptionApplicationPage
│       │   │   ├── FavoritesPage → PetCard[]
│       │   │   └── MyApplicationsPage → StatusBadge + AdoptionTimeline
│       │   ├── ProviderLayout (ProtectedRoute + RoleBasedRoute['PROVIDER'])
│       │   │   ├── ProviderDashboardPage → StatCard[] + ActivityChart
│       │   │   ├── ProviderPetsPage
│       │   │   ├── ProviderPetFormPage → PetForm
│       │   │   └── ProviderRequestsPage / ProviderRequestDetailPage → StatusBadge
│       │   └── AdminLayout (ProtectedRoute + RoleBasedRoute['ADMIN'])
│       │       └── AdminDashboardPage / Users / Pets / Adoptions / Reports
│       └── Toaster (Sonner)
```

---

## 5. Application Routing Structure

| Access | Route | Component |
|---|---|---|
| Public | `/` | `LandingPage` |
| Public | `/pets` | `BrowsePetsPage` |
| Public | `/pets/:id` | `PetDetailsPage` |
| Public | `/how-it-works` | `HowItWorksPage` |
| Public | `/about` | `AboutPage` |
| Guest/Auth | `/login` | `LoginPage` |
| Guest/Auth | `/register` | `RegisterPage` |
| Adopter | `/find-my-pet` | `QuestionnairePage` |
| Adopter | `/recommendations` | `RecommendationsPage` |
| Adopter | `/pets/:id/apply` | `AdoptionApplicationPage` |
| Adopter | `/favorites` | `FavoritesPage` |
| Adopter | `/my-applications` | `MyApplicationsPage` |
| Authenticated (All Roles) | `/profile` | `ProfilePage` |
| Pet Provider | `/provider/dashboard` | `ProviderDashboardPage` |
| Pet Provider | `/provider/pets` | `ProviderPetsPage` |
| Pet Provider | `/provider/pets/new` | `ProviderPetFormPage` |
| Pet Provider | `/provider/pets/:id/edit` | `ProviderPetFormPage` |
| Pet Provider | `/provider/requests` | `ProviderRequestsPage` |
| Pet Provider | `/provider/requests/:id` | `ProviderRequestDetailPage` |
| Admin | `/admin/dashboard` | `AdminDashboardPage` |
| Admin | `/admin/users` | `AdminUsersPage` |
| Admin | `/admin/pets` | `AdminPetsPage` |
| Admin | `/admin/adoptions` | `AdminAdoptionsPage` |
| Admin | `/admin/reports` | `AdminReportsPage` |
| Error | `/unauthorized` | `UnauthorizedPage` |
| Error | `*` | `NotFoundPage` |

---

## 6. Layout Architecture

- **`PublicLayout`:** Sticky top `Navbar` (light `#FFFFFF`/`#FAF7F2`, mobile hamburger `Sheet`), `<main className="min-h-[calc(100vh-4rem)]">`, and `Footer`.
- **`AuthLayout`:** Minimal header with `Logo` + "Back to Home", centered card on `#FAF7F2` background with subtle organic accents.
- **`AdopterLayout`:** Shares `PublicLayout` navigation chrome so adopters can seamlessly browse and return to `/favorites`, `/my-applications`, or `/find-my-pet`.
- **`ProviderLayout` & `AdminLayout`:** Left `DashboardSidebar` (`260px` fixed on `lg+`, slide-over `Sheet` on mobile) + compact topbar showing page title, user avatar, and "View Public Site" link.

---

## 7. State Management Strategy

- **Global State (`AuthContext`):** Holds `user`, `token`, `isAuthenticated`, `isLoading`, `login()`, `register()`, `logout()`, and `updateUser()`. Persisted to `localStorage` (`petconnect_token`, `petconnect_user`).
- **Favorites State:** Lightweight `useFavorites` hook backed by `user.service` / `localStorage` so heart toggles stay synchronized between `LandingPage`, `BrowsePetsPage`, `RecommendationsPage`, and `FavoritesPage`.
- **Server/Async Data State:** Managed inside pages/custom hooks with explicit `data`, `isLoading`, and `error` states. (Avoids adding Redux or React Query for a 7-day solo project.)
- **Form State:** Managed exclusively by **React Hook Form** + **Zod**.

---

## 8. API Service Architecture

`src/services/api.ts` creates a single Axios instance:
- `baseURL`: `import.meta.env.VITE_API_BASE_URL`
- **Request Interceptor:** Reads JWT from `localStorage` and sets `Authorization: Bearer <token>`.
- **Response Interceptor:** Unwraps `response.data`; on `401`, clears session and redirects to `/login`; normalizes backend error messages into a consistent `ApiError` shape.

Each service file (`pet.service.ts`, `adoption.service.ts`, `recommendation.service.ts`, `auth.service.ts`, `user.service.ts`) exports clean async methods (e.g., `getPets(filters)`, `getPetById(id)`, `submitApplication(payload)`). When `VITE_USE_MOCK === 'true'`, methods operate on `src/data/*` with simulated delay; when `false`, they call `api.get/post/patch/delete`.

---

## 9. Authentication and Authorization Flow

1. User submits `/login` or `/register` → `auth.service` returns `{ user, accessToken }`.
2. `AuthContext` stores token & user and redirects based on role (`ADOPTER` → `/`, `PROVIDER` → `/provider/dashboard`, `ADMIN` → `/admin/dashboard`).
3. `ProtectedRoute` checks `isAuthenticated`; if false, redirects to `/login` preserving `state.from`.
4. `RoleBasedRoute` checks `allowedRoles.includes(user.role)`; if false, redirects to `/unauthorized`.
5. **Security Note:** Frontend route guards only control UI navigation. All data mutations and role permissions must be enforced by NestJS JWT + Guards on the backend.

---

## 10. TypeScript Data Models

### Core Enums & Union Types (`src/types/`)

```ts
export type UserRole = 'ADOPTER' | 'PROVIDER' | 'ADMIN';

export type PetType = 'DOG' | 'CAT';
export type PetGender = 'MALE' | 'FEMALE' | 'UNKNOWN';
export type PetSize = 'SMALL' | 'MEDIUM' | 'LARGE';
export type EnergyLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type GroomingLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type ExperienceLevel = 'BEGINNER' | 'INTERMEDIATE' | 'EXPERIENCED';
export type CompatibilityFlag = 'YES' | 'NO' | 'UNKNOWN';
export type HealthStatus = 'GOOD' | 'SPECIAL_NEEDS' | 'TREATMENT_ONGOING' | 'UNKNOWN';
export type AdoptionStatus = 'AVAILABLE' | 'PENDING' | 'ADOPTED' | 'UNAVAILABLE';

export type ApplicationStatus =
  | 'PENDING'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'COMPLETED'
  | 'WITHDRAWN';
```

### `Pet` Interface (`src/types/pet.types.ts`)

```ts
export interface Pet {
  petId: string;
  name: string;
  petType: PetType;
  breed: string;
  ageMonths: number;
  gender: PetGender;
  color: string;
  size: PetSize;
  weightKg: number;
  vaccinated: CompatibilityFlag;        // YES | NO | UNKNOWN
  healthCondition: HealthStatus;
  timeInShelterDays: number;
  adoptionFee: number;
  previousOwner: boolean | null;        // null when unknown
  energyLevel: EnergyLevel;
  temperament: string[];
  apartmentFriendly: CompatibilityFlag;
  goodWithChildren: CompatibilityFlag;
  goodWithOtherPets: CompatibilityFlag;
  experienceRequired: ExperienceLevel;
  dailyExerciseHours: number;
  groomingLevel: GroomingLevel;
  trainingRequired: CompatibilityFlag;
  description: string;
  location: string;
  images: string[];
  providerId: string;
  adoptionStatus: AdoptionStatus;
  createdAt?: string;
}
```

### Frontend ↔ Backend ↔ CSV Dataset Mapping

| Frontend (`camelCase`) | Backend / PostgreSQL (`snake_case`) | CSV Dataset Column | Notes |
|---|---|---|---|
| `petId` | `pet_id` / `id` | `PetID` | UUID or string ID |
| `petType` | `pet_type` | `PetType` | `'DOG' \| 'CAT'` |
| `ageMonths` | `age_months` | `AgeMonths` | Formatted to `6 months` / `2 years` in UI |
| `weightKg` | `weight_kg` | `WeightKg` | Numeric kg |
| `vaccinated` | `vaccinated` | `Vaccinated` | `YES \| NO \| UNKNOWN` (never assumed `YES`) |
| `healthCondition` | `health_condition` | `HealthCondition` | Enum mapped to readable label |
| `timeInShelterDays` | `time_in_shelter_days` | `TimeInShelterDays` | Integer days |
| `adoptionFee` | `adoption_fee` | `AdoptionFee` | Number (formatted as `Rs. 5,000` or free) |
| `goodWithChildren` | `good_with_children` | `GoodWithChildren` | `UNKNOWN` renders `"Not specified"` |
| `goodWithOtherPets` | `good_with_other_pets` | `GoodWithOtherPets` | `UNKNOWN` renders `"Not specified"` |
| `dailyExerciseHours` | `daily_exercise_hours` | `DailyExerciseHours` | Numeric hours/day |
| `adoptionStatus` | `adoption_status` | `AdoptionStatus` | Controlled by provider & adoption flow |

### Recommendation & Application Types

```ts
export interface LifestyleQuestionnaireInput {
  preferredPetType: 'ANY' | PetType;
  preferredAgeRange: 'ANY' | 'PUPPY_KITTEN' | 'YOUNG' | 'ADULT' | 'SENIOR';
  preferredSize: 'ANY' | PetSize;
  homeType: 'APARTMENT' | 'HOUSE_WITH_GARDEN';
  preferredEnergyLevel: EnergyLevel;
  previousExperience: 'BEGINNER' | 'EXPERIENCED';
  hasChildren: boolean;
  hasOtherPets: boolean;
  dailyTimeAvailableHours: number;
  preferredGroomingLevel: GroomingLevel;
}

export interface PetRecommendation {
  pet: Pet;
  compatibilityScore: number; // 0-100 advisory score
  matchingReasons: string[];
}

export interface AdoptionApplication {
  id: string;
  petId: string;
  petName: string;
  petImage: string;
  adopterId: string;
  adopterName: string;
  adopterEmail: string;
  providerId: string;
  status: ApplicationStatus;
  homeType: 'APARTMENT' | 'HOUSE_WITH_GARDEN';
  hasChildren: boolean;
  hasOtherPets: boolean;
  reasonForAdoption: string;
  experienceNotes: string;
  providerNotes?: string;
  submittedAt: string;
  updatedAt: string;
}
```

---

## 11. Form Validation Strategy

All forms use **React Hook Form** with `zodResolver(schema)`:
- **`auth.schema.ts`:** Email format, password min 8 chars, confirm password match, role enum.
- **`questionnaire.schema.ts`:** Step-level validation for Step 1 (`Your Lifestyle`) and Step 2 (`Preferences`) before requesting matches.
- **`adoption.schema.ts`:** Required motivation text (min 20 chars), phone number, living situation confirmation, terms agreement checkbox.
- **`pet.schema.ts`:** Validates positive `ageMonths`, `weightKg`, `adoptionFee >= 0`, `dailyExerciseHours` range (`0–8`), required `name`, `breed`, `location`, and at least 1 image.

---

## 12. Mock Data Organization

- `src/data/mockPets.ts`: 12–16 realistic dogs and cats with diverse attributes, including explicit `'UNKNOWN'` values on select pets.
- `src/data/mockUsers.ts`: Demo Adopter, Pet Provider, and Admin accounts for testing role-based flows.
- `src/data/mockAdoptions.ts`: Sample applications across all lifecycle statuses (`PENDING`, `UNDER_REVIEW`, `APPROVED`, `REJECTED`, `COMPLETED`).
- `src/data/mockRecommendations.ts`: Deterministic scoring helper that ranks `mockPets` against `LifestyleQuestionnaireInput` and generates human-readable `matchingReasons` (purely for frontend demo until FastAPI ML is connected).

---

## 13. Design System and Theme Configuration

Configured in `tailwind.config.ts` and `src/index.css`:

| Token | Value | Usage |
|---|---|---|
| `--color-primary` | `#36745B` | Primary buttons, active badges, brand accents |
| `--color-primary-hover` | `#2B5D49` | Primary button hover |
| `--color-secondary` | `#F4A261` | Pet Details `Start Adoption` CTA, warm highlight badges |
| `--color-background` | `#FAF7F2` | Page canvas background |
| `--color-soft-green` | `#E5EFE7` | Active nav pills, info cards, soft badges |
| `--color-text` | `#24352C` | Headings & primary body text |
| `--color-surface` | `#FFFFFF` | Cards, modals, form containers |
| `--font-heading` | `'Poppins', sans-serif` | Headings (`h1`–`h4`) |
| `--font-body` | `'Inter', sans-serif` | Body text, labels, tables |
| Border Radius | `0.75rem` (`12px`) – `1rem` (`16px`) | Cards & containers; `9999px` for pill CTAs |

---

## 14. Naming Conventions

- **Components & Pages:** `PascalCase.tsx` (`PetCard.tsx`, `BrowsePetsPage.tsx`)
- **Hooks:** `camelCase` prefixed with `use` (`useFavorites.ts`)
- **Services, Schemas, Types, Utils:** `kebab-case` or `camelCase` with role suffix (`pet.service.ts`, `pet.types.ts`, `pet.schema.ts`)
- **Constants & Enum Values:** `UPPER_SNAKE_CASE` (`ADOPTION_STATUS_LABELS`)
- **Props Interfaces:** `<ComponentName>Props`

---

## 15. Error Handling Strategy

1. **API / Service Errors:** Caught in `try/catch` inside pages; displayed via Sonner `toast.error()` and inline alert banners with retry actions.
2. **Form Errors:** Inline field-level messages below inputs rendered by React Hook Form + Zod.
3. **Route Errors:** `/unauthorized` for 403 role mismatches, `*` for 404 Not Found, and a top-level React `ErrorBoundary` wrapping `AppRoutes` to catch unexpected render crashes gracefully.

---

## 16. Environment Configuration

`.env.example`:
```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_USE_MOCK=true
VITE_APP_NAME=PetConnect
```

---

## 17. Architecture Diagrams (Mermaid)

### System & Service Integration Architecture

```mermaid
flowchart LR
    UI["React + Vite Frontend"] -->|"Auth / REST (Axios)"| API["NestJS REST API (Future)"]
    UI -.->|"VITE_USE_MOCK=true"| MOCK["src/services + src/data (Current)"]
    API --> DB[("PostgreSQL")]
    API --> CLD["Cloudinary (Images)"]
    API --> ML["Python FastAPI + Scikit-learn"]
```

### Adoption Application Lifecycle

```mermaid
stateDiagram-v2
    [*] --> PENDING: Adopter submits application
    PENDING --> WITHDRAWN: Adopter withdraws
    PENDING --> UNDER_REVIEW: Provider opens & reviews
    UNDER_REVIEW --> APPROVED: Provider approves
    UNDER_REVIEW --> REJECTED: Provider rejects
    APPROVED --> COMPLETED: Provider confirms handover
    COMPLETED --> [*]: Pet status becomes ADOPTED
```

### Role-Based Route Guard Flow

```mermaid
flowchart TD
    REQ["Route Request"] --> AUTH{"Authenticated?"}
    AUTH -- No --> LOGIN["Redirect to /login"]
    AUTH -- Yes --> ROLE{"Has Required Role?"}
    ROLE -- No --> DENY["Redirect to /unauthorized"]
    ROLE -- Yes --> RENDER["Render Layout & Page"]
```
