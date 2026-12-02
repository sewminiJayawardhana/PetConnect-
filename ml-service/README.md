# PetConnect ML Recommendation Service

Internal Python + FastAPI + Scikit-learn (`NearestNeighbors`) microservice for content-based pet recommendations.

## Setup

```bash
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
cp .env.example .env
```

## Run Service (Phase 6+)

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

## Run Tests (Phase 9+)

```bash
pytest
```
