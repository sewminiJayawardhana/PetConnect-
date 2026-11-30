# PetConnect – ML Recommendation Service Implementation Plan

> **Scope:** Phase 12 (Separate Python FastAPI Microservice)  
> **Approach:** Rule-Based Eligibility Filtering + Nearest-Neighbor Similarity Ranking  
> **Important:** Do NOT implement during the NestJS core backend phase.

---

## 1. Problem Definition

Help adopters discover suitable dogs and cats by ranking available pets according to lifestyle compatibility. The system computes **advisory similarity scores (0–100)** and human-readable **matching reasons**—it does **not** predict adoption likelihood or make approval decisions.

---

## 2. Dataset & Quality Checks

- **Source:** Extended pet adoption CSV dataset (`PetID`, `PetType`, `Breed`, `AgeMonths`, `Color`, `Size`, `WeightKg`, `Vaccinated`, `HealthCondition`, `TimeInShelterDays`, `AdoptionFee`, `PreviousOwner`, plus `EnergyLevel`, `Temperament`, `ApartmentFriendly`, `GoodWithChildren`, `GoodWithOtherPets`, `ExperienceRequired`, `DailyExerciseHours`, `GroomingLevel`, `TrainingRequired`).
- **Excluded Field:** `AdoptionLikelihood` is strictly excluded from ML features and training.
- **Quality Checks:** Validate species (`DOG`/`CAT`), check for missing values, clamp/flag outliers (`AgeMonths > 0`, `DailyExerciseHours` in `0.5–8`), and preserve `UNKNOWN` flags without imputing `"YES"`.

---

## 3. Two-Stage Recommendation Pipeline

### Stage 1: Mandatory Eligibility Filtering (Executed in NestJS before calling ML)
1. Only `adoptionStatus === 'AVAILABLE'` pets are eligible.
2. If adopter selected a specific species (`DOG` or `CAT`), filter or strongly prioritize accordingly.
3. **Safety-First Filtering:**
   - If `hasChildren === true`, exclude pets with `goodWithChildren === 'NO'`.
   - If `hasOtherPets === true`, exclude pets with `goodWithOtherPets === 'NO'`.
   - If `homeType === 'APARTMENT'`, exclude pets with `apartmentFriendly === 'NO'`.

### Stage 2: Feature Encoding, Scaling & Nearest-Neighbor Ranking (FastAPI + Scikit-learn)
- **Selected Features:** `petType`, `ageGroup` (derived from `ageMonths`), `size`, `energyLevel`, `groomingLevel`, `dailyExerciseHours`, `experienceRequired`, `apartmentFriendly`, `goodWithChildren`, `goodWithOtherPets`.
- **Encoding & Scaling:**
  - Ordinal encoding for ordered scales (`size`: Small=1, Medium=2, Large=3; `energyLevel` / `groomingLevel`: Low=1, Medium=2, High=3; `experienceRequired`: Beginner=1, Intermediate=2, Experienced=3).
  - One-hot encoding for `petType`.
  - `StandardScaler` / `MinMaxScaler` so `dailyExerciseHours` does not dominate categorical scales.
- **Algorithm:** `sklearn.neighbors.NearestNeighbors` using **cosine similarity** (or weighted Euclidean distance) between the adopter's encoded preference vector and candidate pet vectors.
- **Similarity Score:** Convert distance `d` to a 0–100 score (e.g., `round((1 - normalized_distance) * 100)` clamped to `[35, 98]`).
- **Matching Explanations:** Deterministic rule checks compare the top-aligned features (e.g., matching species, matching energy level, apartment-friendly, beginner-friendly) and return 2–3 concise reasons.

---

## 4. Rule-Based Baseline & Fallback Strategy

- During Phases 1–11 (and whenever `ML_SERVICE_ENABLED=false` or the FastAPI request times out after `ML_REQUEST_TIMEOUT_MS=5000`), NestJS runs its built-in TypeScript `RuleBasedRecommendationStrategy` using the exact same eligibility filters and weighted attribute scoring.
- NestJS never exposes FastAPI directly to the browser and never gives FastAPI direct PostgreSQL credentials.

---

## 5. Evaluation Strategy & Known Limitations

- **Evaluation (Jupyter + Pytest):** Use synthetic adopter personas (e.g., *Apartment Beginner*, *Active Family with Kids*, *Quiet Senior Home*) to verify ranking relevance, safety filter compliance, and latency (`< 200ms`).
- **Known Limitations:** Synthetic dataset attributes do not prove real-world adoption success; `UNKNOWN` compatibility flags reduce certainty and must be surfaced honestly to adopters.

---

## 6. ML Implementation Checklist (Phase 12)
- [ ] Explore and clean extended CSV dataset in Jupyter Notebook
- [ ] Build Scikit-learn preprocessing + `NearestNeighbors` ranking pipeline
- [ ] Implement FastAPI service (`/predict`, `/health`) with Pydantic schemas & `X-API-Key` auth
- [ ] Write Pytest tests for safety filters, scoring bounds, and edge cases
- [ ] Enable `ML_SERVICE_ENABLED=true` in NestJS and verify live integration + timeout fallback
