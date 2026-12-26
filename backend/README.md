# Backend — Supabase (PostgreSQL)

This folder holds the cloud database schema, Row Level Security (RLS) policies, and safe `SECURITY DEFINER` RPC functions for **Raja's Dosa House**.

## Setup (3 Steps)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New Query**, paste [`supabase/schema.sql`](./supabase/schema.sql), and click **Run**.
3. Copy your **Project URL** and **Anon Public Key** from **Settings → API** into `../frontend/.env`:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_ANON_PUBLIC_KEY
   ```

## Security Overview

- RLS is enabled on `members`, `transactions`, `contact_messages`, and `push_subscriptions`.
- Public users **cannot** read phone numbers, member lists, bill amounts, or contact inquiries.
- Smart Card lookup and registration execute exclusively through:
  - `register_smart_card(p_full_name, p_mobile, p_source)`
  - `lookup_smart_card(p_mobile)`
  - `get_public_members_count()`
