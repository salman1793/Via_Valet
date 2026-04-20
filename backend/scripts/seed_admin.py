"""
Via Valet — Admin Seed Script
Creates the single pre-defined admin account.
Run from /backend: python -m scripts.seed_admin
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from app.db import supabase
from app.utils.security import hash_password

ADMIN_EMAIL    = "admin1234@gmail.com"
ADMIN_PASSWORD = "admin1234"


def seed_admin():
    existing = supabase.table("users").select("id").eq("email", ADMIN_EMAIL).execute()
    if existing.data:
        print(f"Admin already exists: {ADMIN_EMAIL}")
        return

    password_hash = hash_password(ADMIN_PASSWORD)
    result = supabase.table("users").insert({
        "email":         ADMIN_EMAIL,
        "password_hash": password_hash,
        "role":          "admin",
    }).execute()

    print(f"Admin created: {result.data[0]['email']} (id: {result.data[0]['id']})")


if __name__ == "__main__":
    seed_admin()
