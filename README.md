# RentIndore — Smart Rental Discovery & Matching Platform

> **"Find. Match. Rent. in Indore"** · *"A Smarter Way to Find Home"*
> Final-Year Major Project — **Department of Information Technology, SGSITS Indore**

RentIndore is a production-ready, zero-brokerage full-stack rental discovery and intelligent property-matching web application tailored for students and working professionals in Indore, India.

---

## Key Features

- **Weighted Multi-Factor Smart Matching Engine (`0–100%`)**: Ranks every rental listing against a seeker's budget, commute anchor (SGSITS, Vijay Nagar IT hubs, Palasia, Rajwada, Super Corridor, or any map pin), desired amenities, property type/furnishing, and locality/gender policy — complete with transparent progress-bar score breakdowns and human-readable reasons.
- **Interactive Explore & OpenStreetMap View**: Grid and interactive `react-leaflet` map toggle across 16 Indore localities, URL-synced filters (budget slider, locality, type, BHK, furnishing, gender, amenities, verified-only), sorting (including Smart Match score), and pagination.
- **Transparent First-Month Cost Breakdown**: Every listing details monthly rent, refundable deposit, maintenance, electricity policy, `₹0` brokerage badge, and Total First-Month Cost.
- **Side-by-Side Comparison & Wishlist**: Compare up to 3 properties in a structured feature/amenities matrix and save favorites to a persistent wishlist.
- **Rent Affordability Calculator**: Interactive 30%-rule calculator recommending maximum affordable rent from monthly income or student allowance.
- **Role-Based Dashboards**:
  - **Seeker Dashboard**: Wishlist, visit request status tracking, and quick profile/budget updates.
  - **Owner Dashboard**: Listing analytics, add/edit/delete properties with interactive map coordinate picker & image previews, and visit request approval/rejection.
  - **Admin Control Center**: Platform KPIs, Recharts locality & property-type analytics, user directory, and one-click listing verification.

---

## System Architecture

```mermaid
flowchart LR
    U["Seeker / Owner / Admin Browser"] -->|"Next.js 14 App Router + Tailwind + Framer Motion"| FE["Vercel Frontend (client/)"]
    FE -->|"Axios REST + JWT Bearer Token"| BE["Render Node.js + Express API (server/)"]
    BE -->|"Match Engine (Haversine + Multi-Factor Scoring)"| ME["utils/matchEngine.js"]
    BE -->|"Mongoose ODM"| DB[("MongoDB Atlas")]
    FE -->|"Map Tiles & Pins"| OSM["OpenStreetMap / Leaflet"]
```

---

## Smart Matching Algorithm (`server/utils/matchEngine.js`)

For each listing $L$ and seeker preference profile $P$, RentIndore computes a deterministic compatibility score in $[0, 100]$:

| Factor | Weight | Scoring Rule |
| --- | --- | --- |
| **Budget Fit** | **30%** | Full score if estimated monthly cost (`rent + maintenance + ₹800 if electricity excluded`) is within `budgetMax`; decays linearly to `0` up to `+25%` over budget. |
| **Commute Distance** | **25%** | Haversine great-circle distance from seeker's college/workplace pin; full score at $\le 1\text{ km}$, decays linearly to `0` at $10\text{ km}$. Generates `"X min walk"` (5 km/h) or `"X min drive"` text. |
| **Amenities Overlap** | **20%** | `20 × (matched amenities / desired amenities)`. |
| **Type & Furnishing** | **15%** | Exact or near-match scoring across property type (`9 pts`) and furnishing (`6 pts`). |
| **Area & Gender Policy** | **10%** | Preferred locality match (`6 pts`) + gender compatibility (`4 pts`). **Hard constraint**: a strict gender mismatch caps the overall score at **20/100**. |

---

## Tech Stack

- **Frontend (`/client`)**: Next.js 14 (App Router), React 18, JavaScript, Tailwind CSS (dark mode `class`), Framer Motion, Lucide Icons, React-Leaflet + OpenStreetMap, Recharts, React Hot Toast, Axios.
- **Backend (`/server`)**: Node.js, Express, Mongoose (MongoDB), JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `helmet`, `cors`, `morgan`.

---

## Local Setup

### 1. Prerequisites
- Node.js `v18+` (tested on `v24.22.0`)
- MongoDB Atlas URI or local MongoDB (`27017`). *(For quick local demos without MongoDB installed, `USE_MEMORY_DB_FALLBACK=true` in `server/.env` automatically boots an in-memory MongoDB instance and seeds sample data.)*

### 2. Backend Setup
```bash
cd server
cp .env.example .env
# Edit .env with your MONGO_URI and JWT_SECRET
npm install
npm run seed
npm run import   # Imports Indore PG/hostel CSV with Nominatim geocache
npm run dev
```
API runs on `http://localhost:5000` (health check: `GET /api/health`).

### 3. Frontend Setup
```bash
cd client
cp .env.example .env.local
# Ensure NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm install
npm run dev
```
Web app runs on `http://localhost:3000`.

---

## Environment Variables

### Backend (`server/.env`)
| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Express server port | `5000` |
| `MONGO_URI` | MongoDB Atlas or local connection string | `mongodb+srv://.../rentindore` |
| `JWT_SECRET` | Secret key for signing JWTs | `replace_with_64_char_random_secret` |
| `CLIENT_URL` | Frontend origin allowed by CORS | `https://rentindore.vercel.app` |

### Frontend (`client/.env.local`)
| Variable | Description | Example |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend `/api` base URL | `https://rentindore-api.onrender.com/api` |

---

## Demo Credentials (from `npm run seed`)

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@rentindore.com` | `Admin@123` |
| **Owner 1** | `owner1@rentindore.com` | `Owner@123` |
| **Owner 2** | `owner2@rentindore.com` | `Owner@123` |
| **Student Seeker** | `student@rentindore.com` | `Student@123` |
| **IT Seeker** | `seeker2@rentindore.com` | `Seeker@123` |

Seed script populates **50 realistic Indore listings** across Park Road (SGSITS), Navlakha, Vijay Nagar, Palasia, Bhawarkuan, Rajendra Nagar, Geeta Bhawan, Sapna Sangeeta, AB Road, Bhanwarkuan, Old Palasia, Scheme 54, MR-10, Rau, Super Corridor, and LIG Colony.

---

## Deployment Guide (MongoDB Atlas + Render + Vercel)

1. **MongoDB Atlas**:
   - Create a free M0 cluster, create a database user, allow Network Access `0.0.0.0/0`, and copy the connection string (`mongodb+srv://...`).
2. **Render (Backend API)**:
   - Create a **Web Service** connected to your repository with **Root Directory** = `server`.
   - Build Command: `npm install --omit=dev`
   - Start Command: `npm start`
   - Add env vars: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL), `NODE_ENV=production`.
   - Seed Atlas once from your terminal using your Atlas `MONGO_URI`: `cd server && npm run seed`.
3. **Vercel (Frontend)**:
   - Import the repository with **Root Directory** = `client`.
   - Add env var: `NEXT_PUBLIC_API_URL=https://<your-render-app>.onrender.com/api`.
   - Deploy and update `CLIENT_URL` on Render with your live Vercel domain.

---

## Screenshots & Demo Walkthrough

- **Home & Hero Search** — `/`
- **Explore Grid + OpenStreetMap** — `/listings`
- **Listing Detail & Cost Breakdown** — `/listings/[id]`
- **Smart Match Quiz & Ranked Results** — `/match`
- **Compare Properties** — `/compare`
- **Seeker / Owner / Admin Dashboards** — `/dashboard/seeker`, `/dashboard/owner`, `/dashboard/admin`
