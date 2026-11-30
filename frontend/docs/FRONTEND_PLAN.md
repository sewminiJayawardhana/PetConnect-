# PetConnect – Frontend Implementation Plan

> **Document Status:** Draft for Approval  
> **Target Timeline:** ~7 Days (Core Frontend within a 2-Week Solo Full-Stack Project)  
> **Frontend Root:** `frontend/` (mapped from `petconnect-frontend/` in the project specification)

---

## 1. Project Overview

**PetConnect** is a responsive web-based intelligent pet adoption platform that connects potential adopters with pet owners and animal shelters. The initial release supports **dogs and cats** and focuses on:

- Browsing, searching, and filtering available pets with transparent health and compatibility metadata.
- Completing a lifestyle questionnaire to receive **personalized pet recommendations** (powered by mock data in the frontend phase and a Python/FastAPI + Scikit-learn service behind a NestJS API in a later phase).
- Submitting and tracking **adoption applications** through a structured lifecycle from `Pending` to `Adopted`.
- Empowering **Pet Providers** (shelters and individual owners) to publish listings, manage availability, and review/approve/reject adoption requests.
- Providing **Admins** with oversight of users, pet listings, adoptions, and reported listings.

---

## 2. Project Objectives

1. **Deliver a cohesive, warm, and trustworthy UI/UX** aligned with the PetConnect design system (`#36745B`, `#F4A261`, `#FAF7F2`, `#E5EFE7`, `#24352C`, Poppins + Inter).
2. **Keep architecture lean and maintainable** for a solo developer within a 7-day frontend window—zero overengineering, maximum component reuse.
3. **Decouple UI from data sources** using a dedicated `services/` + `data/` layer so mock services can be swapped for NestJS REST endpoints without rewriting pages or components.
4. **Enforce strict type safety and validation** across forms, pet attributes, adoption statuses, and role-based routes using TypeScript, React Hook Form, and Zod.
5. **Prioritize the core adoption journey** while clearly marking secondary/optional features that can be deferred if time tightens.

---

## 3. MVP Scope

### Essential (Must-Have for 7-Day Frontend)
- **Public Discovery:** Landing page (`/`), Browse Pets (`/pets`) with search/filters, Pet Details (`/pets/:id`), How It Works (`/how-it-works`).
- **Authentication:** Login (`/login`), Register (`/register`) with role selection (Adopter / Pet Provider), AuthContext with mock JWT/session persistence.
- **Adopter Core Flow:** Lifestyle Questionnaire (`/find-my-pet`), Recommendations (`/recommendations`) with compatibility scores & matching reasons, Adoption Application Form (`/pets/:id/apply`), My Applications (`/my-applications`), Saved Favorites (`/favorites`).
- **Provider Core Flow:** Provider Dashboard (`/provider/dashboard`), Manage Pets (`/provider/pets`), Add/Edit Pet (`/provider/pets/new`, `/provider/pets/:id/edit`), Manage Requests (`/provider/requests`, `/provider/requests/:id`) with status transitions (`Pending` → `Under Review` → `Approved`/`Rejected` → `Completed` / `Adopted`).
- **Admin Core Flow:** Admin Dashboard (`/admin/dashboard`), User Management (`/admin/users`), Pet Listing Management (`/admin/pets`).
- **Error Handling:** 404 Not Found (`*`), Unauthorized (`/unauthorized`), loading skeletons, empty states, and Sonner toast feedback.

### Secondary / Deferrable (If 7-Day Window Tightens)
- `/about` – Can be a lightweight static page or merged into Landing/How It Works footer section if needed.
- `/profile` – Basic view/edit can be included; advanced password/avatar upload settings can be deferred.
- `/admin/adoptions` & `/admin/reports` – Can be simplified into tabs on `/admin/pets` or `/admin/dashboard` if time is short, then expanded later.
- Contact Provider live messaging modal (use a simple "Provider Contact Info / Inquiry" dialog instead of real-time chat).
- Recharts advanced analytics (include 1–2 clean summary charts on Provider/Admin dashboards; defer complex multi-series charts).

---

## 4. Functional Requirements

| ID | Category | Requirement |
|----|----------|-------------|
| FR-01 | Public | Visitors can view the landing page with featured pets, trust indicators, and quick CTAs. |
| FR-02 | Public | Visitors can browse all available pets, search by name/breed/location, and filter by species, size, age, energy level, and compatibility flags. |
| FR-03 | Public | Visitors can view full pet details including image gallery, health info, care requirements, ideal home, and adoption fee. |
| FR-04 | Auth | Users can register as an Adopter or Pet Provider, log in, log out, and persist session state across reloads. |
| FR-05 | Adopter | Adopters can complete a 3-step lifestyle questionnaire capturing all 10 required matching inputs. |
| FR-06 | Adopter | Adopters can view ranked pet recommendations with compatibility percentage, matching reasons, filters, and a clear disclaimer that scores are advisory only. |
| FR-07 | Adopter | Adopters can save/unsave favorite pets and view them on `/favorites`. |
| FR-08 | Adopter | Adopters can submit an adoption application for an available pet and track its lifecycle status on `/my-applications`. |
| FR-09 | Provider | Providers can view KPIs (total listings, pending requests, completed adoptions) and charts on `/provider/dashboard`. |
| FR-10 | Provider | Providers can create, edit, delete/archive, and toggle availability of pet listings, including multi-image preview/upload handling (mocked for Cloudinary). |
| FR-11 | Provider | Providers can review adoption requests, move them to `Under Review`, `Approve` or `Reject` them, and `Confirm Completed Adoption` (which marks the pet `Adopted`). |
| FR-12 | Admin | Admins can view platform metrics, manage users (view/suspend/activate), moderate pet listings, monitor adoptions, and review reported listings. |

---

## 5. Non-Functional Requirements

- **Responsiveness:** Mobile-first Tailwind CSS layouts supporting Desktop (`>=1024px`), Tablet (`768px–1023px`), and Mobile (`<768px`).
- **Performance:** Vite code-splitting via `React.lazy` for role-specific layouts/pages; optimized image aspect ratios and lazy loading.
- **Accessibility:** Semantic HTML (`<header>`, `<nav>`, `<main>`, `<footer>`, `<article>`), keyboard-navigable shadcn/ui primitives, visible focus rings, `aria-label` on icon-only buttons, WCAG AA contrast.
- **Type Safety:** Strict TypeScript (`strict: true`), zero unnecessary `any`, Zod schemas inferred to TS types.
- **Maintainability:** Clear separation between `pages/`, `components/`, `services/`, `data/`, and `types/`.
- **Security Hygiene:** No secrets or credentials in frontend code; role-based route guards in UI with explicit note that backend must enforce true RBAC.

---

## 6. User Roles and Permissions

| Capability | Visitor | Adopter | Pet Provider | Admin |
|---|---|---|---|---|
| View Landing, Browse Pets, Pet Details, How It Works, About | Yes | Yes | Yes | Yes |
| Register / Login | Yes | — | — | — |
| Lifestyle Questionnaire & Recommendations | Redirect to Login* | Yes | No | No |
| Save Favorites & Apply for Adoption | Redirect to Login* | Yes | No | No |
| Track Own Applications & Manage Profile | No | Yes | Yes (Profile) | Yes (Profile) |
| Provider Dashboard, CRUD Pets, Review Requests | No | No | Yes | No |
| Admin Dashboard, Manage Users/Pets/Adoptions/Reports | No | No | No | Yes |

*\*Visitors clicking "Find Your Match" or "Adopt Me" can either preview `/find-my-pet` or be prompted to log in before saving/applying; recommended: allow Visitors to view `/pets` and `/pets/:id`, and require Adopter login for `/pets/:id/apply`, `/favorites`, `/my-applications`, and `/recommendations` (or allow filling `/find-my-pet` and prompt login/register to save/apply).*

---

## 7. User Journeys

### Journey A: Visitor → Adopter Adoption Flow
1. Lands on `/` → clicks **Browse Pets** or **Find Your Match**.
2. Logs in / registers as **Adopter** (if not signed in).
3. Completes 3-step **Lifestyle Questionnaire** (`/find-my-pet`).
4. Reviews **Recommendations** (`/recommendations`) with compatibility scores and matching reasons; filters or edits preferences.
5. Opens **Pet Details** (`/pets/:id`) → saves to **Favorites** or clicks **Start Adoption** (`/pets/:id/apply`).
6. Submits application → redirected to **My Applications** (`/my-applications`) showing status `Pending`.

### Journey B: Pet Provider Listing & Adoption Approval Flow
1. Logs in as **Pet Provider** → lands on `/provider/dashboard`.
2. Clicks **Add New Pet** (`/provider/pets/new`) → fills pet attributes, uploads/previews images, publishes listing.
3. Receives application → opens `/provider/requests` → clicks request `/provider/requests/:id`.
4. Marks **Under Review** → contacts/meets adopter → clicks **Approve**.
5. After handover, clicks **Confirm Completed Adoption** → application becomes `Completed`, pet status automatically becomes `Adopted`.

### Journey C: Admin Moderation Flow
1. Logs in as **Admin** → lands on `/admin/dashboard`.
2. Reviews platform stats, checks **Reported Listings** (`/admin/reports`) or **Pet Listings** (`/admin/pets`).
3. Approves, hides, or removes flagged listings; manages user account statuses on `/admin/users`.

---

## 8. Page-by-Page Implementation Plan

| Route | Page | Priority | Key Elements |
|---|---|---|---|
| `/` | `LandingPage` | Essential | Hero banner, trust badges, Featured Pets (4 cards), How It Works summary, CTA to `/find-my-pet` |
| `/pets` | `BrowsePetsPage` | Essential | Search bar, collapsible/sidebar filters (species, size, age, energy, compatibility), sorted pet grid, pagination/load more |
| `/pets/:id` | `PetDetailsPage` | Essential | Breadcrumb, image gallery + thumbnails, badges, quick specs, Personality, Care Requirements, Health Info, Ideal Home, sticky Action Card |
| `/how-it-works` | `HowItWorksPage` | Essential | Step-by-step guide for adopters and providers, FAQ accordion |
| `/about` | `AboutPage` | Secondary | Mission, platform overview, shelter network highlights |
| `/login` | `LoginPage` | Essential | Email/password form (RHF + Zod), demo quick-fill role buttons (for mock testing), link to `/register` |
| `/register` | `RegisterPage` | Essential | Name, email, password, role selector (Adopter / Pet Provider), terms checkbox |
| `/find-my-pet` | `QuestionnairePage` | Essential | 3-step stepper (`1 Your Lifestyle`, `2 Preferences`, `3 Get Matches`), icon-backed toggle cards, dropdowns |
| `/recommendations` | `RecommendationsPage` | Essential | Preferences summary bar, filter sidebar, sort dropdown, match cards with `% Match`, matching reasons, disclaimer banner |
| `/pets/:id/apply` | `AdoptionApplicationPage` | Essential | Pet summary card, adopter lifestyle/housing confirmation, motivation & agreement form |
| `/favorites` | `FavoritesPage` | Essential | Grid of saved pets with quick remove and Apply CTAs, empty state |
| `/my-applications` | `MyApplicationsPage` | Essential | Application list/table with status badges, timeline/next steps, withdraw option for `Pending` |
| `/profile` | `ProfilePage` | Secondary | View/edit name, phone, location, home details |
| `/provider/dashboard` | `ProviderDashboardPage` | Essential | 4 KPI cards, Recharts bar/area chart (requests/adoptions), recent requests table |
| `/provider/pets` | `ProviderPetsPage` | Essential | Searchable table/grid of provider's pets, status toggle (`Available`/`Pending`/`Adopted`), edit/delete actions |
| `/provider/pets/new` | `ProviderPetFormPage` | Essential | Reusable `PetForm` in create mode with all Section 7 fields + image uploader |
| `/provider/pets/:id/edit` | `ProviderPetFormPage` | Essential | Reusable `PetForm` in edit mode pre-populated with pet data |
| `/provider/requests` | `ProviderRequestsPage` | Essential | Filterable table by status (`Pending`, `Under Review`, `Approved`, `Rejected`, `Completed`) |
| `/provider/requests/:id` | `ProviderRequestDetailPage` | Essential | Adopter profile & answers, pet summary, status action buttons + confirmation modal |
| `/admin/dashboard` | `AdminDashboardPage` | Essential | Platform KPI cards, Recharts overview chart, recent activity feed |
| `/admin/users` | `AdminUsersPage` | Essential | Users table with role filter, status toggle (Active/Suspended) |
| `/admin/pets` | `AdminPetsPage` | Essential | All listings table with moderation actions |
| `/admin/adoptions` | `AdminAdoptionsPage` | Secondary | Platform-wide adoption records & status filter |
| `/admin/reports` | `AdminReportsPage` | Secondary | Reported listings queue with resolve/dismiss/remove actions |
| `/unauthorized` | `UnauthorizedPage` | Essential | Friendly 403 message + return home/dashboard button |
| `*` | `NotFoundPage` | Essential | Friendly 404 illustration + navigation links |

---

## 9. UI Reference Image Analysis & Unified Design Decisions

Four UI reference screenshots were analyzed (`Landing`, `Lifestyle Questionnaire`, `Recommendations`, `Pet Details`). Several inconsistencies were identified and resolved below into a single unified design system:

### Identified Inconsistencies
1. **Navbar Theme:** Images 1, 2, and 4 use a light/cream navbar, whereas Image 3 uses a dark forest-green (`#24352C`) navbar.
2. **Navbar Links & Labels:**
   - Image 1: `Home`, `Find a Pet`, `How It Works`
   - Image 2: `Home`, `Browse Pets`, `Find a Match`, `Adoption Guide`, `About`
   - Image 3: `Home`, `Browse Pets`, `Find My Perfect Pet`, `Pet Care Guide`, `Success Stories`
   - Image 4: `Home`, `Find a Pet`, `How It Works`, `Pet Care Guide`, `About`
3. **Logo Styling:** Two-tone green/brown in Image 1 & 4 vs. solid green in Image 2 vs. light green/white in Image 3.
4. **Primary CTA Color:** Images 1–3 use dark green (`#36745B`) for primary CTAs (`Find Your Match`, `Show My Matches`, `Adopt Me`), while Image 4 uses warm orange (`#F4A261` / `#E67E22`) for `Start Adoption` and Image 1 uses soft green (`#E5EFE7`) for `Adopt Me`.
5. **Pet Data Discrepancies Across Mockups:** `Luna` appears with conflicting location (`Kandy` vs. `Colombo`) and breed/weight across Images 1, 3, and 4. *(Reference images are strictly visual guides, not application data.)*
6. **Gaps Between References and Requirements:**
   - Image 2 shows Step 1 (`Your Lifestyle`) of a 3-step flow, omitting `Preferred age range` and `Preferred pet size` (which will live in Step 2 `Preferences`).
   - Image 3 cards omit **Matching reasons** and an explicit **advisory score disclaimer**.
   - Image 4 shows a `Contact Provider` button and extra health bullets (`Spayed/Neutered`, `Dewormed`) not in the core Section 7 schema.
   - No reference images exist for Auth, Application Form, Favorites, My Applications, Provider, or Admin views.

### Unified Design Decisions
- **Navbar:** Standardize on the **light/cream navbar (`#FFFFFF` / `#FAF7F2` with subtle bottom border)** across all public & adopter pages for consistency with 3 of 4 references.
- **Unified Navigation Links:** `Home` (`/`), `Browse Pets` (`/pets`), `Find My Pet` (`/find-my-pet`), `How It Works` (`/how-it-works`), `About` (`/about`). Authenticated adopters see quick icons for Favorites (`/favorites`), Notifications (optional badge), and Account dropdown (`My Applications`, `Profile`, `Logout`).
- **Brand Logo:** Consistent green paw icon + `PetConnect` wordmark (`Pet` in `#36745B`, `Connect` in `#24352C`).
- **Button Hierarchy:**
  - **Primary Action:** `#36745B` (hover `#2B5D49`) with white text (`Find Your Match`, `Show My Matches`, `Submit Application`, `Adopt Me` on match cards).
  - **High-Emphasis Conversion CTA (Pet Details):** `#F4A261` (hover `#E58E49`) for `Start Adoption` on `/pets/:id` to preserve Image 4's visual focal point while keeping `#36745B` as the system-wide primary.
  - **Secondary / Soft Action:** `#E5EFE7` fill with `#24352C` text, or white outlined button (`View Details`, `Reset Filters`).
- **Recommendation Cards:** Keep Image 3's clean 3-column card layout, add a compact `Why it matches` pill/bullet list (max 2–3 reasons) and a subtle info banner at the top of `/recommendations` stating compatibility scores are advisory estimates.
- **Contact Provider:** On `/pets/:id`, `Contact Provider` opens a clean modal showing provider name, location, and shelter/owner email/phone (or inquiry note) rather than building a real-time chat system.

---

## 10. Component Development Plan

### Shared / Common (`src/components/common/`)
- `Navbar.tsx`, `Footer.tsx`, `Logo.tsx`
- `PageHeader.tsx`, `EmptyState.tsx`, `LoadingSpinner.tsx`, `PetCardSkeleton.tsx`
- `ConfirmDialog.tsx`, `StatusBadge.tsx`, `Pagination.tsx`

### Pet Components (`src/components/pets/`)
- `PetCard.tsx` (supports `browse` and `recommendation` variants with match `%` & matching reasons)
- `PetFilters.tsx` (reusable filter sidebar/drawer)
- `PetGallery.tsx` (main image + arrow controls + thumbnail strip)
- `PetAttributeBadge.tsx` (species, compatibility, unknown-state safe rendering)

### Form Components (`src/components/forms/`)
- `PetForm.tsx` (shared by Create & Edit Pet pages)
- `LifestyleStepper.tsx` (3-step questionnaire UI)
- `ImageUploadField.tsx` (drag/select preview, mock URLs for Cloudinary readiness)

### Adoption & Dashboard (`src/components/adoption/`, `src/components/dashboard/`)
- `AdoptionTimeline.tsx` (visualizes `Pending` → `Under Review` → `Approved`/`Rejected` → `Completed`)
- `StatCard.tsx`, `DashboardSidebar.tsx`, `ActivityChart.tsx` (Recharts wrapper)

---

## 11. Technology and Dependency Requirements

| Package | Purpose | Notes |
|---|---|---|
| `react`, `react-dom` | UI library | Core (React 18+) |
| `vite`, `@vitejs/plugin-react` | Build tool & dev server | Fast HMR |
| `typescript` | Static typing | Strict mode |
| `tailwindcss`, `postcss`, `autoprefixer` | Utility-first styling | Configured with design tokens |
| `react-router-dom` | Client-side routing | v6+ |
| `axios` | HTTP client | Configured with baseURL & interceptors |
| `react-hook-form`, `@hookform/resolvers` | Form state & validation bridge | Lightweight, minimal re-renders |
| `zod` | Schema validation | Shared types & form rules |
| `lucide-react` | Iconography | Consistent 1.5–2px stroke icons |
| `sonner` | Toast notifications | Global `<Toaster />` |
| `recharts` | Dashboard charts | Provider & Admin analytics |
| `clsx`, `tailwind-merge`, `class-variance-authority` | shadcn/ui utilities | Required by shadcn/ui |

*No additional third-party libraries (e.g., Redux, TanStack Query, Framer Motion) are introduced to keep the bundle and learning curve lean for a 2-week solo project.*

---

## 12. Mock Data Strategy

- All mock datasets live in `src/data/` (`mockPets.ts`, `mockUsers.ts`, `mockAdoptions.ts`, `mockRecommendations.ts`, `mockReports.ts`).
- Include **12–16 realistic dogs and cats** with varied breeds, ages, sizes, energy levels, locations (e.g., Colombo, Kandy, Galle), and **explicit `Unknown` values** for some health/compatibility fields to test safe UI rendering.
- Mock service functions in `src/services/` simulate network latency (`200–400ms`), persist mutations in `localStorage` (optional lightweight state wrapper) or in-memory state during the session so creating a pet, toggling favorites, or approving an application feels real during demos.

---

## 13. Backend Integration Strategy

1. **Centralized Axios Instance (`src/services/api.ts`):** Reads `VITE_API_BASE_URL` from `.env`, attaches `Authorization: Bearer <token>` via request interceptor, handles `401`/`403` globally via response interceptor.
2. **Service Adapter Pattern:** Each service (`pet.service.ts`, `adoption.service.ts`, etc.) exposes async functions returning typed promises. A `VITE_USE_MOCK=true` flag toggles between mock implementations and real NestJS HTTP calls.
3. **NestJS & ML Boundary:** Frontend never calls FastAPI or PostgreSQL directly. `/recommendations` will POST questionnaire answers to NestJS (e.g., `POST /api/recommendations`), which forwards to FastAPI + Scikit-learn.
4. **Cloudinary Readiness:** `ImageUploadField` will later upload via NestJS signed upload or multipart `FormData` and store returned `secure_url` strings in `images: string[]`.

---

## 14. Responsive Design Strategy

- **Breakpoints:** Tailwind defaults (`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`).
- **Public Navbar:** Full links on `lg+`; hamburger drawer (`Sheet` from shadcn/ui) on `<lg`.
- **Pet Grids:** `grid-cols-1` (mobile) → `sm:grid-cols-2` (tablet) → `lg:grid-cols-3` or `xl:grid-cols-4` (desktop).
- **Filter Sidebars:** Sticky left column on `lg+`; slide-over `Sheet` triggered by a "Filters" button on mobile/tablet.
- **Dashboards:** Fixed collapsible sidebar on `lg+`; top bar + drawer on mobile; responsive horizontal scroll wrappers for data tables.

---

## 15. Testing Strategy

Given the 7-day solo timeline:
1. **TypeScript & Build Gate:** `tsc --noEmit` and `npm run build` must pass with zero errors.
2. **Manual Role-Based Walkthroughs:** Verify every user journey (Visitor, Adopter, Provider, Admin) across desktop (`1440px`), tablet (`768px`), and mobile (`375px`) viewports.
3. **Form & Edge-Case Verification:** Test Zod validation messages, `Unknown` pet compatibility badges, empty states (0 favorites, 0 search results), and unauthorized route redirects.
4. **Optional Unit Tests:** If time permits in Phase 9, add Vitest tests for `utils/` (age formatting, compatibility badge helpers) and mock recommendation scoring/filtering.

---

## 16. Development Milestones (7-Day Frontend Allocation)

| Day | Phases | Milestone |
|---|---|---|
| **Day 1** | Phase 1 & 2 | Vite + TS + Tailwind + shadcn/ui setup, theme tokens, layouts, Navbar/Footer, common UI |
| **Day 2** | Phase 3 & 4 | Landing, Browse Pets, Pet Details, How It Works, About, Login, Register, AuthContext |
| **Day 3** | Phase 5 | Lifestyle Questionnaire (3-step), Recommendations page, Favorites |
| **Day 4** | Phase 5 & 6 | Adoption Application Form, My Applications, Provider Dashboard & Manage Pets |
| **Day 5** | Phase 6 | Add/Edit Pet Form, Provider Requests list & detail workflow |
| **Day 6** | Phase 7 & 8 | Admin Dashboard & Management pages, full mock service polish |
| **Day 7** | Phase 9 & 10 | Responsive QA, accessibility pass, `tsc` + `vite build` verification, README update |

*Days 8–14 remain available for NestJS backend, PostgreSQL schema, JWT auth, Cloudinary, and FastAPI/Scikit-learn ML integration.*

---

## 17. Task Checklist

### Phase 1: Project Initialization and Configuration
- [ ] Initialize Vite + React + TypeScript project in `frontend/`
- [ ] Install core dependencies (`react-router-dom`, `axios`, `react-hook-form`, `@hookform/resolvers`, `zod`, `lucide-react`, `sonner`, `recharts`)
- [ ] Configure Tailwind CSS with PetConnect color palette, Poppins & Inter fonts, and border radius tokens
- [ ] Initialize shadcn/ui and add base primitives (`button`, `card`, `input`, `select`, `badge`, `dialog`, `sheet`, `table`, `tabs`, `checkbox`, `skeleton`)
- [ ] Configure path aliases (`@/`), `.env.example`, and TypeScript strict settings

### Phase 2: Design System and Shared Components
- [ ] Define TypeScript interfaces, types, and enums in `src/types/`
- [ ] Create `PublicLayout`, `AuthLayout`, `AdopterLayout`, `ProviderLayout`, and `AdminLayout`
- [ ] Build `Navbar`, `Footer`, `Logo`, `DashboardSidebar`
- [ ] Build `StatusBadge`, `PetAttributeBadge`, `EmptyState`, `LoadingSpinner`, `ConfirmDialog`
- [ ] Create `PetCard` component supporting browse and match variants

### Phase 3: Public-Facing Pages
- [ ] Implement `LandingPage` (`/`) with hero, trust badges, featured pets, and CTAs
- [ ] Implement `BrowsePetsPage` (`/pets`) with search, filter sidebar/drawer, and sorting
- [ ] Implement `PetDetailsPage` (`/pets/:id`) with gallery, specs, care/health/ideal-home cards, and action sidebar
- [ ] Implement `HowItWorksPage` (`/how-it-works`) and `AboutPage` (`/about`)
- [ ] Implement `NotFoundPage` (`*`) and `UnauthorizedPage` (`/unauthorized`)

### Phase 4: Authentication Pages
- [ ] Implement `AuthContext` with login, register, logout, and session persistence
- [ ] Implement `ProtectedRoute` and `RoleBasedRoute` guards
- [ ] Build `LoginPage` (`/login`) and `RegisterPage` (`/register`) with Zod validation and demo role quick-login

### Phase 5: Adopter Features
- [ ] Build `QuestionnairePage` (`/find-my-pet`) 3-step lifestyle & preferences form
- [ ] Build `RecommendationsPage` (`/recommendations`) with preferences bar, filters, match cards, matching reasons, and advisory disclaimer
- [ ] Build `AdoptionApplicationPage` (`/pets/:id/apply`) with validation
- [ ] Build `FavoritesPage` (`/favorites`) and `MyApplicationsPage` (`/my-applications`)
- [ ] Build `ProfilePage` (`/profile`)

### Phase 6: Pet Provider Features
- [ ] Build `ProviderDashboardPage` (`/provider/dashboard`) with KPI cards and Recharts chart
- [ ] Build `ProviderPetsPage` (`/provider/pets`) with availability & CRUD actions
- [ ] Build `PetForm` and wire `ProviderPetFormPage` for `/provider/pets/new` and `/provider/pets/:id/edit`
- [ ] Build `ProviderRequestsPage` (`/provider/requests`) and `ProviderRequestDetailPage` (`/provider/requests/:id`) with full lifecycle transitions

### Phase 7: Admin Features
- [ ] Build `AdminDashboardPage` (`/admin/dashboard`) with platform metrics and chart
- [ ] Build `AdminUsersPage` (`/admin/users`) and `AdminPetsPage` (`/admin/pets`)
- [ ] Build `AdminAdoptionsPage` (`/admin/adoptions`) and `AdminReportsPage` (`/admin/reports`)

### Phase 8: Mock Service Integration
- [ ] Create realistic `mockPets`, `mockUsers`, `mockAdoptions`, `mockRecommendations`, and `mockReports`
- [ ] Implement `api.ts` and service modules (`auth`, `pet`, `adoption`, `recommendation`, `user`, `report`)
- [ ] Connect all pages exclusively through service functions (no direct mock imports in UI components)

### Phase 9: Responsive Design and Testing
- [ ] Audit mobile (`375px`), tablet (`768px`), and desktop (`1440px`) layouts across all routes
- [ ] Verify keyboard navigation, semantic landmarks, and form error states
- [ ] Test all role journeys end-to-end with mock data

### Phase 10: Build Verification and Documentation
- [ ] Run `npx tsc --noEmit` and `npm run build` with zero errors
- [ ] Verify `.env.example` and `README.md` setup instructions

---

## 18. Acceptance Criteria

1. All essential routes render cleanly without console errors or TypeScript errors.
2. Visual design consistently reflects the unified PetConnect theme across public, adopter, provider, and admin views.
3. Unknown health/compatibility fields display `"Unknown"` / `"Not specified"`—never assumed safe.
4. Compatibility scores include matching reasons and an advisory disclaimer.
5. Adoption lifecycle transitions (`Pending` → `Under Review` → `Approved`/`Rejected` → `Completed`) update both application and pet availability (`Adopted`) in mock state.
6. `npm run build` succeeds cleanly.

---

## 19. Risks and Assumptions

| Risk / Assumption | Impact | Mitigation |
|---|---|---|
| **2-Week Timeline Compression** | High | Strictly defer secondary pages (`/about`, `/admin/reports`, `/admin/adoptions`) if Day 6 runs behind. |
| **CSV Dataset Schema Drift** | Medium | Document exact field mapping in `FRONTEND_ARCHITECTURE.md` and keep `Pet` interface centralized. |
| **Mock vs. Real Auth Mismatch** | Medium | Use standard JWT-shaped `{ user, token }` response in `auth.service.ts` so NestJS swap is seamless. |
| **Image Upload Without Backend** | Low | Use `URL.createObjectURL` + sample pet image presets during mock phase; swap to Cloudinary upload later. |

---

## 20. Features Excluded from Initial MVP

- Real-time WebSocket chat between adopters and providers
- Online payment gateway integration for adoption fees
- Support for species other than dogs and cats (e.g., birds, rabbits)
- Multi-language (i18n) support
- Native mobile app or PWA offline mode
- In-browser ML inference (strictly deferred to Python/FastAPI backend)
