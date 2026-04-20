from flask import Blueprint, request, jsonify, g
from ..db import supabase
from ..middleware.auth import require_auth, require_role

bookings_bp = Blueprint("bookings", __name__, url_prefix="/api/bookings")

LUXURY_MULTIPLIERS = {1: 1.0, 2: 1.5, 3: 2.5}


# ── POST /api/bookings ───────────────────────────────────────
@bookings_bp.route("", methods=["POST"])
@require_auth
def create_booking():
    if g.user["role"] != "customer":
        return jsonify({"error": "Only customers can create bookings"}), 403

    data = request.get_json(silent=True) or {}
    car_id       = data.get("car_id")
    service_id   = data.get("service_id")
    scheduled_at = data.get("scheduled_at")

    if not all([car_id, service_id, scheduled_at]):
        return jsonify({"error": "car_id, service_id, and scheduled_at are required"}), 400

    car_res = supabase.table("cars_metadata").select("*").eq("id", int(car_id)).execute()
    if not car_res.data:
        return jsonify({"error": "Car not found"}), 404

    svc_res = supabase.table("services").select("*").eq("id", int(service_id)).execute()
    if not svc_res.data:
        return jsonify({"error": "Service not found"}), 404

    car        = car_res.data[0]
    service    = svc_res.data[0]
    multiplier = LUXURY_MULTIPLIERS.get(car["luxury_level"], 1.0)
    final_price = round(float(service["base_price"]) * multiplier, 2)

    insert_data = {
        "customer_id":  g.user["user_id"],
        "car_id":        int(car_id),
        "service_id":    int(service_id),
        "final_price":   final_price,
        "scheduled_at":  scheduled_at,
        "status":        "pending",
    }
    location_lat = data.get("location_lat")
    location_lng = data.get("location_lng")
    if location_lat is not None:
        insert_data["location_lat"] = float(location_lat)
    if location_lng is not None:
        insert_data["location_lng"] = float(location_lng)

    result = supabase.table("bookings").insert(insert_data).execute()

    return jsonify({"message": "Booking created", "booking": result.data[0]}), 201


# ── GET /api/bookings/my ─────────────────────────────────────
@bookings_bp.route("/my", methods=["GET"])
@require_auth
def my_bookings():
    user_id = g.user["user_id"]
    role    = g.user["role"]

    if role == "customer":
        result = supabase.table("bookings").select(
            "*, services(name, base_price), cars_metadata(make, model, year, luxury_level)"
        ).eq("customer_id", user_id).order("created_at", desc=True).execute()

    elif role == "valeter":
        result = supabase.table("bookings").select(
            "*, services(name, base_price), cars_metadata(make, model, year, luxury_level)"
        ).eq("valeter_id", user_id).in_(
            "status", ["confirmed", "in_progress", "completed"]
        ).order("created_at", desc=True).execute()

    else:
        return jsonify({"error": "Forbidden"}), 403

    return jsonify({"bookings": result.data}), 200


# ── GET /api/bookings/queue ──────────────────────────────────
@bookings_bp.route("/queue", methods=["GET"])
@require_role("valeter", "admin")
def booking_queue():
    result = supabase.table("bookings").select(
        "*, services(name, base_price), cars_metadata(make, model, year, luxury_level)"
    ).eq("status", "pending").is_("valeter_id", "null").order("scheduled_at").execute()

    return jsonify({"queue": result.data}), 200


# ── PATCH /api/bookings/<id>/status ─────────────────────────
@bookings_bp.route("/<booking_id>/status", methods=["PATCH"])
@require_auth
def update_status(booking_id):
    data       = request.get_json(silent=True) or {}
    new_status = data.get("status")
    role       = g.user["role"]

    valid = ["confirmed", "in_progress", "completed", "cancelled"]
    if new_status not in valid:
        return jsonify({"error": f"status must be one of: {valid}"}), 400

    booking_res = supabase.table("bookings").select("*").eq("id", booking_id).execute()
    if not booking_res.data:
        return jsonify({"error": "Booking not found"}), 404

    booking     = booking_res.data[0]
    update_data = {"status": new_status}

    if role == "valeter":
        if new_status == "confirmed" and booking["status"] == "pending":
            update_data["valeter_id"] = g.user["user_id"]
        elif booking.get("valeter_id") != g.user["user_id"]:
            return jsonify({"error": "Forbidden"}), 403

    elif role == "customer":
        if new_status != "cancelled" or booking["customer_id"] != g.user["user_id"]:
            return jsonify({"error": "Customers can only cancel their own bookings"}), 403

    result = supabase.table("bookings").update(update_data).eq("id", booking_id).execute()
    return jsonify({"message": "Status updated", "booking": result.data[0]}), 200
