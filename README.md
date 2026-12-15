# InfluenceIQ — Influencer Campaign Performance Dashboard

A modern, interactive SaaS prototype for marketing agencies and brands to manage influencer campaigns, bulk-import creator deliverables via Excel/CSV, analyze cross-platform performance, track historical snapshots, and explore simulated AI audience sentiment.

> **Prototype Disclaimer:** This application runs in **Demo Mode** using realistic sample data and browser `LocalStorage` persistence. No live social media APIs or OpenAI keys are connected in the frontend. Browser `LocalStorage` data is local to a single device/browser and is not shared across users.

---

## Key Features

- **Demo Authentication**: Login (`/login`), Signup (`/signup`), and Forgot Password (`/forgot-password`) screens powered by React Hook Form + Zod, clearly separated from production authentication.
  - **Demo Email:** `admin@influenceiq.com`
  - **Demo Password:** `Admin@123`
- **Overview Dashboard (`/`)**: 6 KPI cards with period-over-period growth badges, Campaign Performance Over Time line chart, Platform Performance bar chart, Influencer Category donut chart, Engagement Breakdown, and Top Performing Influencers ranking table.
- **Global Interactive Filters**: Filter by Campaign, Platform (`Instagram`, `YouTube`, `X`), Influencer Category (`Meme Pages`, `Entertainment`, `Lifestyle`, `Technology`, `Fashion`, `Food`), Influencer Name, Content Format, and Date Range. All KPIs, charts, and tables update live together.
- **Campaign Management (`/campaigns` & `/campaigns/[id]`)**: Full CRUD (create, edit, delete), status filtering (`Draft`, `Active`, `Paused`, `Completed`), sorting, and campaign detail view with creator breakdown, platform distribution, and sentiment summary.
- **Excel / CSV Bulk Upload (`/upload`)**: Drag-and-drop `.xlsx`, `.xls` (SheetJS) and `.csv` (PapaParse) parsing, interactive column mapping, row-level validation (required columns, platform check, URL format, duplicate URL detection), valid/invalid row tabs, downloadable CSV error report, sample `.xlsx` template download, and automatic creation/updating of campaigns, influencers, and content records.
- **Influencer Directory (`/influencers` & `/influencers/[id]`)**: Searchable, filterable, sortable directory of 22+ seeded creators with detailed creator drill-down pages.
- **Content Library (`/content`)**: Paginated, searchable, and sortable content table with distinct platform icons, performance detail modal, external post links, and per-item simulated refresh.
- **Platform & Historical Analytics (`/analytics`)**: Platform-specific breakdowns (`Instagram`, `YouTube`, `X`) explicitly marking unavailable metrics as `Not available`, plus 35+ days of historical performance snapshots (`7d`, `30d`, `90d`, `custom`) that append new snapshots on refresh without overwriting history.
- **AI Sentiment Analysis (`/sentiment`)**: 110+ sample comments with Positive/Neutral/Negative distribution donut chart, searchable comments table, and modular mock AI Insights generator (`Generate AI Insights`).
- **Reports (`/reports`)**: Filterable live preview and CSV exports for Campaign, Influencer, Platform, and Sentiment reports.
- **Integrations & Sync Control (`/integrations`)**: Simulated platform connection cards with API auth/scope documentation and failed-sync retry simulation.
- **Settings (`/settings`)**: Profile editing, number formatting & default date range preferences, notification toggles, JSON workspace backup export, and Reset Demo Data.

---

## Tech Stack

- **Framework:** Next.js 14 (App Router), React 18, TypeScript
- **Styling & UI:** Tailwind CSS, Radix UI / Shadcn-style primitives, Lucide React
- **Charts:** Recharts
- **Spreadsheets:** SheetJS (`xlsx`) & PapaParse (`papaparse`)
- **Forms & Validation:** React Hook Form + Zod
- **Persistence (Prototype):** Browser `LocalStorage`

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables (optional for prototype):**
   ```bash
   cp .env.example .env.local
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) and sign in with `admin@influenceiq.com` / `Admin@123` (or click **Auto-fill credentials**).

4. **Type-check & build for production:**
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   ```

---

## Project Structure

```text
src/
├── app/                     # Next.js App Router pages (/, /campaigns, /influencers, /content, /analytics, /sentiment, /reports, /integrations, /settings, /upload, /login, /signup, /forgot-password)
├── components/
│   ├── campaigns/           # Campaign create/edit modal
│   ├── dashboard/           # Overview dashboard charts & KPIs
│   ├── filters/             # Reusable GlobalFilterBar
│   ├── layout/              # Fixed sidebar + responsive topbar DashboardShell
│   ├── providers/           # AppProvider (state, auth, filters, toasts, LocalStorage sync)
│   ├── ui/                  # Reusable Shadcn/UI primitives + PlatformIcon
│   └── upload/              # Drag-and-drop Excel/CSV importer & validator
├── data/                    # Realistic seeded sample dataset (6 campaigns, 22 influencers, 44 content items, 110 comments, 35 snapshots)
├── lib/
│   ├── services/            # Modular auth, storage, analytics, import, export, AI sentiment, sync, and platform API specs
│   ├── utils/               # Number/date formatting & cn utility
│   └── validations/         # Zod validation schemas
└── types/                   # Shared TypeScript interfaces
```

---

## Vercel Deployment & Production Roadmap

### Deploying to Vercel
This project uses the Next.js App Router with zero filesystem persistence, so it deploys directly to Vercel:
1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the repository in the Vercel Dashboard.
3. Keep default Next.js build settings (`npm run build`) and deploy.

### Connecting Real APIs & Production Storage
1. **Persistent Multi-User Database:** Replace `src/lib/services/storageService.ts` with Supabase / PostgreSQL (via Prisma or Drizzle ORM) so campaigns, creators, content, and snapshots persist across users and devices.
2. **Production Authentication:** Replace demo auth in `src/lib/services/authService.ts` with NextAuth.js / Auth.js or Supabase Auth backed by HTTP-only cookies.
3. **Social Platform APIs:** Wire `src/lib/services/instagramService.ts`, `youtubeService.ts`, and `xService.ts` inside server-side Route Handlers using server-only secrets (`META_APP_ID`, `META_APP_SECRET`, `YOUTUBE_API_KEY`, `X_BEARER_TOKEN`).
4. **AI Sentiment Analysis:** Move `generateSentimentInsights` in `src/lib/services/aiSentimentService.ts` behind a server Route Handler (`/api/ai/sentiment`) reading `process.env.OPENAI_API_KEY` on the server only.
5. **Automated 24-Hour Refresh:** Add a `vercel.json` cron entry pointing to a protected `/api/cron/sync` Route Handler validated via `CRON_SECRET` to fetch fresh metrics daily and append new historical snapshots to your database.
