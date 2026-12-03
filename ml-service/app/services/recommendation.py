"""High-level recommendation orchestrator combining NearestNeighbors and explanations.

What this file does:
1. Removes any duplicate pet IDs from the incoming candidate list.
2. Calls NearestNeighbors ranking (similarity.py) to get the top K pets.
3. Calls generate_matching_reasons (explanations.py) to explain why each pet matched.
4. Returns the final list of { petId, compatibilityScore, matchingReasons } objects.
"""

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
    # Keep track of seen IDs so the same pet is never ranked twice
    seen_ids: set[str] = set()
    unique_candidates: list[Mapping[str, Any]] = []
    for pet in candidates:
        pet_id = str(pet.get("id", "")).strip()
        if not pet_id or pet_id in seen_ids:
            continue
        seen_ids.add(pet_id)
        unique_candidates.append(pet)

    # Rank unique eligible pets using Scikit-learn NearestNeighbors
    ranked = rank_candidates_nearest_neighbors(preferences, unique_candidates, top_k=top_k)

    # Build the clean response objects with human-readable reasons
    return [
        {
            "petId": str(pet["id"]),
            "compatibilityScore": score,
            "matchingReasons": generate_matching_reasons(preferences, pet),
        }
        for pet, score in ranked
    ]
