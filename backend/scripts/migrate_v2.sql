-- ============================================================
-- Via Valet — Migration v2
-- Run in Supabase SQL Editor
-- ============================================================

-- ── Add GPS location columns to bookings ─────────────────────
ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS location_lat NUMERIC(10, 7),
  ADD COLUMN IF NOT EXISTS location_lng NUMERIC(10, 7);

-- ── Reviews table ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reviews (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id  UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
    rating      INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment     TEXT,
    created_at  TIMESTAMPTZ DEFAULT now(),
    UNIQUE (booking_id)   -- one review per booking
);

CREATE INDEX IF NOT EXISTS idx_reviews_booking  ON reviews(booking_id);
CREATE INDEX IF NOT EXISTS idx_reviews_customer ON reviews(customer_id);

-- ── Enable Realtime on bookings (run once) ────────────────────
-- In Supabase Dashboard → Database → Replication → add "bookings" table
-- OR via SQL:
BEGIN;
  DROP PUBLICATION IF EXISTS supabase_realtime;
  CREATE PUBLICATION supabase_realtime FOR TABLE bookings, reviews;
COMMIT;
