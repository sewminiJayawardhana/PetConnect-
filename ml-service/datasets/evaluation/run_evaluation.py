"""Offline evaluation comparing NearestNeighbors against the rule-based baseline."""

from __future__ import annotations

import json
import sys
import time
from pathlib import Path
import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
sys.path.append(str(ROOT))

from app.services.baseline import apply_eligibility_filters, rank_candidates_baseline
from app.services.recommendation import recommend_pets


def score_relevance(prefs: dict, pet: dict) -> float:
    """Independent relevance rubric (0.0 to 1.0) checking core attribute alignment."""
    hits = 0
    total = 3
    if prefs["preferredPetType"] == "ANY" or pet["petType"] == prefs["preferredPetType"]:
        hits += 1
    if prefs["preferredSize"] == "ANY" or pet["size"] == prefs["preferredSize"]:
        hits += 1
    if pet["energyLevel"] == prefs["preferredEnergyLevel"]:
        hits += 1
    return hits / total


def main():
    df = pd.read_csv(ROOT / "datasets/processed/pets_cleaned.csv")
    pets = df.head(500).to_dict(orient="records")
    pet_map = {p["id"]: p for p in pets}

    with open(ROOT / "datasets/evaluation/adopter_scenarios.json", "r", encoding="utf-8") as f:
        scenarios = json.load(f)

    nn_rel, bl_rel = [], []
    nn_times, bl_times = [], []
    violations = 0

    for sc in scenarios:
        eligible = apply_eligibility_filters(sc, pets)
        eligible_ids = {p["id"] for p in eligible}

        t0 = time.perf_counter()
        nn_res = recommend_pets(sc, eligible, top_k=5)
        nn_times.append((time.perf_counter() - t0) * 1000)

        t1 = time.perf_counter()
        bl_res = rank_candidates_baseline(sc, eligible, top_k=5)
        bl_times.append((time.perf_counter() - t1) * 1000)

        for r in nn_res:
            if r["petId"] not in eligible_ids:
                violations += 1

        nn_rel.append(
            sum(score_relevance(sc, pet_map[r["petId"]]) for r in nn_res) / max(1, len(nn_res))
        )
        bl_rel.append(
            sum(score_relevance(sc, pet_map[r["petId"]]) for r in bl_res) / max(1, len(bl_res))
        )

    print(f"Scenarios evaluated: {len(scenarios)}")
    print(f"Eligibility violations: {violations}")
    print(f"NearestNeighbors avg Top-5 relevance: {sum(nn_rel)/len(nn_rel):.3f} | avg latency: {sum(nn_times)/len(nn_times):.2f} ms")
    print(f"Rule-Based Baseline avg Top-5 relevance: {sum(bl_rel)/len(bl_rel):.3f} | avg latency: {sum(bl_times)/len(bl_times):.2f} ms")


if __name__ == "__main__":
    main()
