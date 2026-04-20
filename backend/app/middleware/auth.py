import os
from functools import wraps

import jwt
from flask import request, jsonify, g
from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY", "via-valet-flask-secret-change-in-prod")
ALGORITHM = "HS256"


def _decode_token():
    """Extract and decode the Bearer JWT from the Authorization header."""
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return None, "Missing or malformed Authorization header"
    token = auth_header.split(" ", 1)[1]
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload, None
    except jwt.ExpiredSignatureError:
        return None, "Token has expired"
    except jwt.InvalidTokenError:
        return None, "Invalid token"


def require_auth(f):
    """Decorator: any authenticated user."""
    @wraps(f)
    def decorated(*args, **kwargs):
        payload, error = _decode_token()
        if error:
            return jsonify({"error": error}), 401
        g.user = payload
        return f(*args, **kwargs)
    return decorated


def require_role(*allowed_roles):
    """Decorator factory: restrict to one or more roles.

    Usage:
        @require_role("admin")
        @require_role("admin", "valeter")
    """
    def decorator(f):
        @wraps(f)
        def decorated(*args, **kwargs):
            payload, error = _decode_token()
            if error:
                return jsonify({"error": error}), 401
            if payload.get("role") not in allowed_roles:
                return jsonify({"error": "Forbidden: insufficient role"}), 403
            g.user = payload
            return f(*args, **kwargs)
        return decorated
    return decorator
