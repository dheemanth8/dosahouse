# Raja's Dosa House — Full-Stack Project

Application folder:
`C:\Users\2005a\.gemini\antigravity\scratch\rajas-dosa-house-web`

## Folder Structure

```text
rajas-dosa-house-web/
├── frontend/                  # React 19 + Vite + TypeScript + Lenis web app
│   ├── public/                # Images, icons, PWA manifest
│   ├── src/
│   │   ├── components/        # Brand, IntroOverlay, Header, Footer, Modals, GeoPopup
│   │   ├── data/              # 78-item menu, chapters, settings (20 km radius)
│   │   ├── hooks/             # Smooth scroll (Lenis), reveals, tilt
│   │   ├── lib/               # Supabase client, storage adapter, QR & geo helpers
│   │   ├── pages/             # Home, About, Menu, Smart Card, Contact
│   │   ├── styles/            # main.css, intro.css, responsive.css, smooth.css
│   │   └── types/             # TypeScript interfaces
│   ├── .env.example           # Copy to frontend/.env with Supabase keys
│   ├── package.json
│   └── vercel.json            # SPA routing for Vercel deployment
├── backend/                   # Supabase PostgreSQL database layer
│   ├── supabase/schema.sql    # Tables, RLS policies, SECURITY DEFINER RPCs
│   └── README.md              # 3-step Supabase setup instructions
└── android/                   # Android Capacitor wrapper folder (kept intact)
```

## Quick Start

```powershell
# 1. Start frontend dev server
cd frontend
npm run dev
```

Open `http://127.0.0.1:5173/?intro=1` to preview the restyled opening intro.

## Connect Supabase Backend

Follow [`backend/README.md`](./backend/README.md) to run `backend/supabase/schema.sql` in Supabase and paste your keys into `frontend/.env`.

## Production Build

```powershell
cd frontend
npm run build
```

Deploy `frontend/dist` to Vercel (set Vercel's **Root Directory** to `frontend`).
