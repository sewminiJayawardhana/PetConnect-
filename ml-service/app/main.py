"""FastAPI application entrypoint for PetConnect ML Recommendation Service."""

import logging
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.api.recommendation import router as recommendation_router
from app.config import get_settings
from app.schemas.response import HealthResponse

settings = get_settings()
logging.basicConfig(level=getattr(logging, settings.log_level.upper(), logging.INFO))

app = FastAPI(
    title="PetConnect ML Recommendation Service",
    description="Content-based pet recommendation microservice using NearestNeighbors.",
    version=settings.algorithm_version,
)

app.include_router(recommendation_router)


@app.get("/health", response_model=HealthResponse, tags=["Health"])
def health() -> HealthResponse:
    return HealthResponse(algorithmVersion=settings.algorithm_version)


@app.exception_handler(Exception)
async def unhandled_exception_handler(_request: Request, exc: Exception) -> JSONResponse:
    logging.getLogger(__name__).error("Unhandled ML service error: %s", type(exc).__name__)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal ML service error"},
    )
