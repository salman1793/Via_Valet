from flask import Blueprint, request, jsonify

from ..db import supabase
from ..middleware.auth import require_auth

cars_bp = Blueprint("cars", __name__, url_prefix="/api")

LUXURY_LABELS = {1: "Standard Luxury", 2: "Premium", 3: "Ultra-Luxury"}


# ── Helpers ──────────────────────────────────────────────────

def _norm(text: str) -> str:
    """Lowercase and replace hyphens with spaces for fuzzy comparison."""
    return text.lower().replace("-", " ").replace("_", " ")


def _find_make(query_norm: str, cars: list) -> str | None:
    """
    Return the first make whose normalised name appears as a substring
    in the normalised query.  Sorted longest-first so 'Aston Martin'
    wins before a hypothetical single-word brand 'Aston'.
    """
    makes = sorted({c["make"] for c in cars}, key=len, reverse=True)
    for make in makes:
        if _norm(make) in query_norm:
            return make
    return None


def _score_model(car: dict, query_norm: str, tokens: list[str]) -> int:
    """
    Score a car's model (and secondary fields) against the query.
    Called only AFTER the candidate pool has already been restricted
    to the correct make, so make tokens are not re-scored here.
    """
    score = 0
    model_norm = _norm(car["model"])

    # Exact model substring match in full query (handles multi-word models)
    if model_norm in query_norm:
        score += 20

    # Per-token model matching
    for token in tokens:
        if token == model_norm:
            score += 15
        elif token in model_norm:
            score += 5
        elif token in _norm(car.get("body_type") or ""):
            score += 2
        if token == str(car.get("year", "")):
            score += 3

    return score


# ── GET /api/cars/makes ──────────────────────────────────────
@cars_bp.route("/cars/makes", methods=["GET"])
@require_auth
def get_makes():
    """Return all unique makes, sorted alphabetically."""
    result = supabase.table("cars_metadata").select("make").execute()
    makes  = sorted({row["make"] for row in result.data})
    return jsonify({"makes": makes}), 200


# ── GET /api/cars/models?make=Rolls-Royce ────────────────────
@cars_bp.route("/cars/models", methods=["GET"])
@require_auth
def get_models():
    """Return all car records for a given make."""
    make = (request.args.get("make") or "").strip()
    if not make:
        return jsonify({"error": "make query param is required"}), 400

    result = supabase.table("cars_metadata").select("*").eq("make", make).order("model").execute()
    return jsonify({"models": result.data}), 200


# ── POST /api/identify-car ───────────────────────────────────
@cars_bp.route("/identify-car", methods=["POST"])
@require_auth
def identify_car():
    data  = request.get_json(silent=True) or {}
    query = (data.get("input") or "").strip()

    if not query:
        return jsonify({"error": "input string is required"}), 400

    result = supabase.table("cars_metadata").select("*").execute()
    cars   = result.data

    if not cars:
        return jsonify({"error": "No car data available"}), 500

    query_norm = _norm(query)
    tokens     = query_norm.split()

    # ── Phase 1: hard-restrict by make if one is recognised ──
    matched_make = _find_make(query_norm, cars)
    candidates   = (
        [c for c in cars if c["make"] == matched_make]
        if matched_make else cars
    )

    # ── Phase 2: score models within the candidate pool ──────
    scored = [(c, _score_model(c, query_norm, tokens)) for c in candidates]
    scored.sort(key=lambda x: x[1], reverse=True)

    best_car, best_score = scored[0]

    # If we restricted by make but model scored 0, still return the make's
    # first entry rather than drifting to a completely different brand.
    if best_score == 0 and not matched_make:
        return jsonify({"matched": False, "message": "No matching car found", "input": query}), 200

    top3 = [
        {"car": c, "confidence": round(s / max(scored[0][1], 1) * 100, 1)}
        for c, s in scored[:3]
    ]

    return jsonify({
        "matched":        True,
        "input":          query,
        "best_match":     best_car,
        "luxury_label":   LUXURY_LABELS.get(best_car["luxury_level"], "Unknown"),
        "confidence":     f"{round(best_score / max(scored[0][1], 1) * 100)}%",
        "top_candidates": top3,
    }), 200
