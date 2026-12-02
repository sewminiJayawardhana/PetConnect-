"""Reusable data cleaning, feature encoding, and scaling for PetConnect ML.

Both offline notebooks and the live FastAPI /recommend endpoint import these
functions so training/evaluation and live inference always use the exact same
feature space.
"""

from __future__ import annotations

from typing import Any, Mapping
import numpy as np
import pandas as pd

AGE_GROUP_TO_MONTHS: dict[str, float] = {
    "BABY": 4.0,
    "YOUNG": 18.0,
    "ADULT": 48.0,
    "SENIOR": 96.0,
}

AGE_RANGE_PREF_TO_MONTHS: dict[str, float] = {
    "PUPPY_KITTEN": 6.0,
    "YOUNG": 24.0,
    "ADULT": 54.0,
    "SENIOR": 96.0,
}

ORDINAL_SIZE: dict[str, float] = {"SMALL": 0.0, "MEDIUM": 0.5, "LARGE": 1.0}
ORDINAL_LEVEL: dict[str, float] = {"LOW": 0.0, "MEDIUM": 0.5, "HIGH": 1.0}
ORDINAL_EXPERIENCE: dict[str, float] = {
    "BEGINNER": 0.0,
    "INTERMEDIATE": 0.5,
    "EXPERIENCED": 1.0,
}
TRI_STATE_FLAG: dict[str, float] = {"NO": 0.0, "UNKNOWN": 0.5, "YES": 1.0}

# Feature weights emphasize lifestyle-critical attributes (energy, size, age)
FEATURE_WEIGHTS = np.array(
    [
        1.2,  # is_dog
        1.2,  # is_cat
        1.2,  # age_scaled
        1.5,  # size_ord
        1.5,  # energy_ord
        1.0,  # grooming_ord
        1.0,  # exercise_scaled
        1.0,  # experience_ord
        1.0,  # apartment_friendly
        1.0,  # good_with_children
        1.0,  # good_with_other_pets
    ],
    dtype=np.float64,
)


def resolve_age_months(age_months: Any, age_group: Any = None) -> float:
    """Return numeric age in months, falling back to AgeGroup if AgeMonths is missing."""
    if age_months is not None and not pd.isna(age_months):
        try:
            val = float(age_months)
            if val > 0:
                return val
        except (TypeError, ValueError):
            pass

    group_key = str(age_group or "").strip().upper()
    return AGE_GROUP_TO_MONTHS.get(group_key, 24.0)


def _scale_age(age_months: float) -> float:
    return min(max(age_months, 0.0), 120.0) / 120.0


def _scale_exercise(hours: Any) -> float:
    try:
        val = float(hours)
    except (TypeError, ValueError):
        val = 1.5
    return min(max(val, 0.0), 4.0) / 4.0


def encode_pet_vector(pet: Mapping[str, Any]) -> np.ndarray:
    """Transform a pet record into a weighted 11-dimensional numerical vector."""
    pet_type = str(pet.get("petType", "")).strip().upper()
    is_dog = 1.0 if pet_type == "DOG" else 0.0
    is_cat = 1.0 if pet_type == "CAT" else 0.0

    age_months = resolve_age_months(pet.get("ageMonths"), pet.get("ageGroup"))
    age_scaled = _scale_age(age_months)

    size_ord = ORDINAL_SIZE.get(str(pet.get("size", "MEDIUM")).upper(), 0.5)
    energy_ord = ORDINAL_LEVEL.get(str(pet.get("energyLevel", "MEDIUM")).upper(), 0.5)
    grooming_ord = ORDINAL_LEVEL.get(str(pet.get("groomingLevel", "LOW")).upper(), 0.0)
    exercise_scaled = _scale_exercise(pet.get("dailyExerciseHours", 1.5))
    exp_ord = ORDINAL_EXPERIENCE.get(str(pet.get("experienceRequired", "BEGINNER")).upper(), 0.0)

    apt = TRI_STATE_FLAG.get(str(pet.get("apartmentFriendly", "UNKNOWN")).upper(), 0.5)
    kids = TRI_STATE_FLAG.get(str(pet.get("goodWithChildren", "UNKNOWN")).upper(), 0.5)
    pets = TRI_STATE_FLAG.get(str(pet.get("goodWithOtherPets", "UNKNOWN")).upper(), 0.5)

    raw = np.array(
        [
            is_dog,
            is_cat,
            age_scaled,
            size_ord,
            energy_ord,
            grooming_ord,
            exercise_scaled,
            exp_ord,
            apt,
            kids,
            pets,
        ],
        dtype=np.float64,
    )
    return raw * FEATURE_WEIGHTS


def encode_adopter_vector(
    preferences: Mapping[str, Any],
    reference_pet: Mapping[str, Any] | None = None,
) -> np.ndarray:
    """Transform adopter preferences into the same weighted 11-dimensional space.

    When an optional preference is 'ANY', we align it neutrally (or to the
    reference pet if provided during pairwise comparison) so 'ANY' never penalizes
    a candidate pet.
    """
    pref_type = str(preferences.get("preferredPetType", "ANY")).upper()
    if pref_type == "DOG":
        is_dog, is_cat = 1.0, 0.0
    elif pref_type == "CAT":
        is_dog, is_cat = 0.0, 1.0
    else:
        is_dog, is_cat = 0.5, 0.5

    pref_age = str(preferences.get("preferredAgeRange", "ANY")).upper()
    if pref_age in AGE_RANGE_PREF_TO_MONTHS:
        age_scaled = _scale_age(AGE_RANGE_PREF_TO_MONTHS[pref_age])
    elif reference_pet is not None:
        age_scaled = _scale_age(
            resolve_age_months(reference_pet.get("ageMonths"), reference_pet.get("ageGroup"))
        )
    else:
        age_scaled = 0.35

    pref_size = str(preferences.get("preferredSize", "ANY")).upper()
    if pref_size in ORDINAL_SIZE:
        size_ord = ORDINAL_SIZE[pref_size]
    elif reference_pet is not None:
        size_ord = ORDINAL_SIZE.get(str(reference_pet.get("size", "MEDIUM")).upper(), 0.5)
    else:
        size_ord = 0.5

    energy_ord = ORDINAL_LEVEL.get(
        str(preferences.get("preferredEnergyLevel", "MEDIUM")).upper(), 0.5
    )
    grooming_ord = ORDINAL_LEVEL.get(
        str(preferences.get("preferredGroomingLevel", "LOW")).upper(), 0.0
    )
    exercise_scaled = _scale_exercise(preferences.get("dailyTimeAvailableHours", 2.0))
    exp_ord = ORDINAL_EXPERIENCE.get(
        str(preferences.get("previousExperience", "BEGINNER")).upper(), 0.0
    )

    home_type = str(preferences.get("homeType", "APARTMENT")).upper()
    apt = 1.0 if home_type == "APARTMENT" else 0.5
    kids = 1.0 if bool(preferences.get("hasChildren", False)) else 0.5
    pets = 1.0 if bool(preferences.get("hasOtherPets", False)) else 0.5

    raw = np.array(
        [
            is_dog,
            is_cat,
            age_scaled,
            size_ord,
            energy_ord,
            grooming_ord,
            exercise_scaled,
            exp_ord,
            apt,
            kids,
            pets,
        ],
        dtype=np.float64,
    )
    return raw * FEATURE_WEIGHTS


def clean_raw_dataset(input_csv_path: str, output_csv_path: str) -> pd.DataFrame:
    """Clean raw CSV for offline ML evaluation (keeps DOG and CAT only)."""
    df = pd.read_csv(input_csv_path)
    df = df[df["PetType"].isin(["DOG", "CAT"])].copy()

    df["AgeMonths"] = df.apply(
        lambda row: resolve_age_months(row.get("AgeMonths"), row.get("AgeGroup")),
        axis=1,
    )
    for col in [
        "Size",
        "EnergyLevel",
        "GroomingLevel",
        "ExperienceRequired",
        "ApartmentFriendly",
        "GoodWithChildren",
        "GoodWithOtherPets",
    ]:
        df[col] = df[col].fillna("UNKNOWN").astype(str).str.strip().str.upper()

    df["DailyExerciseHours"] = pd.to_numeric(df["DailyExerciseHours"], errors="coerce").fillna(1.5)

    cleaned = pd.DataFrame(
        {
            "id": df["PetID"].astype(str),
            "name": df["Name"].astype(str),
            "petType": df["PetType"].astype(str).str.upper(),
            "breed": df["Breed"].fillna("Mixed Breed").astype(str),
            "ageMonths": df["AgeMonths"].round().astype(int),
            "ageGroup": df["AgeGroup"].astype(str).str.upper(),
            "size": df["Size"],
            "energyLevel": df["EnergyLevel"],
            "groomingLevel": df["GroomingLevel"],
            "dailyExerciseHours": df["DailyExerciseHours"],
            "experienceRequired": df["ExperienceRequired"],
            "apartmentFriendly": df["ApartmentFriendly"],
            "goodWithChildren": df["GoodWithChildren"],
            "goodWithOtherPets": df["GoodWithOtherPets"],
            "isSyntheticRecord": df["IsSyntheticRecord"].astype(bool),
        }
    )

    cleaned.to_csv(output_csv_path, index=False)
    return cleaned
