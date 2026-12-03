"""Pydantic response schemas for FastAPI endpoints."""

from pydantic import BaseModel, Field


class RankedPetResult(BaseModel):
    petId: str
    compatibilityScore: int = Field(..., ge=0, le=100)
    matchingReasons: list[str]


class RecommendResponse(BaseModel):
    recommendations: list[RankedPetResult]
    method: str = "nearest_neighbors"
    algorithmVersion: str


class HealthResponse(BaseModel):
    status: str = "ok"
    service: str = "petconnect-ml-service"
    algorithmVersion: str
