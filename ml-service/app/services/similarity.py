"""Nearest-neighbor similarity ranking using Scikit-learn NearestNeighbors.

What this file does:
1. Turns each available pet into a list of 11 numbers (using preprocessing.py).
2. Turns the adopter's preferences into a list of 11 numbers in the same format.
3. Plots all pets on a mathematical "map" and uses Scikit-learn's NearestNeighbors
   to measure how close each pet is to the adopter's preferences.
4. Converts the distance into a 0-100 compatibility score and sorts the best matches.
"""

from __future__ import annotations

from typing import Any, Mapping, Sequence
import numpy as np
from sklearn.neighbors import NearestNeighbors

from app.services.preprocessing import encode_adopter_vector, encode_pet_vector


def distance_to_similarity_score(cosine_distance: float) -> int:
    """Convert cosine distance (0 = identical, 1 = completely different) into a 0-100 score."""
    # Guard against NaN (Not a Number) just in case an all-zero vector ever occurs
    if np.isnan(cosine_distance):
        return 50
    # Clamp distance between 0.0 and 1.0, then flip it so smaller distance = higher score
    clamped = max(0.0, min(1.0, float(cosine_distance)))
    return int(round((1.0 - clamped) * 100.0))


def rank_candidates_nearest_neighbors(
    preferences: Mapping[str, Any],
    candidates: Sequence[Mapping[str, Any]],
    top_k: int = 5,
) -> list[tuple[Mapping[str, Any], int]]:
    """Fit NearestNeighbors dynamically on eligible candidates and return top_k matches."""
    # Edge case: if no pets are eligible or top_k <= 0, return an empty list safely
    if not candidates or top_k <= 0:
        return []

    # Step 1: Stack every pet's 11-number vector into a 2D table (rows = pets, cols = 11 features)
    pet_vectors = np.vstack([encode_pet_vector(pet) for pet in candidates])

    # Step 2: Convert adopter preferences into a single 1x11 row vector
    adopter_vector = encode_adopter_vector(preferences).reshape(1, -1)

    # Step 3: Fit the NearestNeighbors index on all eligible pets right now
    # (We fit on all candidates so tie-breaking happens before slicing to top_k)
    nn = NearestNeighbors(n_neighbors=len(candidates), metric="cosine")
    nn.fit(pet_vectors)

    # Step 4: Ask NearestNeighbors for distances from the adopter star to every pet dot
    distances, indices = nn.kneighbors(adopter_vector)

    # Step 5: Pair each pet with its 0-100 similarity score
    scored: list[tuple[Mapping[str, Any], int]] = []
    for dist, idx in zip(distances[0], indices[0]):
        pet = candidates[int(idx)]
        score = distance_to_similarity_score(float(dist))
        scored.append((pet, score))

    # Step 6: Sort deterministically (highest score first; if tied, sort by pet id)
    scored.sort(key=lambda item: (-item[1], str(item[0].get("id", ""))))
    return scored[:top_k]
