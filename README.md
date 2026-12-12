# EBMA Web — Etymology-Based Multimedia Application (Chordates)

A responsive Next.js App Router web application for **EBMA (Etymology-Based Multimedia Application)**, connected directly to the existing EBMA Supabase backend (Authentication, PostgreSQL with Row-Level Security, Edge Functions, and Storage) without duplicating data or altering the mobile application.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, TypeScript, React 19)
- **Styling**: Tailwind CSS v4 with custom light/dark CSS color tokens (`light-dark()`, `Fraunces`, `Plus Jakarta Sans`, `JetBrains Mono`)
- **Backend & Auth**: Supabase (`@supabase/supabase-js` + `@supabase/ssr` cookie-based SSR sessions)
- **Icons**: `lucide-react`

---

## Environment Variables

Copy `.env.example` to `.env.local` in `ebma-web/` and supply your existing EBMA Supabase project values:

```ini
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-anon-publishable-key-here
```

### Security Rules
- Only the public project URL and publishable/anon key belong in `.env.local`.
- **Never** place `SUPABASE_SERVICE_ROLE_KEY` or secret keys in `ebma-web` client or server env files.
- All authorization is enforced server-side (`lib/auth/session.ts`, `proxy.ts`) and at the database layer via PostgreSQL Row-Level Security (RLS).

---

## Supabase Requirements

This web app shares the exact database schema, RLS policies, RPCs, Edge Functions, and Storage buckets defined in `../ebma/supabase/`:

1. **Migrations**: All existing migrations in `../ebma/supabase/migrations/` applied to the Supabase project.
2. **Edge Function**: `admin-create-user` deployed to support provisioning new users from `/admin/users`.
3. **Storage Buckets**:
   - `ebma-media` (public) — module PDFs, lecturer note attachments, media
   - `term-images` (public) — 16 Chordata dictionary illustrations (with local fallback images in `public/term-library/`)
   - `ebma-assignments` (private) — lecturer assignment attachments downloaded via short-lived signed URLs
4. **Auth Redirect URLs (Dashboard Config)**:
   Add your web callback URL(s) under **Authentication → URL Configuration → Redirect URLs** in the Supabase Dashboard so email verification links return to the web app:
   - Local development: `http://localhost:3000/auth/callback`
   - Production: `https://<your-domain>/auth/callback`
5. **Optional Proposed SQL Migration**:
   A reviewable SQL proposal (not applied remotely) is provided at `supabase/proposals/20261211000000_web_admin_role_and_assignment_storage.sql`.

---

## Running Locally

```bash
cd ebma-web
npm install
cp .env.example .env.local
# Fill NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local
npm run dev
```

Open `http://localhost:3000`.

### Verification Commands

```bash
npx tsc --noEmit
npm run lint
npm run build
```

---

## Available Roles & Access Map

User roles (`student`, `lecturer`, `admin`) are stored in `public.profiles` and verified on the server for every protected layout and page. Changing a URL directly does not bypass role boundaries.

| Route | Allowed Access | Description |
| --- | --- | --- |
| `/` | Public (redirects if signed in) | Editorial portal landing & interactive Chordate plate preview |
| `/login` | Public (redirects if signed in) | Role-verified email/password sign-in + resend confirmation |
| `/register` | Public (redirects if signed in) | Student self-registration (`student` role enforced by DB trigger) |
| `/auth/callback` | Public | Supabase email confirmation exchange (signs out temp session) |
| `/unauthorized` | Authenticated / Public | Access-denied notice for cross-role URL navigation |
| `/settings` | `student`, `lecturer`, `admin` | Display name, password change, theme (`light`/`dark`/`system`), reading scale, sign out |
| `/student` | `student` | Student dashboard, progress bar, continue learning, quick links |
| `/student/modules` | `student` | Published Chordata modules list |
| `/student/modules/[id]` | `student` | Module overview, objectives, interactive lesson reader, `{term:...}` links, attached docs |
| `/student/terms` | `student` | Searchable biological term & etymology library with category filters |
| `/student/terms/[id]` | `student` | Term detail plate: roots breakdown, origin, pronunciation, illustration |
| `/student/multimedia` | `student` | YouTube videos (`youtube-nocookie.com`) & module PDF resources |
| `/student/diagram` | `student` | Interactive Generalised Chordate anatomical plate |
| `/student/quizzes` | `student` | Published quizzes list & best scores |
| `/student/quizzes/[id]` | `student` | Server-scored quiz runner (`submit_quiz_attempt` RPC) & question review |
| `/student/progress` | `student` | Module completion stats, achievements, & quiz history |
| `/student/courses` | `student` | Course discovery & enrollment |
| `/student/assignments` | `student` | Class assignments, signed file download, & completion submission |
| `/lecturer` | `lecturer` | Lecturer overview, cohort module summary, & support topics |
| `/lecturer/courses` | `lecturer` | Create courses & view enrolled counts |
| `/lecturer/students` | `lecturer` | Enrolled student roster (RLS-scoped to lecturer's courses) |
| `/lecturer/students/[id]` | `lecturer` | Per-student progress & quiz attempt report |
| `/lecturer/modules` | `lecturer` | Review modules & manage lecturer-authored notes |
| `/lecturer/notes/new` | `lecturer` | Create learning note with optional document upload (`ebma-media`) |
| `/lecturer/assignments` | `lecturer` | Create assignments with required file (`ebma-assignments`) |
| `/lecturer/media` | `lecturer` | Add validated YouTube URLs & preview video catalog |
| `/admin` | `admin` | Admin overview with live backend counts |
| `/admin/users` | `admin` | Provision users (`admin-create-user` Edge Function) & manage role/active status |
| `/admin/content` | `admin` | Tabbed manager for modules, lessons, terms, & quizzes |
| `/admin/content/modules/[id]` | `admin` | Create or edit module metadata & objectives |
| `/admin/content/terms/[id]` | `admin` | Create or edit biological terms & word roots |
| `/admin/content/quizzes/[id]` | `admin` | Create or edit quizzes & manage `quiz_questions` |
| `/admin/media` | `admin` | Manage media catalog entries |

### Account Provisioning Note
- **Students** register via `/register`.
- **Lecturers** and **Admins** are provisioned by an existing Administrator via `/admin/users` (or via the Supabase Dashboard / `../ebma/scripts/bootstrap-staff-account.js`). No test credentials or passwords are stored in this repository.
