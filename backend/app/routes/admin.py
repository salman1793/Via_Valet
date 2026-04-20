from flask import Blueprint, jsonify
from ..db import supabase
from ..middleware.auth import require_role

admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin")


# ── GET /api/admin/stats ─────────────────────────────────────
@admin_bp.route("/stats", methods=["GET"])
@require_role("admin")
def get_stats():
    users_res    = supabase.table("users").select("id", count="exact").execute()
    valeters_res = supabase.table("users").select("id", count="exact").eq("role", "valeter").execute()
    bookings_res = supabase.table("bookings").select("id", count="exact").execute()
    revenue_res  = supabase.table("bookings").select("final_price").eq("status", "completed").execute()

    total_revenue = sum(float(b["final_price"]) for b in revenue_res.data)

    return jsonify({
        "total_users":    users_res.count or 0,
        "total_valeters": valeters_res.count or 0,
        "total_bookings": bookings_res.count or 0,
        "total_revenue":  round(total_revenue, 2),
    }), 200


# ── GET /api/admin/users ─────────────────────────────────────
@admin_bp.route("/users", methods=["GET"])
@require_role("admin")
def get_users():
    result = supabase.table("users").select(
        "id, email, role, created_at"
    ).order("created_at", desc=True).execute()
    return jsonify({"users": result.data}), 200


# ── GET /api/admin/bookings ──────────────────────────────────
@admin_bp.route("/bookings", methods=["GET"])
@require_role("admin")
def get_bookings():
    result = supabase.table("bookings").select(
        "*, services(name), cars_metadata(make, model)"
    ).order("created_at", desc=True).execute()
    return jsonify({"bookings": result.data}), 200
