"""Rule-based baseline matching NestJS RuleBasedRecommendationStrategy."""

from __future__ import annotations

from typing import Any, Mapping, Sequence


def apply_eligibility_filters(
    preferences: Mapping[str, Any],
    pets: Sequence[Mapping[str, Any]],
) -> list[Mapping[str, Any]]:
    """Mirror NestJS mandatory safety & species eligibility filtering."""
    pref_type = str(preferences.get("preferredPetType", "ANY")).upper()
    has_children = bool(preferences.get("hasChildren", False))
    has_other_pets = bool(preferences.get("hasOtherPets", False))
    home_type = str(preferences.get("homeType", "APARTMENT")).upper()

    eligible: list[Mapping[str, Any]] = []
    for pet in pets:
        if pref_type != "ANY" and str(pet.get("petType", "")).upper() != pref_type:
            continue
        if has_children and str(pet.get("goodWithChildren", "")).upper() == "NO":
            continue
        if has_other_pets and str(pet.get("goodWithOtherPets", "")).upper() == "NO":
            continue
        if home_type == "APARTMENT" and str(pet.get("apartmentFriendly", "")).upper() == "NO":
            continue
        eligible.append(pet)
    return eligible


def rank_candidates_baseline(
    preferences: Mapping[str, Any],
    candidates: Sequence[Mapping[str, Any]],
    top_k: int = 5,
) -> list[dict[str, Any]]:
    """Score and rank candidates using the NestJS rule-based fallback logic."""
    if not candidates or top_k <= 0:
        return []

    scored: list[tuple[str, int, list[str]]] = []
    pref_type = str(preferences.get("preferredPetType", "ANY")).upper()
    home_type = str(preferences.get("homeType", "APARTMENT")).upper()
    pref_energy = str(preferences.get("preferredEnergyLevel", "MEDIUM")).upper()
    pref_exp = str(preferences.get("previousExperience", "BEGINNER")).upper()
    pref_size = str(preferences.get("preferredSize", "ANY")).upper()
    pref_groom = str(preferences.get("preferredGroomingLevel", "LOW")).upper()
    has_children = bool(preferences.get("hasChildren", False))
    has_other_pets = bool(preferences.get("hasOtherPets", False))

    for pet in candidates:
        score = 55
        reasons: list[str] = []
        pet_type = str(pet.get("petType", "")).upper()

        if pref_type == "ANY" or pet_type == pref_type:
            score += 12
            reasons.append(f"Matches your {pet_type.lower()} preference")

        if home_type == "APARTMENT":
            if str(pet.get("apartmentFriendly", "")).upper() == "YES":
                score += 10
                reasons.append("Apartment friendly")
        else:
            score += 6

        if str(pet.get("energyLevel", "")).upper() == pref_energy:
            score += 10
            reasons.append(f"{pref_energy.lower()} energy level fits your routine")

        if has_children and str(pet.get("goodWithChildren", "")).upper() == "YES":
            score += 8
            reasons.append("Good with children")

        if has_other_pets and str(pet.get("goodWithOtherPets", "")).upper() == "YES":
            score += 6
            reasons.append("Gets along with other pets")

        if pref_exp == "BEGINNER" and str(pet.get("experienceRequired", "")).upper() == "BEGINNER":
            score += 7
            reasons.append("Suitable for first-time owners")

        if pref_size == "ANY" or str(pet.get("size", "")).upper() == pref_size:
            score += 4

        if str(pet.get("groomingLevel", "")).upper() == pref_groom:
            score += 4

        clamped = max(35, min(98, score))
        if not reasons:
            reasons.append("Balanced temperament and care profile")

        scored.append((str(pet["id"]), clamped, reasons[:3]))

    scored.sort(key=lambda item: (-item[1], item[0]))
    return [
        {"petId": pid, "compatibilityScore": sc, "matchingReasons": rsn}
        for pid, sc, rsn in scored[:top_k]
    ]
