"""FastAPI recommendation route with API key verification.

What this file does:
- Exposes the POST /recommend HTTP endpoint for the NestJS backend.
- Checks the X-API-Key header so unauthorized callers cannot use the ML service.
- Passes validated preferences and candidates to recommend_pets() and returns JSON.
"""

import logging
import secrets
from fastapi import APIRouter, Depends, Header, HTTPException, status

from app.config import Settings, get_settings
from app.schemas.request import RecommendRequest
from app.schemas.response import RecommendResponse
from app.services.recommendation import recommend_pets

logger = logging.getLogger(__name__)
router = APIRouter(tags=["Recommendations"])


def verify_api_key(
    x_api_key: str | None = Header(default=None, alias="X-API-Key"),
    settings: Settings = Depends(get_settings),
) -> None:
    """Validate service-to-service API key when configured in environment."""
    expected = settings.ml_service_api_key
    if not expected:
        return
    # compare_digest prevents timing attacks when comparing secret keys
    if not x_api_key or not secrets.compare_digest(x_api_key, expected):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing ML service API key",
        )


@router.post("/recommend", response_model=RecommendResponse, dependencies=[Depends(verify_api_key)])
def recommend(
    payload: RecommendRequest,
    settings: Settings = Depends(get_settings),
) -> RecommendResponse:
    """Rank eligible pets for an adopter and return top K recommendations."""
    # Log only counts (never log personal user data)
    logger.info(
        "Recommendation request received: candidates=%d topK=%d",
        len(payload.candidates),
        payload.topK,
    )
    prefs_dict = payload.preferences.model_dump()
    candidates_list = [c.model_dump() for c in payload.candidates]
    results = recommend_pets(prefs_dict, candidates_list, top_k=payload.topK)
    return RecommendResponse(
        recommendations=results,
        method="nearest_neighbors",
        algorithmVersion=settings.algorithm_version,
    )
