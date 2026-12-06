# Orvanta — Full-Stack Agency & Digital Products Platform

Orvanta is a full-stack agency and digital-products platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, and **Supabase** (Postgres, Auth, Storage, and Row Level Security).

It brings together:
- **5 Core Agency Services**: Web Development, App Development, AI Automation, Social Media Management, and Video Editing (with `"Starting from ₹..."` pricing, samples/portfolio, and inquiry capture).
- **Digital Store**: Courses, e-books, video packs, and source code with external checkout/access links resolved server-side via `/go/[slug]`.
- **Team Profiles**: Public team directory and individual member pages.
- **User & Admin Panels**: Role-based access (`user`, `editor`, `admin`) enforced at both route proxy and database RLS levels.
- **Bilingual Support**: English (`en`) and Hinglish (`hi`) toggle via `orvanta_locale` cookie.

---

## Tech Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js `16.5.0` (App Router, Turbopack, `cacheComponents: true`) |
| Language | TypeScript `^5` |
| Styling | Tailwind CSS `4.3.3` + custom Orvanta design tokens |
| Fonts | `Sora` (display/headings) & `Inter` (body) via `next/font/google` |
| Database & Auth | Supabase Postgres + Supabase Auth (`@supabase/ssr`, `@supabase/supabase-js`) |
| Validation & Icons | `zod`, `lucide-react` |

---

## Local Setup (For New Contributors)

### 1. Prerequisites
- Node.js `22+` and `npm`
- A Supabase project (staging or local)

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your Supabase keys:

```bash
cp .env.example .env.local
```

Required variables:
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase public anon key
- `SUPABASE_SERVICE_ROLE_KEY` — **Server-only** service role key (never expose to browser)
- `NEXT_PUBLIC_SITE_URL` — e.g. `http://localhost:3000`

Optional (for Phase 3+):
- `RESEND_API_KEY` — Lead notification & confirmation emails
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` — Inquiry spam protection

### 4. Apply Database Schema & Seed Data
Run the SQL files in order via Supabase SQL Editor or Supabase CLI (`supabase db push`):
1. `supabase/migrations/0001_initial_schema.sql` — Creates all 14 tables, `public_products` view, `is_admin()` / `is_editor_or_admin()` helpers, audit triggers, RLS policies, and storage buckets (`covers`, `team`, `site`).
2. `supabase/seed.sql` — Seeds the 5 core services and default `site_settings`.

To promote your first user to admin after signing up:
```sql
update public.profiles
set role = 'admin'
where id = '<your-auth-user-uuid>';
```

### 5. Run Locally
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Project Structure

```text
├── public/
│   └── icon.svg                      # Ring-only Orvanta favicon
├── supabase/
│   ├── migrations/
│   │   └── 0001_initial_schema.sql   # Full Postgres schema, RLS, triggers, storage
│   └── seed.sql                      # 5 core services + default brand settings
├── src/
│   ├── app/
│   │   ├── globals.css               # Orvanta color tokens & utility classes
│   │   ├── layout.tsx                # Root layout with Sora & Inter fonts
│   │   ├── page.tsx                  # Bilingual home page (wrapped in <Suspense>)
│   │   ├── login/page.tsx            # Email/password sign-in & sign-up
│   │   ├── auth/callback/route.ts    # Supabase OAuth / email callback
│   │   └── go/[slug]/route.ts        # Server-side product redirect + click tracking
│   ├── components/
│   │   ├── brand/orvanta-logo.tsx    # SVG logo + 4-point sparkle motif
│   │   └── layout/
│   │       ├── navbar.tsx            # Responsive header + EN/HI toggle
│   │       └── footer.tsx            # Deep maroon footer + legal links
│   ├── lib/
│   │   ├── i18n.ts                   # English & Hinglish dictionary + cookie helpers
│   │   └── supabase/
│   │       ├── client.ts             # Browser Supabase client
│   │       ├── server.ts             # Server SSR client + service_role admin client
│   │       └── middleware.ts         # Session refresh & role checks
│   └── proxy.ts                      # Next.js 16 proxy entrypoint (replaces middleware.ts)
├── next.config.ts                    # Security headers, image formats, cacheComponents
└── .env.example                      # Environment variable template
```

---

## Brand & Design System

| Token | Hex | Usage |
| --- | --- | --- |
| Primary Crimson | `#C2004F` | Headings, primary buttons, links |
| Deep Maroon | `#8A0030` | Hover states, footer |
| Hot Pink | `#FF0A7B` | Accents, badges, sparkles |
| Coral | `#FF6B4A` | Secondary accent, gradient mid/end |
| Peach | `#FFB89A` | Borders, soft tags, subtle highlights |
| Page Background | `#FFFFFF` / `#FFF7F5` | Clean white & warm blush sections |
| Body Text | `#1A0B12` | High-contrast warm black |

CSS utilities in `src/app/globals.css`:
- `.bg-brand-gradient` — `#FF0A7B` → `#FF6B4A` → `#FFB89A`
- `.card-surface` — `16px` radius with soft shadow
- `.featured-gradient-border` — Gradient border for featured cards

---

## Important Conventions & Security Rules

1. **Next.js 16 `proxy.ts` Convention**:
   - This project uses `src/proxy.ts` (exporting `proxy`) instead of the deprecated `middleware.ts`.
   - `/dashboard/*` redirects unauthenticated users to `/login`.
   - `/admin/*` rewrites non-admins and unauthenticated requests to `/not-found` (`404`).

2. **`cacheComponents: true` & `cookies()`**:
   - In Next.js 16.5 with `cacheComponents: true`, any Server Component reading `cookies()`, `headers()`, or dynamic data must be wrapped in `<Suspense>` (see `src/app/page.tsx`).

3. **Never Expose `products.external_url` Publicly**:
   - Public pages and queries **must** read from the `public_products` view, which omits `external_url`.
   - Only `/go/[slug]` (`src/app/go/[slug]/route.ts`) reads `products.external_url` on the server via `createAdminClient()`, records a row in `product_clicks`, and returns a `302` redirect.

4. **Never Leak `SUPABASE_SERVICE_ROLE_KEY`**:
   - `createAdminClient()` in `src/lib/supabase/server.ts` is strictly server-only. Never import it into `"use client"` components.

5. **Bilingual Content (`en` / `hi`)**:
   - UI strings live in `src/lib/i18n.ts`.
   - Database tables (`services`, `samples`, `products`, `team_members`) include a `translations` `jsonb` column (`{"hi": {...}}`) so admin-managed content can also be localized.

---

## Roadmap & Handoff Guide (What to Build Next)

- **Phase 0 & 1 (Done)**: Next.js + Tailwind setup, brand tokens & SVG logo, full Supabase schema/RLS/storage SQL, SSR auth clients, `proxy.ts` route protection, `/go/[slug]` redirect, bilingual home & login starter.
- **Phase 2 — Admin Panel Core (`/admin/*`)**:
  - Admin layout, dashboard stats, CRUD for `services`, `samples`, `team_members`, `site_settings`, and image upload to Supabase Storage (`covers`, `team`, `site`) with WebP compression.
- **Phase 3 — Public Website & Inquiry Flow**:
  - `/services`, `/services/[slug]`, `/portfolio`, `/portfolio/[slug]`, `/team`, `/team/[slug]`, `/about`, `/contact`, and `/privacy`, `/terms`, `/refund`.
  - Inquiry form with Zod validation, IP rate limiting, honeypot + Cloudflare Turnstile, and Resend email notifications.
- **Phase 4 — Digital Store**:
  - `/store` (filters by type, category, search) and `/store/[slug]` (reading from `public_products`, CTA linking to `/go/[slug]`), plus wishlist support.
- **Phase 5 — User Dashboard (`/dashboard/*`) & Admin Leads**:
  - Profile management, My Inquiries status tracking, Saved Wishlist, Notifications, and Admin Leads module (status updates, internal notes, CSV export).
- **Phase 6 & 7 — Security, SEO & Launch**:
  - Admin TOTP 2FA, `sitemap.xml`, `robots.txt`, JSON-LD structured data, Sentry monitoring, RLS test suite (`anon`, `user`, `admin`), and production deployment on Vercel + Supabase Cloud.

---

## Useful Commands

```bash
npm run dev     # Start development server
npm run lint    # Run ESLint
npm run build   # Run TypeScript check + production build
```
