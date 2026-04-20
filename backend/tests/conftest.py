"""
conftest.py — pytest session-wide mocks.

Executed by pytest before any test module is imported.
Three things are neutralised here so that pure-logic unit tests
can run without a live Flask server, Supabase credentials, or a
correctly-encoded .env file:

  1. dotenv.load_dotenv is patched to a no-op (the .env file may
     have a Windows BOM that dotenv cannot parse in test mode).
  2. Minimal environment variables are injected so app/config.py
     can construct its Config object without os.getenv returning None.
  3. The `supabase` package is replaced with a MagicMock so that
     app/db.py does not attempt a real network connection.
"""

import sys
import os
from unittest.mock import MagicMock

# ── 1. Disable .env file loading ──────────────────────────────────────────────
import dotenv
dotenv.load_dotenv = lambda *a, **kw: True          # no-op for all callers

# ── 2. Inject dummy environment variables ─────────────────────────────────────
os.environ.setdefault("SUPABASE_URL",         "http://localhost:54321")
os.environ.setdefault("SUPABASE_SERVICE_KEY", "test-service-key")
os.environ.setdefault("SUPABASE_ANON_KEY",    "test-anon-key")
os.environ.setdefault("SECRET_KEY",           "test-jwt-secret-for-pytest")
os.environ.setdefault("FLASK_ENV",            "testing")

# ── 3. Mock the supabase package ──────────────────────────────────────────────
_mock_supa = MagicMock()
_mock_supa.create_client.return_value = MagicMock()
_mock_supa.Client = MagicMock()
sys.modules["supabase"] = _mock_supa
