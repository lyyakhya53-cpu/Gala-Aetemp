-- ============================================================
-- GALA AETEMP 2025/2026 – Supabase Database Setup
-- Run this in your Supabase SQL Editor
-- ============================================================

-- 1. Reservations Table
CREATE TABLE IF NOT EXISTS reservations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ticket_id TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  ticket_type TEXT NOT NULL CHECK (ticket_type IN ('standard', 'couple', 'table')),
  ticket_price INTEGER NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('cash', 'transfer')),
  table_number INTEGER NOT NULL CHECK (table_number BETWEEN 1 AND 15),
  seat_number INTEGER NOT NULL CHECK (seat_number BETWEEN 1 AND 10),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(table_number, seat_number, status)
);

-- 2. Partial unique index: only one active booking per seat
CREATE UNIQUE INDEX IF NOT EXISTS unique_active_seat
  ON reservations (table_number, seat_number)
  WHERE status != 'cancelled';

-- 3. Atomic reservation function (prevents race conditions)
CREATE OR REPLACE FUNCTION create_reservation_atomic(
  p_full_name TEXT,
  p_email TEXT,
  p_whatsapp TEXT,
  p_ticket_type TEXT,
  p_payment_method TEXT,
  p_ticket_price INTEGER
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_table INTEGER;
  v_seat INTEGER;
  v_ticket_id TEXT;
  v_id UUID;
  v_found BOOLEAN := FALSE;
BEGIN
  -- Lock the table to prevent concurrent seat assignment
  LOCK TABLE reservations IN SHARE ROW EXCLUSIVE MODE;

  -- Find first available seat
  FOR v_table IN 1..15 LOOP
    FOR v_seat IN 1..10 LOOP
      IF NOT EXISTS (
        SELECT 1 FROM reservations
        WHERE table_number = v_table
          AND seat_number = v_seat
          AND status != 'cancelled'
      ) THEN
        v_found := TRUE;
        EXIT;
      END IF;
    END LOOP;
    IF v_found THEN EXIT; END IF;
  END LOOP;

  IF NOT v_found THEN
    RAISE EXCEPTION 'FULLY_BOOKED: No seats available';
  END IF;

  -- Generate unique ticket ID
  v_ticket_id := 'GALA-' || TO_CHAR(NOW(), 'YYYY') || '-' || UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 6));

  -- Insert reservation
  INSERT INTO reservations (
    ticket_id, full_name, email, whatsapp,
    ticket_type, ticket_price, payment_method,
    table_number, seat_number, status
  ) VALUES (
    v_ticket_id, p_full_name, p_email, p_whatsapp,
    p_ticket_type, p_ticket_price, p_payment_method,
    v_table, v_seat, 'pending'
  ) RETURNING id INTO v_id;

  RETURN json_build_object(
    'id', v_id,
    'ticket_id', v_ticket_id,
    'table_number', v_table,
    'seat_number', v_seat,
    'full_name', p_full_name,
    'email', p_email,
    'whatsapp', p_whatsapp,
    'ticket_type', p_ticket_type,
    'ticket_price', p_ticket_price,
    'payment_method', p_payment_method,
    'status', 'pending'
  );
END;
$$;

-- 4. Row Level Security
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;

-- Anyone can read non-cancelled reservations count (for seat stats)
CREATE POLICY "Public can read seat stats"
  ON reservations FOR SELECT
  USING (true);

-- Anyone can insert via the RPC function
CREATE POLICY "Public can insert reservations"
  ON reservations FOR INSERT
  WITH CHECK (true);

-- Only authenticated admins can update/delete
CREATE POLICY "Admins can update reservations"
  ON reservations FOR UPDATE
  USING (auth.role() = 'authenticated');

-- 5. Grant execute on the atomic function to anon users
GRANT EXECUTE ON FUNCTION create_reservation_atomic TO anon;

-- ============================================================
-- Done! Your database is ready.
-- ============================================================
