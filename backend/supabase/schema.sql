-- ============================================================================
-- RAJA'S DOSA HOUSE — SUPABASE (POSTGRESQL) SCHEMA & SECURE RPCs
-- Paste this entire file into Supabase Dashboard -> SQL Editor -> Run.
-- ============================================================================

-- 1. Sequence for atomic, collision-free RDH-XXXX Smart Card codes
CREATE SEQUENCE IF NOT EXISTS public.rdh_code_seq START 1001;

-- 2. Tables
CREATE TABLE IF NOT EXISTS public.members (
  id BIGSERIAL PRIMARY KEY,
  rdh_code TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 80),
  mobile TEXT UNIQUE NOT NULL CHECK (mobile ~ '^[6-9][0-9]{9}$'),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused')),
  source TEXT NOT NULL DEFAULT 'web',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.transactions (
  id BIGSERIAL PRIMARY KEY,
  member_id BIGINT NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  rdh_code TEXT NOT NULL,
  original_bill NUMERIC(10, 2) NOT NULL DEFAULT 0,
  discount_pct NUMERIC(5, 2) NOT NULL DEFAULT 10.0,
  discount_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  final_bill NUMERIC(10, 2) NOT NULL DEFAULT 0,
  admin_name TEXT NOT NULL DEFAULT 'Counter',
  note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 80),
  phone TEXT DEFAULT '',
  message TEXT NOT NULL CHECK (char_length(message) BETWEEN 5 AND 1000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Optional table for future Web Push / Capacitor mobile notification tokens
CREATE TABLE IF NOT EXISTS public.push_subscriptions (
  id BIGSERIAL PRIMARY KEY,
  member_id BIGINT REFERENCES public.members(id) ON DELETE CASCADE,
  token_or_endpoint TEXT UNIQUE NOT NULL,
  platform TEXT NOT NULL DEFAULT 'web' CHECK (platform IN ('web', 'android', 'ios')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_members_mobile ON public.members (mobile);
CREATE INDEX IF NOT EXISTS idx_members_rdh_code ON public.members (rdh_code);
CREATE INDEX IF NOT EXISTS idx_transactions_member_id ON public.transactions (member_id);

-- 3. Enable Row Level Security (RLS) on every table
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;

-- Drop old policies if re-running this script
DROP POLICY IF EXISTS "Allow public contact form inserts" ON public.contact_messages;

-- Public visitors may submit the contact form, but CANNOT read any messages or member data
CREATE POLICY "Allow public contact form inserts"
  ON public.contact_messages
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Note: No public SELECT/INSERT/UPDATE/DELETE policies on members, transactions,
-- or push_subscriptions — access goes strictly through safe SECURITY DEFINER RPCs below.

-- 4. Public non-PII helper: total Smart Card member count
CREATE OR REPLACE FUNCTION public.get_public_members_count()
RETURNS INTEGER
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::INTEGER FROM public.members;
$$;

-- 5. Safe Smart Card lookup by 10-digit mobile (returns card summary & visits ONLY)
CREATE OR REPLACE FUNCTION public.lookup_smart_card(p_mobile TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_mobile TEXT;
  v_member public.members%ROWTYPE;
  v_visits INTEGER;
BEGIN
  v_mobile := regexp_replace(COALESCE(p_mobile, ''), '\D+', '', 'g');
  IF char_length(v_mobile) = 12 AND left(v_mobile, 2) = '91' THEN
    v_mobile := substring(v_mobile FROM 3);
  ELSIF char_length(v_mobile) = 11 AND left(v_mobile, 1) = '0' THEN
    v_mobile := substring(v_mobile FROM 2);
  END IF;

  IF v_mobile !~ '^[6-9][0-9]{9}$' THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'invalid_mobile',
      'error', 'Please enter a valid 10-digit Indian mobile number.'
    );
  END IF;

  SELECT * INTO v_member
  FROM public.members
  WHERE mobile = v_mobile
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'not_found',
      'error', 'No Smart Card found for this mobile number.'
    );
  END IF;

  SELECT COUNT(*)::INTEGER INTO v_visits
  FROM public.transactions
  WHERE member_id = v_member.id;

  RETURN jsonb_build_object(
    'ok', true,
    'member', jsonb_build_object(
      'rdh_code', v_member.rdh_code,
      'full_name', v_member.full_name,
      'status', v_member.status,
      'discount_pct', 10,
      'created_at', v_member.created_at,
      'total_visits', v_visits
    )
  );
END;
$$;

-- 6. Safe Smart Card registration (atomic RDH-XXXX generation; returns existing card on duplicate)
CREATE OR REPLACE FUNCTION public.register_smart_card(
  p_full_name TEXT,
  p_mobile TEXT,
  p_source TEXT DEFAULT 'web'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name TEXT;
  v_mobile TEXT;
  v_source TEXT;
  v_code TEXT;
  v_member public.members%ROWTYPE;
  v_visits INTEGER;
BEGIN
  v_name := btrim(regexp_replace(COALESCE(p_full_name, ''), '\s+', ' ', 'g'));
  v_mobile := regexp_replace(COALESCE(p_mobile, ''), '\D+', '', 'g');
  v_source := left(COALESCE(NULLIF(btrim(p_source), ''), 'web'), 20);

  IF char_length(v_mobile) = 12 AND left(v_mobile, 2) = '91' THEN
    v_mobile := substring(v_mobile FROM 3);
  ELSIF char_length(v_mobile) = 11 AND left(v_mobile, 1) = '0' THEN
    v_mobile := substring(v_mobile FROM 2);
  END IF;

  IF char_length(v_name) < 2 OR char_length(v_name) > 80 THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'invalid_name',
      'error', 'Please enter your full name (2–80 characters).'
    );
  END IF;

  IF v_mobile !~ '^[6-9][0-9]{9}$' THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'invalid_mobile',
      'error', 'Please enter a valid 10-digit Indian mobile number.'
    );
  END IF;

  SELECT * INTO v_member
  FROM public.members
  WHERE mobile = v_mobile
  LIMIT 1;

  IF FOUND THEN
    SELECT COUNT(*)::INTEGER INTO v_visits
    FROM public.transactions
    WHERE member_id = v_member.id;

    RETURN jsonb_build_object(
      'ok', false,
      'code', 'already_registered',
      'error', 'This mobile number already has a Smart Card. Opening it now.',
      'member', jsonb_build_object(
        'rdh_code', v_member.rdh_code,
        'full_name', v_member.full_name,
        'status', v_member.status,
        'discount_pct', 10,
        'created_at', v_member.created_at,
        'total_visits', v_visits
      )
    );
  END IF;

  LOOP
    v_code := 'RDH-' || nextval('public.rdh_code_seq')::TEXT;
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.members WHERE rdh_code = v_code);
  END LOOP;

  INSERT INTO public.members (rdh_code, full_name, mobile, status, source)
  VALUES (v_code, v_name, v_mobile, 'active', v_source)
  RETURNING * INTO v_member;

  RETURN jsonb_build_object(
    'ok', true,
    'member', jsonb_build_object(
      'rdh_code', v_member.rdh_code,
      'full_name', v_member.full_name,
      'status', v_member.status,
      'discount_pct', 10,
      'created_at', v_member.created_at,
      'total_visits', 0
    )
  );
END;
$$;

-- 7. Grant execute strictly on our safe public RPCs
REVOKE ALL ON FUNCTION public.get_public_members_count() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.lookup_smart_card(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.register_smart_card(TEXT, TEXT, TEXT) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.get_public_members_count() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lookup_smart_card(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.register_smart_card(TEXT, TEXT, TEXT) TO anon, authenticated;
