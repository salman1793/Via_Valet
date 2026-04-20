import os
from datetime import datetime, timezone, timedelta

import jwt
from flask import Blueprint, request, jsonify
from dotenv import load_dotenv

from ..db import supabase
from ..utils.security import hash_password, verify_password

load_dotenv()

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

SECRET_KEY = os.getenv("SECRET_KEY", "via-valet-flask-secret-change-in-prod")
ALGORITHM  = "HS256"
TOKEN_TTL  = timedelta(hours=24)

ADMIN_EMAIL = "admin1234@gmail.com"


def _make_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "user_id": user_id,
        "email":   email,
        "role":    role,
        "exp":     datetime.now(timezone.utc) + TOKEN_TTL,
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


# ── POST /api/auth/signup ────────────────────────────────────
@auth_bp.route("/signup", methods=["POST"])
def signup():
    data = request.get_json(silent=True) or {}
    email    = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    role     = (data.get("role") or "").strip().lower()

    if not email or not password or not role:
        return jsonify({"error": "email, password, and role are required"}), 400

    if role not in ("customer", "valeter"):
        return jsonify({"error": "role must be 'customer' or 'valeter'"}), 400

    # Block admin registration via signup
    if email == ADMIN_EMAIL:
        return jsonify({"error": "This email is reserved"}), 403

    # Check duplicate email
    existing = supabase.table("users").select("id").eq("email", email).execute()
    if existing.data:
        return jsonify({"error": "Email already registered"}), 409

    password_hash = hash_password(password)
    result = supabase.table("users").insert({
        "email":         email,
        "password_hash": password_hash,
        "role":          role,
    }).execute()

    user = result.data[0]
    token = _make_token(user["id"], user["email"], user["role"])

    return jsonify({
        "message": "Account created successfully",
        "token":   token,
        "user": {
            "id":    user["id"],
            "email": user["email"],
            "role":  user["role"],
        }
    }), 201


# ── POST /api/auth/login ─────────────────────────────────────
@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    email    = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({"error": "email and password are required"}), 400

    result = supabase.table("users").select("*").eq("email", email).execute()
    if not result.data:
        return jsonify({"error": "Invalid credentials"}), 401

    user = result.data[0]
    if not verify_password(password, user["password_hash"]):
        return jsonify({"error": "Invalid credentials"}), 401

    token = _make_token(user["id"], user["email"], user["role"])

    return jsonify({
        "message": "Login successful",
        "token":   token,
        "user": {
            "id":    user["id"],
            "email": user["email"],
            "role":  user["role"],
        }
    }), 200
