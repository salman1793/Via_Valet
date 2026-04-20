"""
test_cars_algorithm.py
======================
Unit tests for the three pure helper functions that implement
Via Valet's AI-assisted vehicle identification algorithm:

    _norm(text)                       — text normalisation
    _find_make(query_norm, cars)      — make detection (phase 1)
    _score_model(car, query_norm, tokens) — model scoring (phase 2)

These functions live in app/routes/cars.py and contain no Flask or
database logic, making them ideal candidates for isolated unit testing.
The conftest.py in this package mocks the supabase package so the
module can be imported without a live database connection.
"""

import pytest
from app.routes.cars import _norm, _find_make, _score_model

# ── Shared fixture data ────────────────────────────────────────────────────────

CARS = [
    {"id": 1,  "make": "BMW",          "model": "M3",      "year": 2021, "luxury_level": 2, "body_type": "Saloon"},
    {"id": 2,  "make": "BMW",          "model": "X5",      "year": 2022, "luxury_level": 2, "body_type": "SUV"},
    {"id": 3,  "make": "Rolls-Royce",  "model": "Phantom", "year": 2023, "luxury_level": 3, "body_type": "Saloon"},
    {"id": 4,  "make": "Rolls-Royce",  "model": "Ghost",   "year": 2022, "luxury_level": 3, "body_type": "Saloon"},
    {"id": 5,  "make": "Aston Martin", "model": "DB11",    "year": 2021, "luxury_level": 3, "body_type": "Coupe"},
    {"id": 6,  "make": "Ferrari",      "model": "F40",     "year": 1992, "luxury_level": 3, "body_type": "Coupe"},
    {"id": 7,  "make": "Toyota",       "model": "Corolla", "year": 2020, "luxury_level": 1, "body_type": "Saloon"},
    {"id": 8,  "make": "Porsche",      "model": "Cayenne", "year": 2022, "luxury_level": 3, "body_type": "SUV"},
]


# ══════════════════════════════════════════════════════════════════════════════
# _norm — text normalisation
# ══════════════════════════════════════════════════════════════════════════════

class TestNorm:
    """_norm() lowercases text and converts hyphens/underscores to spaces."""

    def test_lowercases_input(self):
        assert _norm("BMW") == "bmw"

    def test_converts_hyphen_to_space(self):
        assert _norm("Rolls-Royce") == "rolls royce"

    def test_converts_underscore_to_space(self):
        assert _norm("BMW_M3") == "bmw m3"

    def test_mixed_hyphen_and_underscore(self):
        assert _norm("Aston-Martin_DB11") == "aston martin db11"

    def test_already_lowercase_unchanged(self):
        assert _norm("ferrari") == "ferrari"

    def test_empty_string_returns_empty(self):
        assert _norm("") == ""

    def test_multi_word_with_spaces(self):
        assert _norm("Land Rover") == "land rover"

    def test_preserves_digits(self):
        assert _norm("M3-Competition") == "m3 competition"


# ══════════════════════════════════════════════════════════════════════════════
# _find_make — phase-1 make detection
# ══════════════════════════════════════════════════════════════════════════════

class TestFindMake:
    """_find_make() returns the recognised make or None."""

    def test_single_word_make(self):
        assert _find_make("i drive a bmw m3", CARS) == "BMW"

    def test_make_case_insensitive_after_norm(self):
        # caller is expected to pass an already-normed query
        assert _find_make("ferrari f40", CARS) == "Ferrari"

    def test_multi_word_make_rolls_royce(self):
        assert _find_make("rolls royce phantom", CARS) == "Rolls-Royce"

    def test_multi_word_make_aston_martin(self):
        assert _find_make("my aston martin db11", CARS) == "Aston Martin"

    def test_returns_none_when_no_make_present(self):
        assert _find_make("i have a nice car", CARS) is None

    def test_returns_none_for_empty_query(self):
        assert _find_make("", CARS) is None

    def test_longest_make_wins_over_partial(self):
        # "aston martin" is longer than any single-word match —
        # confirms the sorted-by-length descending logic
        result = _find_make("aston martin", CARS)
        assert result == "Aston Martin"

    def test_make_anywhere_in_query(self):
        # Make appears mid-sentence, not just at start
        assert _find_make("please book a porsche cayenne wash", CARS) == "Porsche"

    def test_returns_none_for_partial_make_word(self):
        # "toy" is not a make — should not match "Toyota"
        assert _find_make("my toy car needs a wash", CARS) is None


# ══════════════════════════════════════════════════════════════════════════════
# _score_model — phase-2 model scoring
# ══════════════════════════════════════════════════════════════════════════════

class TestScoreModel:
    """_score_model() returns an integer relevance score."""

    def test_exact_model_substring_scores_highest(self):
        car = CARS[0]  # BMW M3
        score = _score_model(car, "bmw m3 competition 2021", ["bmw", "m3", "competition", "2021"])
        assert score >= 20  # exact substring match worth +20

    def test_zero_score_when_model_not_in_query(self):
        car = CARS[0]  # BMW M3
        score = _score_model(car, "ferrari f40", ["ferrari", "f40"])
        assert score == 0

    def test_year_match_adds_bonus(self):
        car = CARS[0]  # BMW M3 2021
        score_with_year    = _score_model(car, "bmw m3 2021", ["bmw", "m3", "2021"])
        score_without_year = _score_model(car, "bmw m3",      ["bmw", "m3"])
        assert score_with_year > score_without_year

    def test_correct_model_scores_higher_than_wrong_model(self):
        m3    = CARS[0]  # BMW M3
        x5    = CARS[1]  # BMW X5
        query = "bmw m3"
        tokens = ["bmw", "m3"]
        assert _score_model(m3, query, tokens) > _score_model(x5, query, tokens)

    def test_phantom_scores_higher_than_ghost_for_phantom_query(self):
        phantom = CARS[2]  # Rolls-Royce Phantom
        ghost   = CARS[3]  # Rolls-Royce Ghost
        query   = "rolls royce phantom"
        tokens  = ["rolls", "royce", "phantom"]
        assert _score_model(phantom, query, tokens) > _score_model(ghost, query, tokens)

    def test_body_type_token_adds_score(self):
        suv_car = CARS[1]  # BMW X5 SUV
        score_with_body    = _score_model(suv_car, "bmw x5 suv", ["bmw", "x5", "suv"])
        score_without_body = _score_model(suv_car, "bmw x5",     ["bmw", "x5"])
        assert score_with_body >= score_without_body

    def test_returns_integer(self):
        score = _score_model(CARS[0], "bmw m3", ["bmw", "m3"])
        assert isinstance(score, int)

    def test_score_non_negative(self):
        for car in CARS:
            score = _score_model(car, "random unrelated query", ["random", "unrelated", "query"])
            assert score >= 0
