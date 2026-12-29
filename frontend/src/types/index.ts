export type MenuTiming = 'all' | 'morning' | 'evening';

export interface MenuCategory {
  id: string;
  label: string;
  description: string;
}

export interface MenuItem {
  num: number;
  name: string;
  price: number;
  category: string;
  timing: MenuTiming;
  featured: boolean;
  badge?: string;
  editorial_note?: string;
  image?: string;
  subtitle?: string;
  price_note?: string;
  code_label?: string;
}

export interface SignatureDish {
  idx: string;
  name: string;
  price: string;
  timing: string;
  tag: string;
  desc: string;
  image: string;
  video?: string;
  cat: string;
}

export interface MenuChapter {
  num: string;
  title: string;
  range: string;
  timing: string;
  desc: string;
  image: string;
  video?: string;
  cat: string;
}

export interface SiteSettings {
  brand_name: string;
  established_year: number;
  location_short: string;
  address: string;
  maps_url: string;
  latitude: number;
  longitude: number;
  geofence_radius_km: number;
  phone: string;
  email: string;
  hours_morning: string;
  hours_evening: string;
  parcel_charge: number;
  seating: string;
  google_rating: number | null;
  google_review_count: number | null;
  external_rating_source: string;
  external_rating_value: number;
  external_rating_count: number;
}

export interface WalletTransaction {
  id: string;
  txn_type: 'cashback_credit' | 'wallet_redeem';
  bill_amount: number;
  cashback_pct: number;
  amount: number;
  balance_after: number;
  note: string;
  created_at: string;
}

export interface SmartCardMember {
  rdh_code: string;
  full_name: string;
  status: 'active' | 'paused';
  discount_pct: number;
  wallet_balance: number;
  total_cashback_earned: number;
  created_at: string;
  total_visits: number;
  wallet_history?: WalletTransaction[];
}

export interface ToastItem {
  id: string;
  message: string;
  kind: 'info' | 'success' | 'error';
}
