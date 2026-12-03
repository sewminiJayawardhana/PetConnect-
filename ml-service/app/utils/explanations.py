"""Attribute-grounded, honest recommendation explanations.

What this file does:
- Compares the adopter's preferences against a matched pet's actual attributes
  (species, size, energy, age range, grooming, apartment-friendliness, experience).
- Builds up to 3 short, honest reasons explaining why the pet scored well.
- Never guesses or claims safety when a flag is UNKNOWN.
"""

from __future__ import annotations

from typing import Any, Mapping

from app.services.preprocessing import resolve_age_months


def _matches_age_range(age_months: float, preferred_range: str) -> bool:
    """Check if a pet's age in months falls inside the adopter's chosen age bucket."""
    if preferred_range == "PUPPY_KITTEN":
        return age_months < 12
    if preferred_range == "YOUNG":
        return 12 <= age_months < 36
    if preferred_range == "ADULT":
        return 36 <= age_months < 72
    if preferred_range == "SENIOR":
        return age_months >= 72
    return False


def generate_matching_reasons(
    preferences: Mapping[str, Any],
    pet: Mapping[str, Any],
) -> list[str]:
    """Build 1-3 concise reasons strictly from verified matching attributes."""
    reasons: list[str] = []

    # 1. Check species match (only if adopter didn't pick ANY)
    pref_type = str(preferences.get("preferredPetType", "ANY")).upper()
    pet_type = str(pet.get("petType", "")).upper()
    if pref_type != "ANY" and pref_type == pet_type:
        reasons.append(f"Matches your preferred {pet_type.lower()} type")

    # 2. Check size match (SMALL / MEDIUM / LARGE)
    pref_size = str(preferences.get("preferredSize", "ANY")).upper()
    pet_size = str(pet.get("size", "")).upper()
    if pref_size != "ANY" and pref_size == pet_size:
        reasons.append(f"Matches your preferred {pet_size.lower()} size")

    # 3. Check energy level match (LOW / MEDIUM / HIGH)
    pref_energy = str(preferences.get("preferredEnergyLevel", "")).upper()
    pet_energy = str(pet.get("energyLevel", "")).upper()
    if pref_energy and pref_energy == pet_energy:
        reasons.append(f"Matches your {pet_energy.lower()} energy level preference")

    # 4. Check age bucket match
    pref_age = str(preferences.get("preferredAgeRange", "ANY")).upper()
    if pref_age != "ANY":
        age_months = resolve_age_months(pet.get("ageMonths"), pet.get("ageGroup"))
        if _matches_age_range(age_months, pref_age):
            reasons.append("Suitable for your preferred age range")

    # 5. Check grooming level match
    pref_grooming = str(preferences.get("preferredGroomingLevel", "")).upper()
    pet_grooming = str(pet.get("groomingLevel", "")).upper()
    if pref_grooming and pref_grooming == pet_grooming:
        reasons.append(f"Matches your {pet_grooming.lower()} grooming level")

    # 6. Only mention apartment-friendly if explicitly YES (never when UNKNOWN)
    if (
        str(preferences.get("homeType", "")).upper() == "APARTMENT"
        and str(pet.get("apartmentFriendly", "")).upper() == "YES"
    ):
        reasons.append("Apartment friendly")

    # 7. Mention beginner-friendly when both adopter and pet match BEGINNER
    if (
        str(preferences.get("previousExperience", "")).upper() == "BEGINNER"
        and str(pet.get("experienceRequired", "")).upper() == "BEGINNER"
    ):
        reasons.append("Suitable for beginner pet owners")

    # Fallback reason if adopter selected ANY for most fields
    if not reasons:
        reasons.append("Overall lifestyle profile aligns closely with your preferences")

    return reasons[:3]
