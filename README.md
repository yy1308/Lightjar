# LightJar 拾光

A gamified parental screen time management system. Children earn "time coins" by completing tasks, then spend them on device usage. The core philosophy: **make earning more fun than spending**.

## Tech Stack

- **Frontend:** Vue 3 + TypeScript + Vite + PWA
- **Backend:** Supabase (PostgreSQL, Auth, Realtime, RLS)
- **State:** Pinia
- **i18n:** vue-i18n (Chinese primary)
- **Hosting:** Cloudflare Pages

## Getting Started

```bash
# Install dependencies
npm install

# Copy environment config
cp .env.example .env
# Edit .env with your Supabase credentials

# Start dev server
npm run dev

# Build for production
npm run build
```

## Supabase Setup

1. Create a project at [supabase.com](https://supabase.com)
2. Run the migration in `supabase/migrations/001_initial_schema.sql` via the SQL editor
3. Copy your project URL and anon key to `.env`

## Project Structure

```
src/
├── components/      # Shared UI components
├── views/
│   ├── auth/        # Login, Register
│   ├── child/       # Child-facing pages (Home, Tasks, Sign-in, Gacha, Profile)
│   └── parent/      # Parent-facing pages (Dashboard, Approvals, Task Mgmt, Gacha Mgmt, Settings)
├── stores/          # Pinia stores (auth, tasks, currency, signin, gacha)
├── services/        # Supabase client
├── types/           # TypeScript type definitions
├── router/          # Vue Router config
├── i18n/            # Translations
└── assets/styles/   # Global CSS
```

## Features (Phase 1 MVP)

- Dual currency system (Time Coins + Star Dust)
- Task system with S/A/B tiers
- Parent task publishing and approval workflow
- Sign-in calendar with streak bonuses
- Gacha seasonal reward draws
- Screen time tracking with consumption multipliers
- Mobile-first PWA with "Add to Home Screen"
