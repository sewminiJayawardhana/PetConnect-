# PetConnect – ML Recommendation Service Implementation Plan

> **Document Status:** Planning Phase – Awaiting Approval  
> **Target Service Folder:** `ml-service/` (separate Python FastAPI service in workspace root)  
> **Algorithm:** Rule-Based Eligibility Filtering (NestJS) + Nearest-Neighbor Similarity Ranking (`sklearn.neighbors.NearestNeighbors`)

---

## 1. Beginner-Friendly ML Concepts Explained

Before writing code, here are the core Machine Learning ideas used in this project:

1. **Content-Based Recommendation (vs. Supervised Prediction):**
   - Instead of predicting *"will this pet be adopted?"* (`AdoptionLikelihood` — which we intentionally exclude), we match **what a pet is like** (size, energy, grooming, exercise needs, age) with **what the adopter wants**.
2. **Fitting a Nearest-Neighbor Index vs. Training a Supervised Model:**
   - A **supervised model** (like Logistic Regression or Random Forest) learns patterns from historical labeled outcomes (`y = 0 or 1`) and saves a trained `.pkl` file.
   - **`NearestNeighbors` is unsupervised / instance-based**: it does **not** learn weights from past adoptions. Instead, it plots each currently available pet as a point in multi-dimensional numerical space, plots the adopter's preferences as a point in the *exact same* space, and measures geometric distance (like Cosine Distance) to find the closest matches.
   - Because available pets change whenever shelters add or adopt pets, we **fit the index dynamically** on the currently eligible pets passed from NestJS—so no stale `.pkl` model file is needed!
3. **Why Feature Encoding & Scaling Matter:**
   - Computers only measure distances between **numbers**, not words like `"SMALL"` or `"HIGH"`.
   - **Ordinal Encoding** converts ordered categories (`LOW < MEDIUM < HIGH` → `0, 1, 2`) while preserving their natural order.
   - **One-Hot Encoding** converts unordered categories (`DOG` vs `CAT`) into separate `0/1` columns so we don't falsely claim `CAT > DOG`.
   - **Feature Scaling (`MinMaxScaler` / `[0, 1]` normalization)** ensures `AgeMonths` (e.g., `1–144`) doesn't overwhelm `EnergyLevel` (`0–2`) in distance calculations.

---

## 2. Existing Project & Dataset Analysis

### 2.1 Existing System Inspection
- **Frontend (`QuestionnairePage.tsx`, `RecommendationsPage.tsx`):** Collects 10 inputs (`preferredPetType`, `preferredAgeRange`, `preferredSize`, `homeType`, `preferredEnergyLevel`, `previousExperience`, `hasChildren`, `hasOtherPets`, `dailyTimeAvailableHours`, `preferredGroomingLevel`) and calls `POST /api/v1/recommendations/pets`.
- **Backend (`RecommendationsService`, `MlClientService`):** Already filters `AVAILABLE` pets, applies safety filters (`hasChildren`, `hasOtherPets`, `APARTMENT`), and falls back to `RuleBasedRecommendationStrategy`.
- **Identified Gaps to Address in Integration (Phases 7–8):**
  1. `MlClientService` currently calls `POST /predict` expecting `{ results }`; we will update it to `POST /recommend` with `{ recommendations, method, algorithmVersion }` and `topK` (default `5`).
  2. `RecommendationsService` should validate returned `petId`s against the eligible set, re-check availability, and slice to `topK`.
  3. `RecommendationsPage.tsx` should display an explicit error state (with retry) and show whether results came from the ML service or rule-based fallback.

### 2.2 CSV Dataset Inspection Findings
From inspecting the pet dataset (`PET00001`–`PET00021` sample + `backend/datasets/pets.csv`):
- **Non-MVP Species:** Contains `RABBIT`, `HAMSTER`, `PARROT` → must be filtered to `DOG` and `CAT` only.
- **Missing Numerical Values:** Real shelter rows (e.g. `PetFinder` rows `PET00003`, `PET00007`) have empty `AgeMonths` and `WeightKg`, while `AgeGroup` (`BABY`, `YOUNG`, `ADULT`, `SENIOR`) is present → preprocessing will map `AgeGroup` to representative `AgeMonths` when `AgeMonths` is missing.
- **High `UNKNOWN` Rate:** Many rows have `UNKNOWN` for `ApartmentFriendly`, `GoodWithChildren`, `GoodWithOtherPets`. Unknown safety flags must **never** be treated as `YES`.
- **Synthetic Provenance:** `IsSyntheticRecord=True` and `RecordPurpose=OFFLINE_ML_ONLY` mean offline evaluation metrics only measure algorithmic behavior on synthetic scenarios, not real-world adoption success.

---

## 3. Feature Selection & Preprocessing Decisions

| Feature | Source (Pet / Adopter) | Encoding / Scaling | Missing / `ANY` Handling |
|---|---|---|---|
| `petType` | `DOG`, `CAT` / `ANY \| DOG \| CAT` | One-hot (`is_dog`, `is_cat`) | If `ANY`, set both `0.5` (neutral) |
| `ageMonths` / `preferredAgeRange` | Numeric months / `ANY \| PUPPY_KITTEN \| YOUNG \| ADULT \| SENIOR` | Scaled to `[0, 1]` (capped at `120` mo) | If `AgeMonths` missing, infer from `AgeGroup`; if `ANY`, match pet's value (zero penalty) |
| `size` | `SMALL`, `MEDIUM`, `LARGE` | Ordinal `0, 0.5, 1.0` | If `ANY`, match pet's value (zero penalty) |
| `energyLevel` | `LOW`, `MEDIUM`, `HIGH` | Ordinal `0, 0.5, 1.0` | Required; default `MEDIUM` (`0.5`) if missing |
| `groomingLevel` | `LOW`, `MEDIUM`, `HIGH` | Ordinal `0, 0.5, 1.0` | Required; default `LOW` (`0.0`) if missing |
| `dailyExerciseHours` | Numeric `0.5–8.0` / `dailyTimeAvailableHours` | Scaled `[0, 1]` (capped at `4.0` hrs) | Median/default `1.5` hrs if missing |
| `experienceRequired` | `BEGINNER`, `INTERMEDIATE`, `EXPERIENCED` | Ordinal `0, 0.5, 1.0` | Adopter `BEGINNER` → `0.0`, `EXPERIENCED` → `1.0` |
| `apartmentFriendly` | `YES`, `NO`, `UNKNOWN` | `YES=1.0, UNKNOWN=0.5, NO=0.0` | Adopter `APARTMENT` → `1.0`, `HOUSE_WITH_GARDEN` → `0.5` |
| `goodWithChildren` | `YES`, `NO`, `UNKNOWN` | `YES=1.0, UNKNOWN=0.5, NO=0.0` | Adopter `hasChildren=true` → `1.0`, `false` → `0.5` |
| `goodWithOtherPets` | `YES`, `NO`, `UNKNOWN` | `YES=1.0, UNKNOWN=0.5, NO=0.0` | Adopter `hasOtherPets=true` → `1.0`, `false` → `0.5` |

*Configurable weights can be applied per feature (e.g., `1.5x` on `energyLevel` and `size`, `1.2x` on `age`, `1.0x` on others) in `app/services/preprocessing.py`.*

---

## 4. Nearest-Neighbor Algorithm & Similarity Scoring

1. **Metric:** Cosine distance (`metric='cosine'`) via `sklearn.neighbors.NearestNeighbors(n_neighbors=min(top_k, len(candidates)), metric='cosine')`.
2. **Score Conversion:** Cosine distance $d \in [0, 2]$ (for non-negative vectors in `[0, 1]`, $d \in [0, 1]$). Similarity score is computed as:
   $$\text{score} = \text{round}(\max(0, \min(100, (1 - d) \times 100)))$$
3. **Deterministic Tie-Breaking:** Sort by `(-compatibilityScore, petId)` so identical distances always produce a stable, reproducible order.
4. **Edge Cases Handled:**
   - `0` eligible candidates → return `{ recommendations: [], method: "nearest_neighbors", algorithmVersion: "1.0.0" }` (`200 OK`).
   - Fewer than `topK` candidates → set `n_neighbors = len(candidates)` and return all ranked candidates.
   - Duplicate `petId`s in request → reject with `400 Bad Request` or deduplicate cleanly.

---

## 5. Baseline & Offline Evaluation Plan

- **Baseline:** Equivalent Python implementation of NestJS `RuleBasedRecommendationStrategy` in `app/services/baseline.py`.
- **Test Scenarios:** 25 diverse adopter personas (e.g., *Apartment Beginner*, *Active Runner with Garden*, *Family with Young Kids*, *Senior Cat Lover*, *No-Preference Browser*) evaluated against the cleaned dataset.
- **Metrics Measured (No Fabricated Numbers):**
  - Eligibility constraint violation rate (target: `0%`)
  - Top-5 relevance agreement against independent expert-defined relevance labels
  - Ranking consistency & deterministic tie-breaking
  - Average & P95 response latency (`ms`)
  - Edge-case pass rate (empty list, `<5` candidates, `UNKNOWN` attributes)

---

## 6. Phased Implementation Plan & Checklist

> **Rule:** Implement **one phase at a time**, update this checklist after each phase, and wait for user approval before starting the next phase.

### Phase 1: Python Environment and Project Initialization
- [x] Create `ml-service/` directory structure, `.venv`, `requirements.txt`, `.env.example`, `.gitignore`, and `README.md`
- [x] Verify FastAPI, Uvicorn, Scikit-learn, Pandas, Pytest, and HTTPX imports

### Phase 2: Dataset Exploration and Quality Analysis
- [x] Save raw CSV under `ml-service/datasets/raw/` without modifying original data
- [x] Create `notebooks/01_data_exploration.ipynb` (shape, types, missingness, duplicates, distributions, plausibility checks)

### Phase 3: Data Cleaning and Feature Preprocessing
- [x] Create `notebooks/02_data_preprocessing.ipynb` and `app/services/preprocessing.py`
- [x] Handle `DOG`/`CAT` filtering, `AgeGroup` → `AgeMonths` fallback, `UNKNOWN` flags, encoding, scaling, and `ANY` preferences
- [x] Export cleaned offline evaluation dataset to `ml-service/datasets/processed/`

### Phase 4: Nearest-Neighbor Recommendation Engine
- [x] Create `notebooks/03_recommendation_model.ipynb`
- [x] Implement `app/services/similarity.py`, `app/utils/explanations.py`, and `app/services/recommendation.py`

### Phase 5: Baseline Comparison and Evaluation
- [x] Implement `app/services/baseline.py`
- [x] Create 25 adopter evaluation scenarios in `ml-service/datasets/evaluation/` and run comparison script/notebook

### Phase 6: FastAPI Endpoint Implementation
- [x] Implement `app/config.py`, `app/schemas/request.py`, `app/schemas/response.py`, `app/api/recommendation.py`, and `app/main.py`
- [x] Implement `GET /health` and `POST /recommend` with `X-API-Key` auth, request limits, and Swagger docs

### Phase 7: NestJS Backend Integration
- [ ] Update `backend/src/integrations/ml/ml-client.service.ts` to call `POST /recommend`
- [ ] Update `backend/src/modules/recommendations/recommendations.service.ts` to pass `topK`, validate returned IDs, re-check availability, and preserve rule-based fallback

### Phase 8: Frontend Integration
- [ ] Inspect & enhance `RecommendationsPage.tsx` error/fallback indicator while preserving UI design

### Phase 9: Unit, Integration, and End-to-End Testing
- [ ] Write Pytest unit & FastAPI HTTPX tests in `ml-service/tests/`
- [ ] Verify NestJS fallback/timeout tests and end-to-end flow

### Phase 10: Documentation and Final Verification
- [ ] Finalize `ml-service/README.md`, `.env.example`, evaluation summary, and known limitations

---

## 7. Acceptance Criteria

1. `GET /health` returns `200 OK`; `POST /recommend` requires valid `X-API-Key` when configured.
2. `NearestNeighbors` ranks eligible pets deterministically with bounded `[0, 100]` similarity scores and accurate attribute-based explanations.
3. NestJS enforces all safety/eligibility filters before calling FastAPI, and seamlessly falls back to `rule-based-fallback` if FastAPI is disabled or times out.
4. Core adoption workflow remains 100% functional when `ml-service` is offline.
