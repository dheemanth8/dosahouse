/* Unified Smart Card & Contact Storage Adapter
 *
 * Priority order:
 *   1) SUPABASE (recommended) — active whenever VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY are set.
 *      Uses locked-down PostgreSQL SECURITY DEFINER RPCs (no public PII SELECT).
 *   2) REST API — active when VITE_API_BASE_URL is set.
 *   3) LOCAL PREVIEW — zero-config localStorage fallback when no backend env vars are provided.
 */

import { DEFAULT_DISCOUNT_PCT, computeWalletCashback } from '../data/siteData';
import type { SmartCardMember, WalletTransaction } from '../types';
import { isValidIndianMobile, normalizeMobile } from './format';
import { isSupabaseConfigured, supabase } from './supabase';

const MEMBERS_DB_KEY = 'rdh_members_local_v1';
const SAVED_CARD_KEY = 'rdh_saved_smartcard_v1';
const CONTACT_DB_KEY = 'rdh_contact_local_v1';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export type StorageMode = 'supabase' | 'api' | 'local';
export const STORAGE_MODE: StorageMode = isSupabaseConfigured
  ? 'supabase'
  : API_BASE
    ? 'api'
    : 'local';

interface StoredMemberRecord extends SmartCardMember {
  mobile: string;
  source: string;
}

interface ContactRecord {
  name: string;
  phone: string;
  message: string;
  created_at: string;
}

interface RpcCardResponse {
  ok: boolean;
  code?: string;
  error?: string;
  member?: SmartCardMember;
}

function readLocalMembers(): StoredMemberRecord[] {
  try {
    const raw = localStorage.getItem(MEMBERS_DB_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalMembers(rows: StoredMemberRecord[]): void {
  try {
    localStorage.setItem(MEMBERS_DB_KEY, JSON.stringify(rows));
  } catch {
    // ignore quota errors
  }
}

function toSummary(record: StoredMemberRecord): SmartCardMember {
  return {
    rdh_code: record.rdh_code,
    full_name: record.full_name,
    status: record.status,
    discount_pct: record.discount_pct,
    wallet_balance: Number(record.wallet_balance || 0),
    total_cashback_earned: Number(record.total_cashback_earned || 0),
    created_at: record.created_at,
    total_visits: record.total_visits,
    wallet_history: Array.isArray(record.wallet_history) ? record.wallet_history : [],
  };
}

function nextRdhCode(existing: StoredMemberRecord[]): string {
  const used = new Set(existing.map((m) => m.rdh_code));
  for (let n = 1001 + existing.length; n < 10000; n++) {
    const code = `RDH-${n}`;
    if (!used.has(code)) return code;
  }
  return `RDH-${Math.floor(1000 + Math.random() * 9000)}`;
}

export function saveActiveCardLocally(member: SmartCardMember): void {
  try {
    localStorage.setItem(
      SAVED_CARD_KEY,
      JSON.stringify({
        rdh_code: member.rdh_code,
        full_name: member.full_name,
        status: member.status,
        discount_pct: member.discount_pct,
        wallet_balance: Number(member.wallet_balance || 0),
        total_cashback_earned: Number(member.total_cashback_earned || 0),
        created_at: member.created_at,
        total_visits: member.total_visits,
        wallet_history: Array.isArray(member.wallet_history) ? member.wallet_history : [],
      }),
    );
  } catch {
    // ignore
  }
}

export function getSavedActiveCard(): SmartCardMember | null {
  try {
    const raw = localStorage.getItem(SAVED_CARD_KEY);
    return raw ? (JSON.parse(raw) as SmartCardMember) : null;
  } catch {
    return null;
  }
}

export function clearSavedActiveCard(): void {
  try {
    localStorage.removeItem(SAVED_CARD_KEY);
  } catch {
    // ignore
  }
}

export function getLocalMembersCount(): number {
  return readLocalMembers().length;
}

export async function fetchMembersCount(): Promise<number> {
  if (STORAGE_MODE === 'supabase' && supabase) {
    const { data, error } = await supabase.rpc('get_public_members_count');
    if (!error && typeof data === 'number') return data;
    return 0;
  }

  if (STORAGE_MODE === 'api') {
    try {
      const res = await fetch(`${API_BASE}/api/public/config`);
      const data = await res.json().catch(() => ({}));
      if (res.ok && typeof data.total_members_count === 'number') {
        return data.total_members_count;
      }
    } catch {
      // ignore
    }
    return 0;
  }

  return getLocalMembersCount();
}

export class StoreError extends Error {
  code: string;
  member?: SmartCardMember;
  constructor(message: string, code = 'error', member?: SmartCardMember) {
    super(message);
    this.code = code;
    this.member = member;
  }
}

export async function lookupMemberByMobile(rawMobile: string): Promise<SmartCardMember> {
  const mobile = normalizeMobile(rawMobile);
  if (!isValidIndianMobile(mobile)) {
    throw new StoreError('Please enter a valid 10-digit Indian mobile number.', 'invalid_mobile');
  }

  if (STORAGE_MODE === 'supabase' && supabase) {
    const { data, error } = await supabase.rpc('lookup_smart_card', { p_mobile: mobile });
    if (error) {
      throw new StoreError('Unable to reach Smart Card database. Please try again.', 'network_error');
    }
    const payload = (data || {}) as RpcCardResponse;
    if (!payload.ok || !payload.member) {
      throw new StoreError(
        payload.error || 'No Smart Card found for this mobile number.',
        payload.code || 'not_found',
      );
    }
    return payload.member;
  }

  if (STORAGE_MODE === 'api') {
    const res = await fetch(`${API_BASE}/api/members/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ mobile }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new StoreError(data.error || 'No Smart Card found for this mobile number.', data.code || 'not_found');
    }
    return data.member as SmartCardMember;
  }

  const found = readLocalMembers().find((m) => m.mobile === mobile);
  if (!found) {
    throw new StoreError('No Smart Card found on this device for that mobile number.', 'not_found');
  }
  return toSummary(found);
}

export async function registerMember(input: {
  fullName: string;
  mobile: string;
  source?: string;
}): Promise<SmartCardMember> {
  const fullName = input.fullName.replace(/\s+/g, ' ').trim();
  const mobile = normalizeMobile(input.mobile);
  const source = (input.source || 'web').trim().slice(0, 20) || 'web';

  if (fullName.length < 2 || fullName.length > 80) {
    throw new StoreError('Please enter your full name (2–80 characters).', 'invalid_name');
  }
  if (!isValidIndianMobile(mobile)) {
    throw new StoreError('Please enter a valid 10-digit Indian mobile number.', 'invalid_mobile');
  }

  if (STORAGE_MODE === 'supabase' && supabase) {
    const { data, error } = await supabase.rpc('register_smart_card', {
      p_full_name: fullName,
      p_mobile: mobile,
      p_source: source,
    });
    if (error) {
      throw new StoreError('Unable to create your Smart Card right now. Please try again.', 'network_error');
    }
    const payload = (data || {}) as RpcCardResponse;
    if (!payload.ok && payload.code === 'already_registered' && payload.member) {
      throw new StoreError(
        payload.error || 'This mobile number already has a Smart Card.',
        'already_registered',
        payload.member,
      );
    }
    if (!payload.ok || !payload.member) {
      throw new StoreError(
        payload.error || 'Unable to register Smart Card right now.',
        payload.code || 'error',
      );
    }
    return payload.member;
  }

  if (STORAGE_MODE === 'api') {
    const res = await fetch(`${API_BASE}/api/members/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ full_name: fullName, mobile, source }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 409 && data.member) {
      throw new StoreError(
        data.error || 'This mobile number already has a Smart Card.',
        'already_registered',
        data.member as SmartCardMember,
      );
    }
    if (!res.ok) {
      throw new StoreError(data.error || 'Unable to register Smart Card right now.', data.code || 'error');
    }
    return data.member as SmartCardMember;
  }

  const members = readLocalMembers();
  const existing = members.find((m) => m.mobile === mobile);
  if (existing) {
    throw new StoreError(
      'This mobile number already has a Smart Card on this device. Opening it now.',
      'already_registered',
      toSummary(existing),
    );
  }

  const created: StoredMemberRecord = {
    rdh_code: nextRdhCode(members),
    full_name: fullName,
    mobile,
    source,
    status: 'active',
    discount_pct: DEFAULT_DISCOUNT_PCT,
    wallet_balance: 0,
    total_cashback_earned: 0,
    created_at: new Date().toISOString(),
    total_visits: 0,
    wallet_history: [],
  };
  writeLocalMembers([...members, created]);
  return toSummary(created);
}

/**
 * LOCAL PREVIEW ONLY: Records a FULL bill payment (no bill reduction!)
 * and credits 5% (below ₹1,000) or 10% (₹1,000+) cashback straight into the member's Wallet.
 * In live Supabase mode, run the locked-down `credit_wallet_cashback()` RPC from your server/counter.
 */
export function creditLocalWalletCashback(
  rdhCode: string,
  billAmount: number,
  note = 'Dining bill cashback',
): SmartCardMember {
  const cleanBill = Math.round(Number(billAmount || 0) * 100) / 100;
  if (!Number.isFinite(cleanBill) || cleanBill <= 0) {
    throw new StoreError('Please enter a valid bill amount greater than ₹0.', 'invalid_amount');
  }
  const members = readLocalMembers();
  const idx = members.findIndex((m) => m.rdh_code === rdhCode);
  if (idx < 0) {
    throw new StoreError('Smart Card member not found in local preview storage.', 'not_found');
  }

  const { pct, credit } = computeWalletCashback(cleanBill);
  const current = members[idx];
  const nextBalance = Math.round((Number(current.wallet_balance || 0) + credit) * 100) / 100;
  const nextEarned = Math.round((Number(current.total_cashback_earned || 0) + credit) * 100) / 100;

  const entry: WalletTransaction = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    txn_type: 'cashback_credit',
    bill_amount: cleanBill,
    cashback_pct: pct,
    amount: credit,
    balance_after: nextBalance,
    note,
    created_at: new Date().toISOString(),
  };

  const updated: StoredMemberRecord = {
    ...current,
    wallet_balance: nextBalance,
    total_cashback_earned: nextEarned,
    total_visits: Number(current.total_visits || 0) + 1,
    wallet_history: [entry, ...(current.wallet_history || [])].slice(0, 12),
  };

  members[idx] = updated;
  writeLocalMembers(members);
  const summary = toSummary(updated);
  saveActiveCardLocally(summary);
  return summary;
}

/** LOCAL PREVIEW ONLY: Redeems an amount from the member's Wallet balance. */
export function redeemLocalWallet(
  rdhCode: string,
  amount: number,
  note = 'Redeemed at counter',
): SmartCardMember {
  const cleanAmt = Math.round(Number(amount || 0) * 100) / 100;
  if (!Number.isFinite(cleanAmt) || cleanAmt <= 0) {
    throw new StoreError('Please enter a valid redeem amount greater than ₹0.', 'invalid_amount');
  }
  const members = readLocalMembers();
  const idx = members.findIndex((m) => m.rdh_code === rdhCode);
  if (idx < 0) {
    throw new StoreError('Smart Card member not found in local preview storage.', 'not_found');
  }

  const current = members[idx];
  const curBalance = Number(current.wallet_balance || 0);
  if (cleanAmt > curBalance) {
    throw new StoreError('Insufficient wallet balance.', 'insufficient_balance');
  }

  const nextBalance = Math.round((curBalance - cleanAmt) * 100) / 100;
  const entry: WalletTransaction = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    txn_type: 'wallet_redeem',
    bill_amount: 0,
    cashback_pct: 0,
    amount: cleanAmt,
    balance_after: nextBalance,
    note,
    created_at: new Date().toISOString(),
  };

  const updated: StoredMemberRecord = {
    ...current,
    wallet_balance: nextBalance,
    wallet_history: [entry, ...(current.wallet_history || [])].slice(0, 12),
  };

  members[idx] = updated;
  writeLocalMembers(members);
  const summary = toSummary(updated);
  saveActiveCardLocally(summary);
  return summary;
}

export async function submitContactMessage(input: {
  name: string;
  phone: string;
  message: string;
}): Promise<string> {
  const name = input.name.replace(/\s+/g, ' ').trim();
  const phone = input.phone.trim();
  const message = input.message.trim();

  if (name.length < 2 || message.length < 5) {
    throw new StoreError('Please include your name and a brief message.', 'invalid_contact');
  }

  if (STORAGE_MODE === 'supabase' && supabase) {
    const { error } = await supabase.from('contact_messages').insert({
      name: name.slice(0, 80),
      phone: phone.slice(0, 30),
      message: message.slice(0, 1000),
    });
    if (error) {
      throw new StoreError('Could not save your message right now. Please try again.', 'network_error');
    }
    return 'Thank you! Your message has been received by our team.';
  }

  if (STORAGE_MODE === 'api') {
    const res = await fetch(`${API_BASE}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ name, phone, message }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new StoreError(data.error || 'Could not send your message.', data.code || 'error');
    }
    return data.message || 'Thank you! Your message has been received by our team.';
  }

  try {
    const raw = localStorage.getItem(CONTACT_DB_KEY);
    const list: ContactRecord[] = raw ? JSON.parse(raw) : [];
    list.push({
      name: name.slice(0, 80),
      phone: phone.slice(0, 30),
      message: message.slice(0, 1000),
      created_at: new Date().toISOString(),
    });
    localStorage.setItem(CONTACT_DB_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
  return 'Saved locally in preview mode. Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY to .env to save messages to Supabase.';
}
