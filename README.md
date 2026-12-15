# Technoverse Myanmar — Web Frontend (`srs-web`)

Next.js 16 (App Router + Turbopack) + React 19 + Tailwind CSS v4 + TanStack Query + Framer Motion + Socket.IO frontend for **Technoverse Myanmar**.

---

## Prerequisites

- **Node.js 20+** and **npm**
- **`srs-server`** running on `http://localhost:4000` (with MongoDB running via `srs-infra`)

---

## Step-by-Step Setup

### Step 1: Enter the `srs-web` directory

```bash
cd srs-web
```

### Step 2: Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
# macOS / Linux
cp .env.example .env.local

# Windows (Command Prompt)
copy .env.example .env.local
```

Verify `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=srs-super-secure-nextauth-secret-key-2026-production

# Optional: Google OAuth 2.0 SSO
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Start the Development Server

```bash
npm run dev
```

Open **`http://localhost:3000`** in your browser.

---

## Build & Quality Checks

```bash
# TypeScript check
./node_modules/.bin/tsc --noEmit

# Lint
npm run lint

# Production build & start
npm run build
npm start
```

---

## Portals & Key Features

### 1. Public Website (`/`)
- **Home (`/`)**, **Programs (`/programs`, `/programs/[id]`)**, **Subjects (`/subjects`)**, **Our Tutors (`/tutors`, `/tutors/[id]`)**, **Activities & Contact (`/activities`)**, **About Us (`/about`)**, and **Free Consultation (`/consultation`)**.
- Official Technoverse Myanmar social links (Facebook, Telegram, YouTube, TikTok) and contact details synced from MongoDB.

### 2. Student Portal (`/dashboard`)
- **My Learning (`/dashboard/my-learning`)**: Live syllabus module progress bar (`completed/total`), per-module status breakdown, enrolled `Level · Section`, and printable **Certificate of Completion** modal automatically unlocked at `100%`.
- **Enrollment (`/dashboard/enrollment`)**: Select **Class / Program**, **Level** (`Level 1`–`Level 3`, `Level 1+2`), **Section** (`Section 1`–`Section 3`, `One-on-One`), FB Messenger Name, and Technoverse Myanmar payment accounts (`KBZ Pay`, `KBZ Mobile Banking`, `AYA Pay`, `AYA Mobile Banking`) with receipt upload.
- **Assignments (`/dashboard/assignments`)**: View reference links, download instructor materials (video/PDF/image/doc), preview inline, and submit or re-upload work.
- **Messages (`/dashboard/messages`) & Notification Bell**: Real-time Socket.IO chat with advisors plus header notification bell where clicking or completing a message card clears it immediately.

### 3. Instructor Portal (`/instructor`)
- **My Courses & Syllabus (`/instructor/courses`, `/instructor/courses/[id]`)**: Manage curriculum modules with 1-click `Pending` / `In Progress` / `Completed` status controls and live completion progress bar (auto-issues student certificates at 100%).
- **Assignments (`/instructor/assignments`)**: Create assignments with file uploads (video, PDF, image, doc) and review/grade student submissions.
- **Messages (`/instructor/messages`) & Notification Bell**: Real-time student chat and header message notification bell.
- **My Profile (`/instructor/profile`)**: Update account info, mentor bio, and **Typical Availability** schedule displayed on `/tutors/[id]`.

### 4. Admin Portal (`/admin`)
- **Programs, Subjects & Tutors**: Full CRUD with live syllabus progress tracking, bi-directional Subject/Program/Instructor linking, and Tutor weekly availability editor.
- **Payments & Consultations**: Review payment receipts, approve enrollments, manage consultation requests, and live **Admin Notification Bell**.
- **Activities & Contact (`/admin/platform-activities`)**: Publish public Activities & Achievements and manage Technoverse Myanmar contact/social links.
- **User Management & Activity History**: Role-based access control (`admin`, `coordinator`, `finance_manager`, `content_manager`, `instructor`, `student`) and real MongoDB audit trail.

---

## Troubleshooting

- **API requests failing (`Network Error`)**: Ensure `srs-server` is running on port `4000` and `NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1` is set in `.env.local`.
- **Realtime chat or notifications not updating**: Confirm `NEXT_PUBLIC_SOCKET_URL=http://localhost:4000` matches your running backend port.
- **Port `3000` already in use**:
  ```bash
  kill -9 $(lsof -t -i:3000)
  ```
