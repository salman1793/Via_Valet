from flask import Blueprint, request, jsonify, g
from ..db import supabase
from ..middleware.auth import require_auth

reviews_bp = Blueprint("reviews", __name__, url_prefix="/api/bookings")


# ── POST /api/bookings/<id>/review ───────────────────────────
@reviews_bp.route("/<booking_id>/review", methods=["POST"])
@require_auth
def submit_review(booking_id):
    if g.user["role"] != "customer":
        return jsonify({"error": "Only customers can submit reviews"}), 403

    data    = request.get_json(silent=True) or {}
    rating  = data.get("rating")
    comment = (data.get("comment") or "").strip()

    if not isinstance(rating, int) or not (1 <= rating <= 5):
        return jsonify({"error": "rating must be an integer 1–5"}), 400

    # Verify booking belongs to this customer and is completed
    booking_res = supabase.table("bookings").select("*") \
        .eq("id", booking_id).execute()
    if not booking_res.data:
        return jsonify({"error": "Booking not found"}), 404

    booking = booking_res.data[0]
    if booking["customer_id"] != g.user["user_id"]:
        return jsonify({"error": "Forbidden"}), 403
    if booking["status"] != "completed":
        return jsonify({"error": "Can only review completed bookings"}), 400

    # Upsert (in case they retry)
    result = supabase.table("reviews").upsert({
        "booking_id":  booking_id,
        "customer_id": g.user["user_id"],
        "rating":      rating,
        "comment":     comment or None,
    }, on_conflict="booking_id").execute()

    return jsonify({"message": "Review submitted", "review": result.data[0]}), 201


# ── GET /api/bookings/<id>/review ────────────────────────────
@reviews_bp.route("/<booking_id>/review", methods=["GET"])
@require_auth
def get_review(booking_id):
    result = supabase.table("reviews").select("*") \
        .eq("booking_id", booking_id).execute()
    if not result.data:
        return jsonify({"review": None}), 200
    return jsonify({"review": result.data[0]}), 200
