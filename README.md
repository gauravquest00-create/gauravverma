# GAURAV — Personal Engineering Portfolio & Secure Admin CMS

Complete 3-application TypeScript platform:
- `frontend/` — Public Next.js 15 App Router portfolio with Framer Motion 3D Perspective Featured Carousel, dynamic project documentation + README rendering, and ISR revalidation.
- `backend/` — Central Express + TypeScript + MongoDB (Mongoose) REST API with HttpOnly JWT session cookies, CSRF double-submit verification, login & enquiry rate limiting, Cloudinary uploads, and idempotent seeding.
- `admin/` — Independent mobile-first Next.js 15 PWA served at `/gavracadminportal` with collapsible desktop sidebar (`<` and `>`), full Project CRUD, Media Library, README Editor, Resume Manager, Site Settings, Enquiries, and Account Security.

## 1. Prerequisites
- Node.js 20+
- MongoDB (local MongoDB or MongoDB Atlas URI)
- Optional: Cloudinary account for cloud image/PDF hosting (falls back to local `/uploads` when unconfigured)

## 2. Seed Your Full `projects.txt` Dataset
Place your `projects.txt` file inside:
`backend/src/seeds/projects.txt`

The idempotent seed script (`backend/src/seeds/projects.seed.ts`) automatically detects `projects.txt`, parses `PROJECTS` verbatim without modifying any fields/URLs/flags, seeds the initial admin user `gaurav`, and initializes `SiteSettings`.

## 3. Local Startup (Windows `cmd.exe`)

### Terminal 1 — Backend (`http://localhost:5000`)
```bat
cd backend
copy .env.example .env
npm install
npm run seed
npm run dev
```

### Terminal 2 — Public Frontend (`http://localhost:3000`)
```bat
cd frontend
copy .env.example .env.local
npm install
npm run dev
```

### Terminal 3 — Admin PWA (`http://localhost:3001/gavracadminportal`)
```bat
cd admin
copy .env.example .env.local
npm install
npm run dev
```

Default initial admin credentials (configure in `backend/.env` before running `npm run seed`):
- Username: `gaurav`
- Password: `ChangeMe@Gaurav2026!` (change immediately in `/gavracadminportal/account`)

## 4. Production Deployment
- **Backend**: Deploy `backend/` to Render / Railway / Fly.io (`npm run build && npm start`). Set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL`, `ADMIN_URL`, `REVALIDATE_SECRET`, and `CLOUDINARY_*`.
- **Frontend**: Deploy `frontend/` to Vercel. Set `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`, and `REVALIDATE_SECRET`.
- **Admin PWA**: Deploy `admin/` as a separate Vercel project. Set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_FRONTEND_URL`. Access at `https://your-admin-domain/gavracadminportal`.
