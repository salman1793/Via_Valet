from flask import Blueprint, jsonify
from ..db import supabase

health_bp = Blueprint("health", __name__)

@health_bp.route("/", methods=["GET"])
def index():
    return jsonify({"message": "System Online", "project": "Via Valet"})

@health_bp.route("/health", methods=["GET"])
def health():
    try:
        supabase.table("services").select("id").limit(1).execute()
        db_status = "connected"
    except Exception as e:
        db_status = f"error: {str(e)}"

    return jsonify({
        "status": "ok",
        "database": db_status,
        "project": "Via Valet — Luxury Carwash System"
    })
