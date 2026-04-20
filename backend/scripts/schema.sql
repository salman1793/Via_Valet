-- ============================================================
-- Via Valet — Luxury Carwash System
-- Database Schema (Supabase / PostgreSQL)
-- Run this in Supabase SQL Editor
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── 1. USERS ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email         TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL CHECK (role IN ('admin', 'valeter', 'customer')),
    location_coords JSONB,           -- { "lat": 51.5, "lng": -0.12 }
    created_at    TIMESTAMPTZ DEFAULT now()
);

-- ── 2. CARS METADATA ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cars_metadata (
    id            SERIAL PRIMARY KEY,
    make          TEXT NOT NULL,
    model         TEXT NOT NULL,
    year          INTEGER NOT NULL,
    body_type     TEXT NOT NULL,
    luxury_level  INTEGER NOT NULL CHECK (luxury_level IN (1, 2, 3))
    -- 1 = Standard Luxury, 2 = Premium, 3 = Ultra-Luxury
);

-- ── 3. SERVICES ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS services (
    id            SERIAL PRIMARY KEY,
    name          TEXT UNIQUE NOT NULL,
    base_price    NUMERIC(10, 2) NOT NULL
);

-- ── 4. BOOKINGS ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS bookings (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    valeter_id    UUID REFERENCES users(id) ON DELETE SET NULL,
    car_id        INTEGER NOT NULL REFERENCES cars_metadata(id),
    service_id    INTEGER NOT NULL REFERENCES services(id),
    final_price   NUMERIC(10, 2) NOT NULL,
    status        TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled')),
    scheduled_at  TIMESTAMPTZ NOT NULL,
    created_at    TIMESTAMPTZ DEFAULT now()
);

-- ── INDEXES ──────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_bookings_customer   ON bookings(customer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_valeter    ON bookings(valeter_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status     ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_scheduled  ON bookings(scheduled_at);
