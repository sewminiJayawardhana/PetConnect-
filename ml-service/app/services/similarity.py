"""Nearest-neighbor similarity ranking using Scikit-learn NearestNeighbors."""

from __future__ import annotations

from typing import Any, Mapping, Sequence
import numpy as np
from sklearn.neighbors import NearestNeighbors

from app.services.preprocessing import encode_adopter_vector, encode_pet_vector


def distance_to_similarity_score(cosine_distance: float) -> int:
    """Convert cosine distance in [0, 2] (usually [0, 1] for non-negative vectors)
    into a bounded 0-100 advisory similarity score.
    """
    if np.isnan(cosine_distance):
        return 50
    clamped = max(0.0, min(1.0, float(cosine_distance)))
    return int(round((1.0 - clamped) * 100.0))


def rank_candidates_nearest_neighbors(
    preferences: Mapping[str, Any],
    candidates: Sequence[Mapping[str, Any]],
    top_k: int = 5,
) -> list[tuple[Mapping[str, Any], int]]:
    """Fit NearestNeighbors dynamically on eligible candidates and return top_k
    (candidate, similarity_score) pairs sorted deterministically.
    """
    if not candidates or top_k <= 0:
        return []

    pet_vectors = np.vstack([encode_pet_vector(pet) for pet in candidates])
    adopter_vector = encode_adopter_vector(preferences).reshape(1, -1)

    # Fit on all eligible candidates so deterministic tie-breaking runs before top_k slicing.
    nn = NearestNeighbors(n_neighbors=len(candidates), metric="cosine")
    nn.fit(pet_vectors)
    distances, indices = nn.kneighbors(adopter_vector)

    scored: list[tuple[Mapping[str, Any], int]] = []
    for dist, idx in zip(distances[0], indices[0]):
        pet = candidates[int(idx)]
        score = distance_to_similarity_score(float(dist))
        scored.append((pet, score))

    # Deterministic tie-breaking: highest score first, then pet id ascending
    scored.sort(key=lambda item: (-item[1], str(item[0].get("id", ""))))
    return scored[:top_k]
