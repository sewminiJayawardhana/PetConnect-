"""Pydantic request schemas aligned with NestJS RecommendationsModule."""

from typing import Literal
from pydantic import BaseModel, Field, model_validator


class AdopterPreferences(BaseModel):
    preferredPetType: Literal["ANY", "DOG", "CAT"] = "ANY"
    preferredAgeRange: Literal["ANY", "PUPPY_KITTEN", "YOUNG", "ADULT", "SENIOR"] = "ANY"
    preferredSize: Literal["ANY", "SMALL", "MEDIUM", "LARGE"] = "ANY"
    homeType: Literal["APARTMENT", "HOUSE_WITH_GARDEN"] = "APARTMENT"
    preferredEnergyLevel: Literal["LOW", "MEDIUM", "HIGH"] = "MEDIUM"
    previousExperience: Literal["BEGINNER", "EXPERIENCED"] = "BEGINNER"
    hasChildren: bool = False
    hasOtherPets: bool = False
    dailyTimeAvailableHours: float = Field(default=2.0, ge=0.5, le=12.0)
    preferredGroomingLevel: Literal["LOW", "MEDIUM", "HIGH"] = "LOW"


class PetCandidate(BaseModel):
    id: str = Field(..., min_length=1)
    petType: Literal["DOG", "CAT"]
    ageMonths: float | None = Field(default=None, ge=0, le=300)
    ageGroup: str | None = None
    size: Literal["SMALL", "MEDIUM", "LARGE"] = "MEDIUM"
    energyLevel: Literal["LOW", "MEDIUM", "HIGH"] = "MEDIUM"
    groomingLevel: Literal["LOW", "MEDIUM", "HIGH"] = "LOW"
    dailyExerciseHours: float = Field(default=1.0, ge=0.0, le=8.0)
    apartmentFriendly: Literal["YES", "NO", "UNKNOWN"] = "UNKNOWN"
    goodWithChildren: Literal["YES", "NO", "UNKNOWN"] = "UNKNOWN"
    goodWithOtherPets: Literal["YES", "NO", "UNKNOWN"] = "UNKNOWN"
    experienceRequired: Literal["BEGINNER", "INTERMEDIATE", "EXPERIENCED"] = "BEGINNER"


class RecommendRequest(BaseModel):
    preferences: AdopterPreferences
    candidates: list[PetCandidate] = Field(default_factory=list, max_length=500)
    topK: int = Field(default=5, ge=1, le=50)

    @model_validator(mode="after")
    def validate_unique_ids(self) -> "RecommendRequest":
        ids = [c.id for c in self.candidates]
        if len(ids) != len(set(ids)):
            raise ValueError("Duplicate pet IDs are not allowed in candidates")
        return self
