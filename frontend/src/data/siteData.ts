import type { MenuCategory, MenuChapter, MenuItem, SignatureDish, SiteSettings } from '../types';

export const PARCEL_CHARGE = 5;
export const DEFAULT_DISCOUNT_PCT = 10;
export const WALLET_THRESHOLD_INR = 1000;
export const SMART_CARD_WALLET_TIERS = [
  { label: 'Below ₹1,000', discount: '5% Cashback' },
  { label: '₹1,000 & Above', discount: '10% Cashback' },
] as const;
export const SMART_CARD_DISCOUNT_TIERS = SMART_CARD_WALLET_TIERS;
export const SMART_CARD_DISCOUNT_NOTE =
  'Full bill paid · Below ₹1,000: 5% added to Wallet · ₹1,000+: 10% added to Wallet';

export function computeWalletCashback(billAmount: number): { pct: number; credit: number } {
  const clean = Math.max(0, Number(billAmount || 0));
  const pct = clean >= WALLET_THRESHOLD_INR ? 10 : 5;
  const credit = Math.round(clean * (pct / 100) * 100) / 100;
  return { pct, credit };
}

export const SITE_SETTINGS: SiteSettings = {
  brand_name: "Raja's Dosa House",
  established_year: 2023,
  location_short: 'Allagadda • NH-40 Route to Tirumala',
  address: 'Kadapa Bypass, NH-40 Kurnool–Kadapa Highway, Allagadda, Nandyal District, Andhra Pradesh 518543',
  maps_url: 'https://maps.app.goo.gl/6GXgKjv6sKGawoWX6',
  latitude: 15.1171254,
  longitude: 78.5085331,
  geofence_radius_km: 20,
  phone: '',
  email: '',
  hours_morning: '6:30 AM – 11:30 AM (Morning Tiffins)',
  hours_evening: '4:30 PM – 9:30 PM (Evening Tiffins)',
  parcel_charge: PARCEL_CHARGE,
  seating: 'Indoor & Outdoor Seating',
  google_rating: null,
  google_review_count: null,
  external_rating_source: 'Justdial',
  external_rating_value: 4.0,
  external_rating_count: 410,
};

export const MENU_CATEGORIES: MenuCategory[] = [
  { id: 'all', label: 'All', description: 'Every tiffin, dosa, brew, and refreshment we serve fresh daily.' },
  { id: 'pongal', label: 'Pongal', description: 'Slow-simmered morning classics enriched with pure desi ghee, pepper, and cashews.' },
  { id: 'dosas', label: 'Dosas', description: 'Crisp cast-iron tawa dosas, Andhra pesarattu, lacy ravva, utappam, and signature podi creations.' },
  { id: 'idly-vada', label: 'Idly & Vada', description: 'Steamed rice idlis, crisp medu vadas, and piping-hot amber sambar combinations.' },
  { id: 'tiffin-specials', label: 'More Tiffins', description: 'Morning pooris, evening chapathi, parota, chole puri, and our grand Mini Tiffin platter.' },
  { id: 'tea-coffee', label: 'Tea & Coffee', description: 'Brass-davara filter coffee, strong single tea, badam milk, and warm comfort brews.' },
  { id: 'cool-drinks', label: 'Cool Drinks', description: 'Chilled buttermilk, cool badam milk, and road-trip refreshments for the Tirumala drive.' },
];

export const MENU_ITEMS: MenuItem[] = [
  // --- DOSAS (1–35) ---
  { num: 1, name: 'Plain Dosa', price: 60, category: 'dosas', timing: 'all', featured: false },
  { num: 2, name: 'Ghee Plain Dosa', price: 110, category: 'dosas', timing: 'all', featured: false },
  { num: 3, name: 'Masala Dosa', price: 70, category: 'dosas', timing: 'all', featured: true, badge: 'Classic Favourite', editorial_note: 'Crisp golden crepe wrapped around warmly spiced potato masala, roasted to a delicate crunch and served with three house chutneys.', image: '/images/hero-dosa.jpg' },
  { num: 4, name: 'Karam Dosa', price: 70, category: 'dosas', timing: 'all', featured: false },
  { num: 5, name: 'Onion Dosa', price: 70, category: 'dosas', timing: 'all', featured: false },
  { num: 6, name: 'Ghee Masala Dosa', price: 130, category: 'dosas', timing: 'all', featured: false },
  { num: 7, name: 'Ghee Karam Dosa', price: 130, category: 'dosas', timing: 'all', featured: false },
  { num: 8, name: 'Ghee Onion Dosa', price: 130, category: 'dosas', timing: 'all', featured: false },
  { num: 9, name: 'Butter Dosa', price: 120, category: 'dosas', timing: 'all', featured: false },
  { num: 10, name: 'Butter Masala Dosa', price: 130, category: 'dosas', timing: 'all', featured: false, price_note: "PDF print showed '-4' (typo); set to ₹130 pending owner confirmation." },
  { num: 11, name: 'Kaju Podi Dosa', price: 150, category: 'dosas', timing: 'all', featured: false },
  { num: 12, name: 'Ghee Kaju Podi Dosa', price: 190, category: 'dosas', timing: 'all', featured: true, badge: 'Signature Icon', editorial_note: 'Our boldest creation: roasted whole cashews, stone-ground spiced gun-powder podi, and generous streams of pure ghee seared onto a lacy crisp dosa.', image: '/images/ghee-kaju-podi.jpg' },
  { num: 13, name: 'Pesarattu', price: 80, category: 'dosas', timing: 'all', featured: false },
  { num: 14, name: 'Ghee Pesarattu', price: 130, category: 'dosas', timing: 'all', featured: false },
  { num: 15, name: 'Onion Pesarattu', price: 90, category: 'dosas', timing: 'all', featured: false },
  { num: 16, name: 'Ghee Onion Pesarattu', price: 140, category: 'dosas', timing: 'all', featured: false },
  { num: 17, name: 'Masala Pesarattu', price: 90, category: 'dosas', timing: 'all', featured: false },
  { num: 18, name: 'Ghee Masala Pesarattu', price: 140, category: 'dosas', timing: 'all', featured: false },
  { num: 19, name: 'Cheese Dosa', price: 140, category: 'dosas', timing: 'all', featured: false },
  { num: 20, name: 'Paneer Dosa', price: 140, category: 'dosas', timing: 'all', featured: false },
  { num: 21, name: 'Ghee Paneer Dosa', price: 190, category: 'dosas', timing: 'all', featured: false },
  { num: 22, name: 'Set Dosa', price: 90, category: 'dosas', timing: 'all', featured: false },
  { num: 23, name: 'Ghee Set Dosa', price: 140, category: 'dosas', timing: 'all', featured: false },
  { num: 24, name: 'Ravva Dosa', price: 80, category: 'dosas', timing: 'all', featured: true, badge: 'Lacy Crisp Classic', editorial_note: 'Crisp perforated semolina ravva dosa alongside vibrant green-gram Andhra pesarattu, served with coconut chutney, fiery ginger chutney, and steaming sambar.', image: '/images/ravva-pesarattu.jpg' },
  { num: 25, name: 'Ghee Ravva Dosa', price: 130, category: 'dosas', timing: 'all', featured: false },
  { num: 26, name: 'Onion Ravva Dosa', price: 90, category: 'dosas', timing: 'all', featured: false },
  { num: 27, name: 'Ghee Onion Ravva Dosa', price: 140, category: 'dosas', timing: 'all', featured: false },
  { num: 28, name: 'Ravva Masala Dosa', price: 90, category: 'dosas', timing: 'all', featured: false },
  { num: 29, name: 'Ghee Ravva Masala Dosa', price: 140, category: 'dosas', timing: 'all', featured: false },
  { num: 30, name: 'Butter Ravva Dosa', price: 140, category: 'dosas', timing: 'all', featured: false },
  { num: 31, name: 'Butter Onion Ravva Dosa', price: 160, category: 'dosas', timing: 'all', featured: false, subtitle: 'Butter Masala Ravva Dosa' },
  { num: 32, name: 'Onion Utappam', price: 80, category: 'dosas', timing: 'all', featured: false },
  { num: 33, name: 'Ghee Onion Utappam', price: 130, category: 'dosas', timing: 'all', featured: false },
  { num: 34, name: 'Tomato Utappam', price: 80, category: 'dosas', timing: 'all', featured: false },
  { num: 35, name: 'Ghee Tomato Utappam', price: 130, category: 'dosas', timing: 'all', featured: false },

  // --- IDLY & VADA (36–47) ---
  { num: 36, name: 'Idly (2)', price: 40, category: 'idly-vada', timing: 'all', featured: false },
  { num: 37, name: 'Ghee Idly (2)', price: 70, category: 'idly-vada', timing: 'all', featured: false },
  { num: 38, name: 'Sambar Idly (2)', price: 60, category: 'idly-vada', timing: 'all', featured: false },
  { num: 39, name: '2 Idly + 1 Vada', price: 70, category: 'idly-vada', timing: 'morning', featured: false },
  { num: 40, name: 'Sambar 2 Idly + 1 Vada', price: 80, category: 'idly-vada', timing: 'morning', featured: true, badge: 'Morning Classic', editorial_note: 'Two feather-soft steamed idlis paired with a golden crackling medu vada, generously soaked in aromatic amber sambar and tempered with fresh ghee.', image: '/images/sambar-idly-vada.jpg' },
  { num: 41, name: '(1) Idly (1) Vada', price: 50, category: 'idly-vada', timing: 'morning', featured: false },
  { num: 42, name: 'Sambar (1) Idly (1) Vada', price: 60, category: 'idly-vada', timing: 'morning', featured: false },
  { num: 43, name: 'Idly (1)', price: 20, category: 'idly-vada', timing: 'all', featured: false },
  { num: 44, name: 'Vada (2)', price: 70, category: 'idly-vada', timing: 'morning', featured: false },
  { num: 45, name: 'Vada (1)', price: 35, category: 'idly-vada', timing: 'morning', featured: false },
  { num: 46, name: 'Sambar Vada (2)', price: 90, category: 'idly-vada', timing: 'morning', featured: false },
  { num: 47, name: 'Sambar Vada (1)', price: 45, category: 'idly-vada', timing: 'morning', featured: false },

  // --- PONGAL (48–49) ---
  { num: 48, name: 'Pure Ghee Pongal', price: 70, category: 'pongal', timing: 'morning', featured: true, badge: 'The #1 Craze • Limited Daily Batch', editorial_note: 'Velvety rice and moong dal slow-simmered before sunrise, finished with pooling desi ghee, toasted whole cashews, cracked Tellicherry pepper, and curry leaves. Sells out every morning.', image: '/images/ghee-pongal.jpg' },
  { num: 49, name: 'Vada, Pongal', price: 90, category: 'pongal', timing: 'morning', featured: true, badge: 'Breakfast Pairing', editorial_note: 'Our cult-favourite warm ghee pongal plated beside a freshly fried crisp medu vada, served with steaming sambar and fresh coconut chutney.', image: '/images/ghee-pongal.jpg' },

  // --- MORE TIFFINS (50–55) ---
  { num: 50, name: 'Poori', price: 70, category: 'tiffin-specials', timing: 'morning', featured: false },
  { num: 51, name: 'Poori (1)', price: 35, category: 'tiffin-specials', timing: 'morning', featured: false },
  { num: 52, name: 'Chapathi', price: 70, category: 'tiffin-specials', timing: 'evening', featured: false },
  { num: 53, name: 'Parota', price: 70, category: 'tiffin-specials', timing: 'evening', featured: false },
  { num: 54, name: 'Chole Puri', price: 90, category: 'tiffin-specials', timing: 'evening', featured: false },
  { num: 55, name: 'Poori & Chole Curry', price: 110, category: 'tiffin-specials', timing: 'evening', featured: false },

  // --- CUT DOSAS (56–61) ---
  { num: 56, name: 'Masala Dosa Cut', price: 80, category: 'dosas', timing: 'all', featured: false },
  { num: 57, name: 'Onion Dosa Cut', price: 80, category: 'dosas', timing: 'all', featured: false },
  { num: 58, name: 'Karam Dosa Cut', price: 80, category: 'dosas', timing: 'all', featured: false },
  { num: 59, name: 'Ghee Masala Dosa Cut', price: 140, category: 'dosas', timing: 'all', featured: false },
  { num: 60, name: 'Ghee Onion Dosa Cut', price: 140, category: 'dosas', timing: 'all', featured: false },
  { num: 61, name: 'Ghee Karam Dosa Cut', price: 140, category: 'dosas', timing: 'all', featured: false },

  // --- SINGLE EXTRAS (62–64) ---
  { num: 62, name: 'Sambar Idly (1)', price: 30, category: 'idly-vada', timing: 'all', featured: false },
  { num: 63, name: 'Chapathi (1)', price: 40, category: 'tiffin-specials', timing: 'evening', featured: false },
  { num: 64, name: 'Parota (1)', price: 40, category: 'tiffin-specials', timing: 'evening', featured: false },

  // --- TEA & COFFEE (65–71) ---
  { num: 65, name: 'Tea', price: 15, category: 'tea-coffee', timing: 'all', featured: false },
  { num: 66, name: 'Filter Coffee', price: 20, category: 'tea-coffee', timing: 'all', featured: true, badge: 'House Brew', editorial_note: 'Freshly pressed South Indian decoction blended with farm milk and pulled high between gleaming brass davara tumblers for a thick, velvety froth.', image: '/images/filter-coffee.jpg' },
  { num: 67, name: 'Boost', price: 20, category: 'tea-coffee', timing: 'all', featured: false },
  { num: 68, name: 'Horlicks', price: 20, category: 'tea-coffee', timing: 'all', featured: false },
  { num: 69, name: 'Badam Milk', price: 20, category: 'tea-coffee', timing: 'all', featured: false },
  { num: 70, name: 'Milk', price: 15, category: 'tea-coffee', timing: 'all', featured: false },
  { num: 71, name: 'Single Tea', price: 10, category: 'tea-coffee', timing: 'all', featured: false },

  // --- COOL DRINKS (72–77) ---
  { num: 72, name: 'Water Bottle', price: 20, category: 'cool-drinks', timing: 'all', featured: false },
  { num: 73, name: 'Cool Water Bottle', price: 25, category: 'cool-drinks', timing: 'all', featured: false },
  { num: 74, name: 'Cool Drink', price: 25, category: 'cool-drinks', timing: 'all', featured: false },
  { num: 75, name: 'Butter Milk', price: 35, category: 'cool-drinks', timing: 'all', featured: true, badge: 'Chilled Refreshment', editorial_note: 'Cool spiced buttermilk (majjiga) tempered with curry leaves, roasted cumin, and ginger alongside chilled saffron badam milk.', image: '/images/cool-drinks.jpg' },
  { num: 76, name: 'Maaza / Pulpy', price: 30, category: 'cool-drinks', timing: 'all', featured: false },
  { num: 77, name: 'Cool Badam Milk', price: 40, category: 'cool-drinks', timing: 'all', featured: false },

  // --- SPECIAL PLATTER ---
  { num: 78, name: 'Mini Tiffin', price: 180, category: 'tiffin-specials', timing: 'morning', featured: true, badge: 'The Complete Platter', editorial_note: 'One golden folded dosa, one soft steamed idli, one crisp medu vada, a brass bowl of pure ghee pongal, and one puffed poori — served with coconut chutney, ginger chutney, and steaming sambar.', image: '/images/mini-tiffin.jpg', code_label: 'SPECIAL' },
];

export const SIGNATURE_TRIO: SignatureDish[] = [
  {
    idx: '01',
    name: 'Pure Ghee Pongal',
    price: '₹70',
    timing: 'Morning Only · Limited Batch',
    tag: 'The #1 House Craze',
    desc: 'Slow-simmered short-grain rice and moong dal crowned with pooling desi ghee, toasted whole cashews, cracked pepper, and fragrant curry leaves. Add a crisp medu vada for ₹90.',
    image: '/images/ghee-pongal.jpg',
    video: '/videos/ghee-pongal.mp4',
    cat: 'pongal',
  },
  {
    idx: '02',
    name: 'Ghee Kaju Podi Dosa',
    price: '₹190',
    timing: 'All Day · Cast-Iron Roast',
    tag: 'Signature Icon',
    desc: 'A lacy golden crepe seared with stone-ground fiery terracotta podi, generous pure ghee, and golden roasted cashew halves — served with three fresh house chutneys and sambar.',
    image: '/images/ghee-kaju-podi.jpg',
    video: '/videos/ghee-kaju-podi.mp4',
    cat: 'dosas',
  },
  {
    idx: '03',
    name: 'Sambar Idly Vada',
    price: '₹80',
    timing: 'Morning Only · Classic Combo',
    tag: 'Breakfast Ritual',
    desc: 'Two feather-soft steamed rice idlis paired with one crackling medu vada, generously soaked in steaming amber drumstick sambar and finished with warm ghee.',
    image: '/images/sambar-idly-vada.jpg',
    video: '/videos/sambar-idly-vada.mp4',
    cat: 'idly-vada',
  },
];

export const MENU_CHAPTERS: MenuChapter[] = [
  {
    num: '01',
    title: 'Pure Ghee Pongal',
    range: '₹70 – ₹90',
    timing: 'Morning Only',
    desc: 'Focused sunrise batches of silky rice-dal Pongal enriched with ghee, cashews, and black pepper.',
    image: '/images/ghee-pongal.jpg',
    video: '/videos/ghee-pongal.mp4',
    cat: 'pongal',
  },
  {
    num: '02',
    title: 'Signature & Cut Dosas',
    range: '₹60 – ₹190',
    timing: 'All Day',
    desc: 'From classic Plain and Masala Roast to fiery Ghee Kaju Podi, Cheese, Paneer, and street-style Cut Dosas.',
    image: '/images/ghee-kaju-podi.jpg',
    video: '/videos/ghee-kaju-podi.mp4',
    cat: 'dosas',
  },
  {
    num: '03',
    title: 'Ravva & Pesarattu',
    range: '₹80 – ₹160',
    timing: 'All Day',
    desc: 'Crisp green-gram Andhra pesarattu and lacy golden onion ravva dosa fresh off cast iron.',
    image: '/images/ravva-pesarattu.jpg',
    cat: 'dosas',
  },
  {
    num: '04',
    title: 'Idly, Vada & Sambar',
    range: '₹20 – ₹90',
    timing: 'Morning & All Day',
    desc: 'Steamed rice idlis, crackling medu vadas, and comforting amber sambar pairings made daily.',
    image: '/images/sambar-idly-vada.jpg',
    video: '/videos/sambar-idly-vada.mp4',
    cat: 'idly-vada',
  },
  {
    num: '05',
    title: 'Mini Tiffin Platter',
    range: '₹180 · Special',
    timing: 'Morning Only',
    desc: 'One dosa, one idly, one vada, pure ghee pongal, and one poori served with chutneys and sambar.',
    image: '/images/mini-tiffin.jpg',
    cat: 'tiffin-specials',
  },
  {
    num: '06',
    title: 'Filter Coffee',
    range: '₹10 – ₹20',
    timing: 'All Day',
    desc: 'Velvety brass-davara filter coffee, strong single tea, and warm badam milk.',
    image: '/images/filter-coffee.jpg',
    cat: 'tea-coffee',
  },
  {
    num: '07',
    title: 'Cool Drinks',
    range: '₹20 – ₹40',
    timing: 'All Day',
    desc: 'Chilled spiced buttermilk (majjiga), cool saffron badam milk, and highway refreshments.',
    image: '/images/cool-drinks.jpg',
    cat: 'cool-drinks',
  },
];

export function getRatingMeta(settings: SiteSettings) {
  if (settings.google_rating && settings.google_review_count) {
    return {
      source: 'Google Reviews',
      value: settings.google_rating.toFixed(1),
      count: `${settings.google_review_count.toLocaleString('en-IN')}+ verified reviews`,
      verified: true,
    };
  }
  return {
    source: `${settings.external_rating_source} Listing`,
    value: settings.external_rating_value.toFixed(1),
    count: `${settings.external_rating_count.toLocaleString('en-IN')}+ public ratings`,
    verified: false,
  };
}
