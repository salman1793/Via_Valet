"""
test_security.py
================
Unit tests for the password hashing utilities in app/utils/security.py.

These functions wrap bcrypt and have no Flask or database dependencies,
making them straightforward to test in complete isolation.

Functions under test:
    hash_password(plain: str) -> str
    verify_password(plain: str, hashed: str) -> bool
"""

import pytest
from app.utils.security import hash_password, verify_password


# ══════════════════════════════════════════════════════════════════════════════
# hash_password
# ══════════════════════════════════════════════════════════════════════════════

class TestHashPassword:
    """hash_password() produces a valid bcrypt digest."""

    def test_returns_a_string(self):
        result = hash_password("password123")
        assert isinstance(result, str)

    def test_output_starts_with_bcrypt_prefix(self):
        # bcrypt hashes always begin with $2b$ (or $2a$ on older libs)
        result = hash_password("anypassword")
        assert result.startswith("$2b$") or result.startswith("$2a$")

    def test_output_is_not_plaintext(self):
        plain = "mysecretpassword"
        assert hash_password(plain) != plain

    def test_same_input_produces_different_hashes(self):
        # bcrypt generates a random salt each call — two hashes must differ
        h1 = hash_password("samepassword")
        h2 = hash_password("samepassword")
        assert h1 != h2

    def test_different_inputs_produce_different_hashes(self):
        assert hash_password("password_one") != hash_password("password_two")

    def test_handles_special_characters(self):
        result = hash_password("P@$$w0rd!#&*")
        assert isinstance(result, str)
        assert result.startswith("$2b$") or result.startswith("$2a$")

    def test_handles_long_password(self):
        # bcrypt silently truncates at 72 bytes but must not raise
        long_pass = "a" * 100
        result = hash_password(long_pass)
        assert isinstance(result, str)


# ══════════════════════════════════════════════════════════════════════════════
# verify_password
# ══════════════════════════════════════════════════════════════════════════════

class TestVerifyPassword:
    """verify_password() correctly validates plain text against a hash."""

    def test_correct_password_returns_true(self):
        hashed = hash_password("correct_password")
        assert verify_password("correct_password", hashed) is True

    def test_wrong_password_returns_false(self):
        hashed = hash_password("correct_password")
        assert verify_password("wrong_password", hashed) is False

    def test_empty_string_against_valid_hash_returns_false(self):
        hashed = hash_password("correct")
        assert verify_password("", hashed) is False

    def test_case_sensitive_lowercase_fails(self):
        hashed = hash_password("Password")
        assert verify_password("password", hashed) is False

    def test_case_sensitive_uppercase_fails(self):
        hashed = hash_password("Password")
        assert verify_password("PASSWORD", hashed) is False

    def test_exact_match_after_multiple_hashes(self):
        # Verify works regardless of which salt was used
        plain = "Via_Valet_2026!"
        h1 = hash_password(plain)
        h2 = hash_password(plain)
        assert verify_password(plain, h1) is True
        assert verify_password(plain, h2) is True

    def test_returns_bool_type(self):
        hashed = hash_password("test")
        result = verify_password("test", hashed)
        assert isinstance(result, bool)

    def test_whitespace_password_is_treated_literally(self):
        hashed = hash_password("  leading spaces")
        assert verify_password("  leading spaces", hashed) is True
        assert verify_password("leading spaces",   hashed) is False
