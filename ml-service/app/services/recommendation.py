"""High-level recommendation orchestrator combining NearestNeighbors and explanations."""

from __future__ import annotations

from typing import Any, Mapping, Sequence

from app.services.similarity import rank_candidates_nearest_neighbors
from app.utils.explanations import generate_matching_reasons


def recommend_pets(
    preferences: Mapping[str, Any],
    candidates: Sequence[Mapping[str, Any]],
    top_k: int = 5,
) -> list[dict[str, Any]]:
    """Deduplicate candidates by id, rank with NearestNeighbors, and attach explanations."""
    seen_ids: set[str] = set()
    unique_candidates: list[Mapping[str, Any]] = []
    for pet in candidates:
        pet_id = str(pet.get("id", "")).strip()
        if not pet_id or pet_id in seen_ids:
            continue
        seen_ids.add(pet_id)
        unique_candidates.append(pet)

    ranked = rank_candidates_nearest_neighbors(preferences, unique_candidates, top_k=top_k)

    return [
        {
            "petId": str(pet["id"]),
            "compatibilityScore": score,
            "matchingReasons": generate_matching_reasons(preferences, pet),
        }
        for pet, score in ranked
    ]
