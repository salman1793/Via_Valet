"""
Via Valet — Phase 2 API Test Script
Run from /backend: python test_api.py
Requires the Flask server to be running: python run.py
"""

import json
import urllib.request
import urllib.error

BASE = "http://localhost:5000"


def _req(method, path, body=None, token=None):
    url     = BASE + path
    data    = json.dumps(body).encode() if body else None
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"

    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, json.loads(resp.read())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read())


def section(title):
    print(f"\n{'='*55}")
    print(f"  {title}")
    print("="*55)


def check(label, status, body, expect_status=200):
    ok = "PASS" if status == expect_status else "FAIL"
    print(f"[{ok}] {label} — HTTP {status}")
    if ok == "FAIL":
        print(f"      Expected {expect_status}, got {status}")
        print(f"      Response: {body}")
    return body


# ── 1. ADMIN LOGIN ───────────────────────────────────────────
section("1. Admin Login")
status, body = _req("POST", "/api/auth/login", {
    "email":    "admin1234@gmail.com",
    "password": "admin1234",
})
check("Admin login", status, body)
admin_token = body.get("token")
print(f"      Role: {body.get('user', {}).get('role')}")

# ── 2. BLOCK ADMIN SIGNUP ────────────────────────────────────
section("2. Block Admin Email via Signup")
status, body = _req("POST", "/api/auth/signup", {
    "email":    "admin1234@gmail.com",
    "password": "admin1234",
    "role":     "customer",
})
check("Admin email blocked at signup", status, body, expect_status=403)

# ── 3. CUSTOMER SIGNUP ───────────────────────────────────────
section("3. Customer Signup")
status, body = _req("POST", "/api/auth/signup", {
    "email":    "testcustomer@viavalet.com",
    "password": "Test1234!",
    "role":     "customer",
})
# 201 = created, 409 = already exists (re-run scenario)
customer_token = body.get("token")
if status == 201:
    check("Customer signup", status, body, expect_status=201)
elif status == 409:
    print(f"[INFO] Customer already exists — logging in instead")
    status, body = _req("POST", "/api/auth/login", {
        "email": "testcustomer@viavalet.com", "password": "Test1234!"
    })
    check("Customer login fallback", status, body)
    customer_token = body.get("token")

# ── 4. VALETER SIGNUP ────────────────────────────────────────
section("4. Valeter Signup")
status, body = _req("POST", "/api/auth/signup", {
    "email":    "testvaleter@viavalet.com",
    "password": "Valet5678!",
    "role":     "valeter",
})
if status == 201:
    check("Valeter signup", status, body, expect_status=201)
else:
    print(f"[INFO] Valeter already exists (HTTP {status})")

# ── 5. INVALID ROLE BLOCKED ──────────────────────────────────
section("5. Invalid Role Blocked at Signup")
status, body = _req("POST", "/api/auth/signup", {
    "email":    "hacker@viavalet.com",
    "password": "hack123",
    "role":     "admin",
})
check("Admin role blocked at signup", status, body, expect_status=400)

# ── 6. UNAUTHENTICATED ACCESS BLOCKED ───────────────────────
section("6. Protected Endpoint Without Token")
status, body = _req("GET", "/api/calculate-quote?car_id=1&service_id=4")
check("No token rejected", status, body, expect_status=401)

# ── 7. PRICING — ROLLS-ROYCE PHANTOM (Level 3) + PLATINUM ───
section("7. Pricing: Rolls-Royce Phantom (L3) + Platinum (£150)")
# car_id=1 (Rolls-Royce Phantom, luxury_level=3), service_id=4 (Platinum £150)
# Expected: 150 * 2.5 = £375
status, body = _req("GET", "/api/calculate-quote?car_id=1&service_id=4",
                    token=customer_token)
check("Rolls-Royce Phantom quote", status, body)
pricing = body.get("pricing", {})
print(f"      Base: £{pricing.get('base_price')} × {pricing.get('multiplier')}x = £{pricing.get('total_price')}")

# ── 8. PRICING — BMW 5 SERIES (Level 1) + PLATINUM ──────────
section("8. Pricing: BMW 5 Series (L1) + Platinum (£150)")
# car_id=12 (BMW 5 Series, luxury_level=1), service_id=4 (Platinum £150)
# Expected: 150 * 1.0 = £150
status, body = _req("GET", "/api/calculate-quote?car_id=12&service_id=4",
                    token=customer_token)
check("BMW 5 Series quote", status, body)
pricing = body.get("pricing", {})
print(f"      Base: £{pricing.get('base_price')} × {pricing.get('multiplier')}x = £{pricing.get('total_price')}")

# ── 9. MOCK AI — CAR IDENTIFICATION ─────────────────────────
section("9. Mock AI: identify-car")
status, body = _req("POST", "/api/identify-car",
                    {"input": "I have a blue Phantom"},
                    token=customer_token)
check("Identify Rolls-Royce Phantom", status, body)
match = body.get("best_match", {})
print(f"      Matched: {match.get('make')} {match.get('model')} "
      f"(Level {match.get('luxury_level')}) — {body.get('confidence')}")

section("10. Mock AI: identify-car (BMW M3)")
status, body = _req("POST", "/api/identify-car",
                    {"input": "my car is a BMW M3 Competition 2024"},
                    token=customer_token)
check("Identify BMW M3", status, body)
match = body.get("best_match", {})
print(f"      Matched: {match.get('make')} {match.get('model')} "
      f"(Level {match.get('luxury_level')}) — {body.get('confidence')}")

print(f"\n{'='*55}")
print("  All tests complete.")
print("="*55)
