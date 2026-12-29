-- ============================================================================
-- RAJA'S DOSA HOUSE — SUPABASE (POSTGRESQL) SCHEMA & SECURE WALLET RPCs
-- Paste this entire file into Supabase Dashboard -> SQL Editor -> Run.
-- Safe to re-run on existing projects (uses IF NOT EXISTS / ADD COLUMN IF NOT EXISTS).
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
  wallet_balance NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (wallet_balance >= 0),
  total_cashback_earned NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (total_cashback_earned >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Safe migrations for existing members tables
ALTER TABLE public.members
  ADD COLUMN IF NOT EXISTS wallet_balance NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (wallet_balance >= 0);
ALTER TABLE public.members
  ADD COLUMN IF NOT EXISTS total_cashback_earned NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (total_cashback_earned >= 0);

-- Full billing & cashback ledger (full bill is paid — cashback is credited to wallet)
CREATE TABLE IF NOT EXISTS public.transactions (
  id BIGSERIAL PRIMARY KEY,
  member_id BIGINT NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  rdh_code TEXT NOT NULL,
  original_bill NUMERIC(10, 2) NOT NULL DEFAULT 0,
  discount_pct NUMERIC(5, 2) NOT NULL DEFAULT 5.0,
  discount_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  final_bill NUMERIC(10, 2) NOT NULL DEFAULT 0,
  admin_name TEXT NOT NULL DEFAULT 'Counter',
  note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Dedicated customer wallet passbook (credits & redemptions)
CREATE TABLE IF NOT EXISTS public.wallet_transactions (
  id BIGSERIAL PRIMARY KEY,
  member_id BIGINT NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  rdh_code TEXT NOT NULL,
  txn_type TEXT NOT NULL CHECK (txn_type IN ('cashback_credit', 'wallet_redeem')),
  bill_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  cashback_pct NUMERIC(5, 2) NOT NULL DEFAULT 0,
  amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  balance_after NUMERIC(10, 2) NOT NULL DEFAULT 0,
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
CREATE INDEX IF NOT EXISTS idx_wallet_txns_member_id ON public.wallet_transactions (member_id, created_at DESC);

-- 3. Enable Row Level Security (RLS) on every table
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public contact form inserts" ON public.contact_messages;

CREATE POLICY "Allow public contact form inserts"
  ON public.contact_messages
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Note: No public SELECT/INSERT/UPDATE/DELETE policies on members, transactions,
-- wallet_transactions, or push_subscriptions — access goes strictly through RPCs below.

-- 4. Public non-PII helper: total Smart Card member count
CREATE OR REPLACE FUNCTION public.get_public_members_count()
RETURNS INTEGER
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::INTEGER FROM public.members;
$$;

-- Helper: build safe member summary JSON including wallet balance & recent passbook
CREATE OR REPLACE FUNCTION public._build_member_card_json(p_member public.members)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_visits INTEGER;
  v_history JSONB;
BEGIN
  SELECT COUNT(*)::INTEGER INTO v_visits
  FROM public.transactions
  WHERE member_id = p_member.id;

  SELECT COALESCE(jsonb_agg(row_json), '[]'::JSONB) INTO v_history
  FROM (
    SELECT jsonb_build_object(
      'id', wt.id::TEXT,
      'txn_type', wt.txn_type,
      'bill_amount', wt.bill_amount,
      'cashback_pct', wt.cashback_pct,
      'amount', wt.amount,
      'balance_after', wt.balance_after,
      'note', wt.note,
      'created_at', wt.created_at
    ) AS row_json
    FROM public.wallet_transactions wt
    WHERE wt.member_id = p_member.id
    ORDER BY wt.created_at DESC, wt.id DESC
    LIMIT 10
  ) sub;

  RETURN jsonb_build_object(
    'rdh_code', p_member.rdh_code,
    'full_name', p_member.full_name,
    'status', p_member.status,
    'discount_pct', 10,
    'wallet_balance', p_member.wallet_balance,
    'total_cashback_earned', p_member.total_cashback_earned,
    'created_at', p_member.created_at,
    'total_visits', v_visits,
    'wallet_history', v_history
  );
END;
$$;

-- 5. Safe Smart Card lookup by 10-digit mobile (returns card, wallet & last 10 entries)
CREATE OR REPLACE FUNCTION public.lookup_smart_card(p_mobile TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_mobile TEXT;
  v_member public.members%ROWTYPE;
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

  RETURN jsonb_build_object(
    'ok', true,
    'member', public._build_member_card_json(v_member)
  );
END;
$$;

-- 6. Safe Smart Card registration (atomic RDH-XXXX code; starts with ₹0 wallet balance)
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
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'already_registered',
      'error', 'This mobile number already has a Smart Card. Opening it now.',
      'member', public._build_member_card_json(v_member)
    );
  END IF;

  LOOP
    v_code := 'RDH-' || nextval('public.rdh_code_seq')::TEXT;
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.members WHERE rdh_code = v_code);
  END LOOP;

  INSERT INTO public.members (rdh_code, full_name, mobile, status, source, wallet_balance, total_cashback_earned)
  VALUES (v_code, v_name, v_mobile, 'active', v_source, 0, 0)
  RETURNING * INTO v_member;

  RETURN jsonb_build_object(
    'ok', true,
    'member', public._build_member_card_json(v_member)
  );
END;
$$;

-- 7. COUNTER / ADMIN ONLY: Credit wallet cashback (FULL bill paid, NO bill reduction!)
-- Below ₹1,000 -> 5% credited to wallet; ₹1,000 & above -> 10% credited to wallet.
CREATE OR REPLACE FUNCTION public.credit_wallet_cashback(
  p_mobile TEXT,
  p_bill_amount NUMERIC,
  p_note TEXT DEFAULT 'Cashback credited for dining bill'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_mobile TEXT;
  v_member public.members%ROWTYPE;
  v_pct NUMERIC(5, 2);
  v_credit NUMERIC(10, 2);
BEGIN
  IF p_bill_amount IS NULL OR p_bill_amount <= 0 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Bill amount must be greater than 0.');
  END IF;

  v_mobile := regexp_replace(COALESCE(p_mobile, ''), '\D+', '', 'g');
  IF char_length(v_mobile) = 12 AND left(v_mobile, 2) = '91' THEN
    v_mobile := substring(v_mobile FROM 3);
  ELSIF char_length(v_mobile) = 11 AND left(v_mobile, 1) = '0' THEN
    v_mobile := substring(v_mobile FROM 2);
  END IF;

  SELECT * INTO v_member FROM public.members WHERE mobile = v_mobile FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Member not found.');
  END IF;

  v_pct := CASE WHEN p_bill_amount >= 1000 THEN 10.0 ELSE 5.0 END;
  v_credit := ROUND((p_bill_amount * v_pct / 100.0)::NUMERIC, 2);

  UPDATE public.members
  SET wallet_balance = wallet_balance + v_credit,
      total_cashback_earned = total_cashback_earned + v_credit
  WHERE id = v_member.id
  RETURNING * INTO v_member;

  -- Record full bill paid (final_bill = original_bill, no instant discount deduction)
  INSERT INTO public.transactions (member_id, rdh_code, original_bill, discount_pct, discount_amount, final_bill, note)
  VALUES (v_member.id, v_member.rdh_code, p_bill_amount, v_pct, v_credit, p_bill_amount, p_note);

  INSERT INTO public.wallet_transactions (member_id, rdh_code, txn_type, bill_amount, cashback_pct, amount, balance_after, note)
  VALUES (v_member.id, v_member.rdh_code, 'cashback_credit', p_bill_amount, v_pct, v_credit, v_member.wallet_balance, p_note);

  RETURN jsonb_build_object(
    'ok', true,
    'credited', v_credit,
    'cashback_pct', v_pct,
    'bill_paid', p_bill_amount,
    'member', public._build_member_card_json(v_member)
  );
END;
$$;

-- 8. COUNTER / ADMIN ONLY: Redeem customer wallet balance on a future visit
CREATE OR REPLACE FUNCTION public.redeem_wallet_balance(
  p_mobile TEXT,
  p_amount NUMERIC,
  p_note TEXT DEFAULT 'Redeemed at counter'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_mobile TEXT;
  v_member public.members%ROWTYPE;
BEGIN
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Redeem amount must be greater than 0.');
  END IF;

  v_mobile := regexp_replace(COALESCE(p_mobile, ''), '\D+', '', 'g');
  IF char_length(v_mobile) = 12 AND left(v_mobile, 2) = '91' THEN
    v_mobile := substring(v_mobile FROM 3);
  ELSIF char_length(v_mobile) = 11 AND left(v_mobile, 1) = '0' THEN
    v_mobile := substring(v_mobile FROM 2);
  END IF;

  SELECT * INTO v_member FROM public.members WHERE mobile = v_mobile FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Member not found.');
  END IF;

  IF v_member.wallet_balance < p_amount THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Insufficient wallet balance.');
  END IF;

  UPDATE public.members
  SET wallet_balance = wallet_balance - p_amount
  WHERE id = v_member.id
  RETURNING * INTO v_member;

  INSERT INTO public.wallet_transactions (member_id, rdh_code, txn_type, bill_amount, cashback_pct, amount, balance_after, note)
  VALUES (v_member.id, v_member.rdh_code, 'wallet_redeem', 0, 0, p_amount, v_member.wallet_balance, p_note);

  RETURN jsonb_build_object(
    'ok', true,
    'redeemed', p_amount,
    'member', public._build_member_card_json(v_member)
  );
END;
$$;

-- 9. Permissions: Public visitors may ONLY read count, lookup card, and register.
-- Cashback credit & redeem are restricted strictly to server/service_role (or admin SQL).
REVOKE ALL ON FUNCTION public.get_public_members_count() FROM PUBLIC;
REVOKE ALL ON FUNCTION public._build_member_card_json(public.members) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.lookup_smart_card(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.register_smart_card(TEXT, TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.credit_wallet_cashback(TEXT, NUMERIC, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.redeem_wallet_balance(TEXT, NUMERIC, TEXT) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.get_public_members_count() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lookup_smart_card(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.register_smart_card(TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.credit_wallet_cashback(TEXT, NUMERIC, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.redeem_wallet_balance(TEXT, NUMERIC, TEXT) TO service_role;
