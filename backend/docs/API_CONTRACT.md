# PetConnect – REST API Contract (`/api/v1`)

> **Base URL:** `http://localhost:3000/api/v1`  
> **Swagger UI:** `http://localhost:3000/api/docs`  
> **Auth Header:** `Authorization: Bearer <accessToken>`

---

## 1. Standard Pagination & Error Format

### Pagination Query Params (`GET /pets`, `/admin/users`, `/admin/pets`, `/admin/adoptions`)
- `page` (default: `1`), `limit` (default: `12`, max: `50`)
- Response envelope for paginated lists:
```json
{
  "data": [],
  "meta": {
    "total": 24,
    "page": 1,
    "limit": 12,
    "totalPages": 2
  }
}
```

### Standard Error Response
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

---

## 2. Endpoints by Module

### 2.1 Authentication (`/auth`)
| Method | Route | Auth | Roles | Purpose | Status Codes |
|---|---|---|---|---|---|
| `POST` | `/auth/register` | Public | Visitor | Register `ADOPTER` or `PROVIDER` | `201`, `400`, `409` |
| `POST` | `/auth/login` | Public | Visitor | Authenticate & issue JWT | `200`, `401`, `403` |
| `GET` | `/auth/me` | JWT | All | Get current authenticated user | `200`, `401` |

**`POST /auth/login` Request & Response:**
```json
// Request
{ "email": "adopter@petconnect.lk", "password": "password123" }

// Response (200)
{
  "user": {
    "id": "uuid",
    "fullName": "Amaya Perera",
    "email": "adopter@petconnect.lk",
    "role": "ADOPTER",
    "accountStatus": "ACTIVE",
    "location": "Colombo"
  },
  "accessToken": "eyJhbGciOi..."
}
```

### 2.2 Users (`/users`)
| Method | Route | Auth | Roles | Purpose | Status Codes |
|---|---|---|---|---|---|
| `GET` | `/users/me` | JWT | All | Get own profile | `200`, `401` |
| `PATCH` | `/users/me` | JWT | All | Update `fullName`, `phone`, `location`, `bio` | `200`, `400` |

### 2.3 Providers (`/providers`)
| Method | Route | Auth | Roles | Purpose | Status Codes |
|---|---|---|---|---|---|
| `GET` | `/providers/me` | JWT | `PROVIDER` | Get provider profile | `200`, `404` |
| `PATCH` | `/providers/me` | JWT | `PROVIDER` | Update shelter/provider info | `200`, `400` |
| `GET` | `/providers/me/dashboard` | JWT | `PROVIDER` | KPI counts & status breakdown | `200` |
| `GET` | `/providers/me/pets` | JWT | `PROVIDER` | List provider's own pets | `200` |
| `GET` | `/providers/me/adoption-requests` | JWT | `PROVIDER` | List requests for owned pets (`?status=`) | `200` |

### 2.4 Pets & Images (`/pets`)
| Method | Route | Auth | Roles | Purpose | Status Codes |
|---|---|---|---|---|---|
| `GET` | `/pets` | Public | All | Search/filter/sort/paginate pets | `200` |
| `GET` | `/pets/:id` | Public | All | Get single pet details + provider contact | `200`, `404` |
| `POST` | `/pets` | JWT | `PROVIDER` | Create pet listing | `201`, `400`, `403` |
| `PATCH` | `/pets/:id` | JWT | `PROVIDER` (Owner) | Update owned pet | `200`, `403`, `404` |
| `DELETE` | `/pets/:id` | JWT | `PROVIDER` (Owner) | Archive/delete eligible pet | `200`, `403`, `409` |
| `PATCH` | `/pets/:id/status` | JWT | `PROVIDER` (Owner) | Update availability status | `200`, `400`, `403` |
| `POST` | `/pets/:id/images` | JWT | `PROVIDER` (Owner) | Upload up to 5 images (Multer → Cloudinary) | `201`, `400`, `403` |
| `DELETE` | `/pets/:id/images/:imageId` | JWT | `PROVIDER` (Owner) | Delete image from Cloudinary & DB | `200`, `403`, `404` |

**`GET /pets` Query Params:** `search`, `petType`, `size`, `energyLevel`, `ageGroup` (`YOUNG|ADULT|SENIOR`), `apartmentFriendlyOnly`, `goodWithChildrenOnly`, `goodWithOtherPetsOnly`, `status` (defaults to `AVAILABLE`), `sortBy` (`newest|age_asc|fee_asc|fee_desc`), `page`, `limit`.

### 2.5 Adopter Profiles & Favorites
| Method | Route | Auth | Roles | Purpose | Status Codes |
|---|---|---|---|---|---|
| `GET` | `/adopter-profiles/me` | JWT | `ADOPTER` | Get saved lifestyle profile | `200`, `404` |
| `PUT` | `/adopter-profiles/me` | JWT | `ADOPTER` | Upsert 10-field lifestyle profile | `200`, `400` |
| `GET` | `/favorites` | JWT | `ADOPTER` | List user's favorite pets | `200` |
| `POST` | `/favorites/:petId` | JWT | `ADOPTER` | Add pet to favorites (idempotent) | `201`, `404` |
| `DELETE` | `/favorites/:petId` | JWT | `ADOPTER` | Remove pet from favorites | `200`, `404` |

### 2.6 Adoption Applications (`/adoptions`)
| Method | Route | Auth | Roles | Purpose | Status Codes |
|---|---|---|---|---|---|
| `POST` | `/adoptions` | JWT | `ADOPTER` | Submit adoption application | `201`, `400`, `409` |
| `GET` | `/adoptions/me` | JWT | `ADOPTER` | Get adopter's application history | `200` |
| `GET` | `/adoptions/:id` | JWT | `ADOPTER` (Owner) / `PROVIDER` (Pet Owner) | Get single application + history | `200`, `403`, `404` |
| `PATCH` | `/adoptions/:id/status` | JWT | `PROVIDER` (Pet Owner) | Transition (`UNDER_REVIEW`, `APPROVED`, `REJECTED`) | `200`, `400`, `403`, `409` |
| `PATCH` | `/adoptions/:id/cancel` | JWT | `ADOPTER` (Owner) | Cancel application (`PENDING`/`UNDER_REVIEW`/`APPROVED`) | `200`, `400`, `403` |
| `PATCH` | `/adoptions/:id/complete` | JWT | `PROVIDER` (Pet Owner) | Confirm handover (`COMPLETED` + Pet `ADOPTED`) | `200`, `400`, `403` |

### 2.7 Recommendations (`/recommendations`)
| Method | Route | Auth | Roles | Purpose | Status Codes |
|---|---|---|---|---|---|
| `POST` | `/recommendations/pets` | JWT | `ADOPTER` | Return ranked pets + scores + reasons | `200`, `400` |

**Response Example (`200`):**
```json
{
  "source": "rule-based-fallback",
  "advisoryNotice": "Compatibility scores are recommendation estimates, not guarantees of adoption.",
  "recommendations": [
    {
      "pet": { "id": "uuid", "name": "Luna", "petType": "CAT" },
      "compatibilityScore": 91,
      "matchingReasons": [
        "Matches your cat preference",
        "Apartment friendly",
        "Low energy level fits your routine"
      ]
    }
  ]
}
```

### 2.8 Reports & Administration
| Method | Route | Auth | Roles | Purpose | Status Codes |
|---|---|---|---|---|---|
| `POST` | `/reports` | JWT | `ADOPTER`, `PROVIDER` | Report a suspicious/inappropriate pet listing | `201`, `400`, `404` |
| `GET` | `/admin/dashboard` | JWT | `ADMIN` | Platform KPIs | `200`, `403` |
| `GET` | `/admin/users` | JWT | `ADMIN` | List users | `200`, `403` |
| `PATCH` | `/admin/users/:id/status` | JWT | `ADMIN` | Activate / suspend user | `200`, `403`, `404` |
| `GET` | `/admin/pets` | JWT | `ADMIN` | List all pets | `200`, `403` |
| `PATCH` | `/admin/pets/:id/status` | JWT | `ADMIN` | Moderate pet status | `200`, `403` |
| `GET` | `/admin/adoptions` | JWT | `ADMIN` | Monitor all adoptions | `200`, `403` |
| `GET` | `/admin/reports` | JWT | `ADMIN` | List reports | `200`, `403` |
| `PATCH` | `/admin/reports/:id/status` | JWT | `ADMIN` | Resolve / dismiss report | `200`, `403` |

### 2.9 Health
- `GET /api/v1/health` (Public) → `200 OK` `{ "status": "ok", "database": "connected" }`

---

## 3. Frontend Page-to-Endpoint Mapping

| Frontend Page | Backend Endpoint(s) |
|---|---|
| `LandingPage` (`/`) | `GET /pets?status=AVAILABLE&limit=4` |
| `BrowsePetsPage` (`/pets`) | `GET /pets` |
| `PetDetailsPage` (`/pets/:id`) | `GET /pets/:id`, `POST /favorites/:petId`, `POST /reports` |
| `LoginPage` / `RegisterPage` | `POST /auth/login`, `POST /auth/register` |
| `QuestionnairePage` (`/find-my-pet`) | `PUT /adopter-profiles/me` |
| `RecommendationsPage` (`/recommendations`) | `POST /recommendations/pets` |
| `AdoptionApplicationPage` (`/pets/:id/apply`) | `POST /adoptions` |
| `FavoritesPage` (`/favorites`) | `GET /favorites`, `DELETE /favorites/:petId` |
| `MyApplicationsPage` (`/my-applications`) | `GET /adoptions/me`, `PATCH /adoptions/:id/cancel` |
| `ProfilePage` (`/profile`) | `GET /users/me`, `PATCH /users/me` |
| `ProviderDashboardPage` | `GET /providers/me/dashboard` |
| `ProviderPetsPage` / `ProviderPetFormPage` | `GET /providers/me/pets`, `POST /pets`, `PATCH /pets/:id`, `POST /pets/:id/images` |
| `ProviderRequestsPage` / `DetailPage` | `GET /providers/me/adoption-requests`, `PATCH /adoptions/:id/status`, `PATCH /adoptions/:id/complete` |
| `Admin*Page` | `GET /admin/dashboard`, `/admin/users`, `/admin/pets`, `/admin/adoptions`, `/admin/reports` |

---

## 4. Future Internal ML Service Contract (`FastAPI`)

**Endpoint:** `POST http://localhost:8000/predict` (Header: `X-API-Key: <ML_SERVICE_API_KEY>`)
- **Request:** `{ "preferences": { ...10 adopter fields }, "candidates": [ { "id": "uuid", "petType": "DOG", "size": "MEDIUM", "energyLevel": "LOW", "groomingLevel": "LOW", "dailyExerciseHours": 1.0, "ageMonths": 24, "apartmentFriendly": "YES", "goodWithChildren": "YES", "goodWithOtherPets": "YES", "experienceRequired": "BEGINNER" } ] }`
- **Response (`200`):** `{ "results": [ { "petId": "uuid", "compatibilityScore": 92, "matchingReasons": ["Apartment friendly", "Matches low energy preference"] } ] }`
