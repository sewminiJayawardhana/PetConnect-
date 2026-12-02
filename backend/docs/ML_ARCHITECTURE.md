# PetConnect – ML Recommendation Service Architecture

> **Document Status:** Planning Phase – Awaiting Approval  
> **Service Root:** `ml-service/`  
> **Integration Role:** Internal Stateless Ranking Microservice behind NestJS

---

## 1. System & Service Integration Architecture

The Python FastAPI ML service is **internal-only**: it has no direct database access and is never called directly by the React frontend. NestJS acts as the security, database, and eligibility gateway.

```mermaid
flowchart LR
    FE["React + Vite Frontend"] -->|"POST /api/v1/recommendations/pets (JWT)"| API["NestJS RecommendationsModule"]
    API -->|"1. Query AVAILABLE pets"| DB[("Local PostgreSQL")]
    API -->|"2. Apply Mandatory Safety Filters"| API
    API -->|"3. POST /recommend (X-API-Key, timeout)"| ML["Python FastAPI ml-service"]
    ML -->|"4. Encode + NearestNeighbors Rank"| ML
    ML -->|"5. Ranked petIds + scores + reasons"| API
    API -.->|"Fallback if disabled/timeout"| RB["RuleBasedRecommendationStrategy"]
    API -->|"6. Verify IDs & return full Pet DTOs"| FE
```

---

## 2. `ml-service/` Folder Structure

```text
ml-service/
├── app/
│   ├── __init__.py
│   ├── main.py                  # FastAPI app, lifespan, exception handlers, /health
│   ├── config.py                # Pydantic settings (.env loading)
│   ├── api/
│   │   └── recommendation.py    # POST /recommend + X-API-Key dependency
│   ├── schemas/
│   │   ├── request.py           # RecommendRequest, AdopterPreferences, PetCandidate
│   │   └── response.py          # RecommendResponse, RankedPetResult
│   ├── services/
│   │   ├── preprocessing.py     # Shared encoding, scaling, missing-value & ANY handling
│   │   ├── similarity.py        # sklearn NearestNeighbors index & cosine distance -> score
│   │   ├── baseline.py          # Python rule-based baseline for offline evaluation
│   │   └── recommendation.py    # Orchestrates preprocessing -> similarity -> explanations
│   └── utils/
│       └── explanations.py      # Deterministic attribute-grounded matching reasons
├── datasets/
│   ├── raw/                     # Unmodified source CSVs
│   ├── processed/               # Cleaned dog/cat evaluation dataset
│   └── evaluation/              # 25 adopter test scenarios (JSON/CSV)
├── notebooks/
│   ├── 01_data_exploration.ipynb
│   ├── 02_data_preprocessing.ipynb
│   └── 03_recommendation_model.ipynb
├── tests/
│   ├── test_preprocessing.py
│   ├── test_similarity.py
│   └── test_api.py
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

---

## 3. Request & Response Flow (Sequence Diagram)

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant NJ as NestJS (RecommendationsService)
    participant DB as Local PostgreSQL
    participant ML as FastAPI (ml-service)

    FE->>NJ: POST /api/v1/recommendations/pets (JWT + 10 preferences)
    NJ->>DB: Fetch pets WHERE adoptionStatus = AVAILABLE
    DB-->>NJ: Candidate pets
    NJ->>NJ: Apply mandatory safety & housing filters
    alt ML_SERVICE_ENABLED=true
        NJ->>ML: POST /recommend (X-API-Key, preferences, eligible candidates, topK=5)
        alt FastAPI 200 OK within timeout
            ML-->>NJ: Ranked petIds, scores, matchingReasons, method="nearest_neighbors"
            NJ->>NJ: Validate petIds belong to eligible set & re-check availability
            NJ-->>FE: Ranked PetRecommendation[] (source="ml-service")
        else Timeout / Error
            NJ->>NJ: Run RuleBasedRecommendationStrategy
            NJ-->>FE: Ranked PetRecommendation[] (source="rule-based-fallback")
        end
    else ML_SERVICE_ENABLED=false
        NJ->>NJ: Run RuleBasedRecommendationStrategy
        NJ-->>FE: Ranked PetRecommendation[] (source="rule-based-fallback")
    end
```

---

## 4. FastAPI Endpoint Contracts

### `GET /health`
- **Auth:** Public (internal health check)
- **Response (`200 OK`):**
```json
{
  "status": "ok",
  "service": "petconnect-ml-service",
  "algorithmVersion": "1.0.0"
}
```

### `POST /recommend`
- **Auth:** `X-API-Key: <ML_SERVICE_API_KEY>` (validated when configured)
- **Request Body (`RecommendRequest`):**
```json
{
  "preferences": {
    "preferredPetType": "ANY",
    "preferredAgeRange": "YOUNG",
    "preferredSize": "SMALL",
    "homeType": "APARTMENT",
    "preferredEnergyLevel": "LOW",
    "previousExperience": "BEGINNER",
    "hasChildren": false,
    "hasOtherPets": false,
    "dailyTimeAvailableHours": 2.0,
    "preferredGroomingLevel": "LOW"
  },
  "candidates": [
    {
      "id": "uuid-1",
      "petType": "CAT",
      "ageMonths": 24,
      "size": "SMALL",
      "energyLevel": "LOW",
      "groomingLevel": "LOW",
      "dailyExerciseHours": 1.0,
      "apartmentFriendly": "YES",
      "goodWithChildren": "YES",
      "goodWithOtherPets": "UNKNOWN",
      "experienceRequired": "BEGINNER"
    }
  ],
  "topK": 5
}
```
- **Response Body (`RecommendResponse`, `200 OK`):**
```json
{
  "recommendations": [
    {
      "petId": "uuid-1",
      "compatibilityScore": 94,
      "matchingReasons": [
        "Matches your preferred small size",
        "Matches your low energy level preference",
        "Suitable for beginner pet owners"
      ]
    }
  ],
  "method": "nearest_neighbors",
  "algorithmVersion": "1.0.0"
}
```

---

## 5. Security & Privacy Boundaries

- **Zero PII Transmitted:** NestJS strips user emails, names, phone numbers, and passwords before calling `/recommend`.
- **No Direct DB Access:** `ml-service` never connects to PostgreSQL.
- **API Key & Size Guard:** FastAPI validates `X-API-Key` and enforces a reasonable candidate limit (e.g., max `500` candidates per request).
- **Mandatory Constraints Stay in NestJS:** Safety filters (`goodWithChildren=NO`, `goodWithOtherPets=NO`, `apartmentFriendly=NO`) are enforced in NestJS *before* ML ranking so a similarity score can never override household safety.
