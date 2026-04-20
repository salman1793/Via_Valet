from flask import Blueprint, request, jsonify

from ..db import supabase
from ..middleware.auth import require_auth

pricing_bp = Blueprint("pricing", __name__, url_prefix="/api")

LUXURY_MULTIPLIERS = {1: 1.0, 2: 1.5, 3: 2.5}
LUXURY_LABELS      = {1: "Standard Luxury", 2: "Premium", 3: "Ultra-Luxury"}


# ── GET /api/calculate-quote?car_id=X&service_id=Y ──────────
@pricing_bp.route("/calculate-quote", methods=["GET"])
@require_auth
def calculate_quote():
    car_id     = request.args.get("car_id")
    service_id = request.args.get("service_id")

    if not car_id or not service_id:
        return jsonify({"error": "car_id and service_id query params are required"}), 400

    try:
        car_id     = int(car_id)
        service_id = int(service_id)
    except ValueError:
        return jsonify({"error": "car_id and service_id must be integers"}), 400

    # Fetch car
    car_res = supabase.table("cars_metadata").select("*").eq("id", car_id).execute()
    if not car_res.data:
        return jsonify({"error": f"Car with id {car_id} not found"}), 404
    car = car_res.data[0]

    # Fetch service
    svc_res = supabase.table("services").select("*").eq("id", service_id).execute()
    if not svc_res.data:
        return jsonify({"error": f"Service with id {service_id} not found"}), 404
    service = svc_res.data[0]

    luxury_level = car["luxury_level"]
    multiplier   = LUXURY_MULTIPLIERS.get(luxury_level, 1.0)
    base_price   = float(service["base_price"])
    total_price  = round(base_price * multiplier, 2)

    return jsonify({
        "car": {
            "id":           car["id"],
            "make":         car["make"],
            "model":        car["model"],
            "year":         car["year"],
            "luxury_level": luxury_level,
            "luxury_label": LUXURY_LABELS.get(luxury_level, "Unknown"),
        },
        "service": {
            "id":   service["id"],
            "name": service["name"],
        },
        "pricing": {
            "base_price":  base_price,
            "multiplier":  multiplier,
            "total_price": total_price,
            "currency":    "GBP",
        }
    }), 200
