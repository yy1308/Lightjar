# CLAUDE.md - AI Assistant Guide for LightJar (拾光)

## Project Overview

LightJar is a gamified parental screen time management system for children. Instead of passive time restrictions, children earn "time coins" by completing learning and life tasks, then spend them on device usage within a points-based economy. The core philosophy is "make earning more fun than spending."

**Status:** Design phase — the design spec (`LIGHTJAR-DESIGN.pdf`) is complete; implementation has not yet begun.

## Tech Stack (Planned)

| Layer | Technology | Notes |
|-------|-----------|-------|
| Frontend | Vue 3 + Vite + PWA | Mobile-first, "Add to Home Screen" support |
| Backend | Supabase (free tier) | PostgreSQL, Auth, Realtime, Row-Level Security |
| Hosting | Cloudflare Pages | Auto-deploy on push, global CDN, HTTPS |
| Domain | `xxx.pages.dev` | Free Cloudflare subdomain |

## Repository Structure

```
Lightjar/
├── CLAUDE.md                # This file — AI assistant guide
├── README.md                # Project readme
├── LIGHTJAR-DESIGN.pdf      # 8-page design specification (Chinese)
└── (no source code yet)
```

Once implementation begins, the expected structure will follow a standard Vue 3 + Vite layout:

```
Lightjar/
├── src/
│   ├── components/          # Vue components
│   ├── views/               # Page-level views
│   ├── stores/              # State management (Pinia)
│   ├── composables/         # Vue composables
│   ├── services/            # Supabase client & API wrappers
│   ├── router/              # Vue Router config
│   ├── assets/              # Static assets
│   └── App.vue / main.ts
├── public/                  # PWA manifest, icons
├── supabase/                # Database migrations & seed data
├── .env.example             # Environment variable template
├── package.json
├── vite.config.ts
└── ...
```

## Key Domain Concepts

### Dual Currency System
- **Time Coins (时间币):** Primary currency earned from tasks, spent on screen time
- **Star Dust (星尘):** Rare currency from achievements/streaks, spent on gacha draws and privilege shop

### Task Tiers
| Tier | Coins | Star Dust | Daily Limit | Examples |
|------|-------|-----------|-------------|---------|
| S | 25 | 3 | 2/day | English dictation, piano practice |
| A | 12 | 0 | 3/day | Reading 30 min, math worksheets |
| B | 5 | 0 | 3/day | Tidy room, brush teeth, exercise |

### Consumption Multipliers
- Weekdays: x2.0 (1 min costs 2 coins — discourages weekday usage)
- Weekends: x1.0 (1 min costs 1 coin)
- Homework must be completed by 7 PM to unlock daily spending

### User Roles
- **Parent:** Task publisher, approver, season designer, system admin
- **Child:** Task executor, time manager, reward system participant
- **Grandparent (optional):** Task confirmation helper (no device interaction)

### Trust Levels (Lv.0–Lv.4)
Controls how much autonomy the child has — from full parent oversight to self-managed with spot checks.

### Gamification Features
- Sign-in calendar (cumulative, not streak-based — avoids anxiety)
- Streak bonuses at 3/7/14/21/30 day milestones
- Achievement badges
- Level/EXP system (Lv.1–Lv.20 growth, then unlimited peak tiers)
- Gacha-style seasonal reward draws with finite pools
- NFC card integration (Phase 2+)

## Development Phases

### Phase 1 — MVP
Core gameplay, dual currency, task system, basic gacha, sign-in calendar, parent approval workflow.

### Phase 2
Weekly tasks, achievements, trust levels, time bank, NFC integration, advanced statistics.

### Phase 3
Battle Pass, Screen Time API integration, data analytics dashboard, onboarding flow.

## Development Commands (Expected)

Once the project is initialized:

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Run tests
npm run test

# Lint
npm run lint
```

## Conventions for AI Assistants

### Language
- The design document (`LIGHTJAR-DESIGN.pdf`) is in Chinese
- Code, comments, commit messages, and documentation should be in **English**
- UI text should support **Chinese (zh-CN)** as the primary locale with i18n support

### Code Style
- Use TypeScript throughout (`.ts` / `.vue` with `<script setup lang="ts">`)
- Follow Vue 3 Composition API patterns with `<script setup>`
- Use Pinia for state management
- Mobile-first CSS; no desktop-only layouts
- Components should be small, single-responsibility

### Database
- Use Supabase client library, not raw SQL in application code
- All tables must have Row-Level Security (RLS) policies
- Separate parent and child access at the database level
- Use Supabase Realtime for task submission notifications

### Security
- Never commit `.env` files or Supabase keys
- Role-based access control must be enforced server-side (RLS), not just in the UI
- Parent mode must be password-protected
- Evidence uploads (photos/audio) should be validated for size and type

### Git
- Branch naming: `feature/`, `fix/`, `docs/` prefixes
- Commit messages: concise, imperative mood ("Add task system" not "Added task system")
- Do not commit build artifacts or `node_modules/`

### Important Design Constraints
- Weekly screen time ceiling: 420 minutes (7 hours) default — configurable by parents
- Currency balances don't roll over weekly
- Failed task submissions prompt resubmission, never penalties
- The system should feel rewarding, not punitive
