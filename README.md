# Via Valet — Luxury Car Wash Platform

> A full-stack luxury car wash booking system built as a Final Year Project.
> Real-time job tracking, AI vehicle identification, GPS-based valeter dispatch, and a premium "Quiet Luxury" UI.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
  - [Database Migration](#database-migration)
- [Environment Variables](#environment-variables)
- [User Roles & Credentials](#user-roles--credentials)
- [API Reference](#api-reference)
- [UI Design System](#ui-design-system)
- [Screenshots](#screenshots)

---

## Overview

**Via Valet** is a luxury mobile car wash platform that connects customers with professional valeters. Customers book a service at their location, a nearby valeter accepts the job, and the customer tracks progress in real time — all within a polished, minimalist interface inspired by high-end automotive brands.

---

## Features

### Customer
| Feature | Description |
|---|---|
| **AI Vehicle Scanner** | Upload a car photo — an animated scan overlay identifies the make & model, auto-fills the dropdowns, and presents a confirmation card before proceeding |
| **Smart Pricing** | Luxury multiplier engine (1× Standard, 1.5× Premium, 2.5× Ultra-Luxury) calculates the final price instantly |
| **GPS Location Picker** | Drag a gold Leaflet marker on a grayscale CartoDB map to set the exact wash location |
| **Real-time Booking Tracker** | Supabase Realtime subscription pushes live status updates — no refresh needed |
| **Gold Toast Notifications** | Slide-down toasts fire when a valeter accepts ("Valeter is on the way!"), starts, or completes the job |
| **Service Reviews** | 5-star gold rating modal triggers automatically when a booking is marked Completed |

### Valeter
| Feature | Description |
|---|---|
| **Job Queue** | Browse all pending bookings with distance-from-location in miles |
| **15-Mile Radius Filter** | Only jobs within 15 miles are shown — uses the Haversine formula against the valeter's GPS |
| **Job Progress Tracker** | Gold animated step-bar: Confirmed → In Progress → Completed |

### Admin
| Feature | Description |
|---|---|
| **Overview Dashboard** | Live stats: Total Users, Active Valeters, Total Bookings, Revenue (completed jobs only) |
| **User Management** | Full user list with roles and registration dates |
| **Bookings Overview** | Every booking across all customers with car, service, and status |

---

## Tech Stack

### Backend
| Layer | Technology |
|---|---|
| Framework | Python / Flask 3.0 |
| Database | Supabase (PostgreSQL) |
| Auth | JWT (PyJWT) — 24-hour tokens |
| Password Hashing | bcrypt |
| CORS | flask-cors |

### Frontend
| Layer | Technology |
|---|---|
| Framework | React 18 + Vite 5 |
| Routing | React Router v6 |
| Styling | Tailwind CSS v3 (custom design tokens) |
| Maps | Leaflet.js + react-leaflet v4 |
| Realtime | @supabase/supabase-js v2 |
| Build Tool | Vite (code-split, lazy map chunk) |

---

## Project Structure

```
Via_Valet_FYP/
│
├── backend/
│   ├── app/
│   │   ├── __init__.py          # Flask app factory + blueprint registration
│   │   ├── config.py            # Config from .env
│   │   ├── db.py                # Supabase client singleton
│   │   ├── middleware/
│   │   │   └── auth.py          # JWT decorators: @require_auth, @require_role
│   │   ├── routes/
│   │   │   ├── auth.py          # POST /api/auth/signup, /login
│   │   │   ├── cars.py          # GET /api/cars/makes|models, POST /api/identify-car
│   │   │   ├── bookings.py      # CRUD + queue + status updates
│   │   │   ├── pricing.py       # GET /api/calculate-quote
│   │   │   ├── reviews.py       # POST/GET /api/bookings/:id/review
│   │   │   ├── admin.py         # GET /api/admin/stats|users|bookings
│   │   │   └── health.py        # GET /health
│   │   └── utils/
│   │       └── security.py      # hash_password, verify_password
│   ├── scripts/
│   │   ├── schema.sql           # Initial DB schema
│   │   ├── seed.sql             # Services + 100 luxury cars
│   │   └── migrate_v2.sql       # Adds location columns + reviews table
│   ├── run.py                   # Entry point: python run.py
│   ├── requirements.txt
│   └── .env                     # Secrets (not committed)
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js        # Fetch wrapper with JWT injection
│   │   ├── components/
│   │   │   ├── Layout.jsx       # Sidebar + nav per role
│   │   │   ├── LocationMap.jsx  # Lazy-loaded Leaflet map (code-split)
│   │   │   └── Toast.jsx        # Gold toast system (global singleton)
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx  # Auth state + login/logout
│   │   ├── lib/
│   │   │   └── supabase.js      # Supabase JS client (anon key)
│   │   ├── pages/
│   │   │   ├── auth/            # Login, Signup
│   │   │   ├── customer/        # IdentifyCar, GetQuote, BookService, MyBookings
│   │   │   ├── valeter/         # JobQueue, ActiveJobs
│   │   │   └── admin/           # Overview, Users, AdminBookings
│   │   ├── router/
│   │   │   └── ProtectedRoute.jsx
│   │   ├── App.jsx              # Route tree
│   │   ├── main.jsx             # React root + ToastContainer
│   │   └── index.css            # Tailwind + all design-system component classes
│   ├── tailwind.config.js       # Custom colour tokens, shadows, animations
│   └── vite.config.js           # Dev proxy: /api → localhost:5000
│
└── .vscode/
    └── settings.json            # Disables CSS validator (Tailwind @apply warnings)
```

---

## Database Schema

### `users`
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | auto |
| email | TEXT UNIQUE | |
| password_hash | TEXT | bcrypt |
| role | TEXT | `admin` / `valeter` / `customer` |
| location_coords | JSONB | `{ lat, lng }` — user's saved home location |
| created_at | TIMESTAMPTZ | |

### `cars_metadata`
| Column | Type | Notes |
|---|---|---|
| id | SERIAL PK | |
| make | TEXT | e.g. Rolls-Royce |
| model | TEXT | e.g. Ghost |
| year | INTEGER | |
| body_type | TEXT | Saloon / SUV / Coupe … |
| luxury_level | INTEGER | 1 = Standard, 2 = Premium, 3 = Ultra |

### `services`
| Column | Type | Notes |
|---|---|---|
| id | SERIAL PK | |
| name | TEXT UNIQUE | Quick Wash / Silver / Gold / Platinum |
| base_price | NUMERIC | £15 / £30 / £60 / £150 |

### `bookings`
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| customer_id | UUID FK | → users |
| valeter_id | UUID FK | → users (set on accept) |
| car_id | INTEGER FK | → cars_metadata |
| service_id | INTEGER FK | → services |
| final_price | NUMERIC | base × luxury multiplier |
| status | TEXT | `pending` → `confirmed` → `in_progress` → `completed` / `cancelled` |
| scheduled_at | TIMESTAMPTZ | |
| location_lat | NUMERIC(10,7) | GPS lat of wash location |
| location_lng | NUMERIC(10,7) | GPS lng of wash location |
| created_at | TIMESTAMPTZ | |

### `reviews`
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| booking_id | UUID FK UNIQUE | one review per booking |
| customer_id | UUID FK | |
| rating | INTEGER | 1–5 stars |
| comment | TEXT | optional |
| created_at | TIMESTAMPTZ | |

---

## Getting Started

### Prerequisites

- Python 3.11+
- Node.js 18+
- A [Supabase](https://supabase.com) project (free tier is sufficient)

---

### Backend Setup

```bash
# 1. Navigate to backend
cd backend

# 2. Create and activate virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

# 3. Install dependencies
pip install -r requirements.txt

# 4. Create .env (see Environment Variables section)
copy .env.example .env       # then fill in your Supabase keys

# 5. Run the Flask server
python run.py
# → Running on http://localhost:5000
```

---

### Frontend Setup

```bash
# 1. Navigate to frontend
cd frontend

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
# → Running on http://localhost:5173
# Vite proxies /api requests to localhost:5000 automatically
```

---

### Database Migration

Run these SQL files **in order** in the **Supabase SQL Editor**:

```
1. backend/scripts/schema.sql      — creates all tables
2. backend/scripts/seed.sql        — inserts services + 100 luxury cars
3. backend/scripts/migrate_v2.sql  — adds GPS columns + reviews table + Realtime
```

> The migration file also enables Supabase Realtime on the `bookings` table.
> Alternatively, enable it manually: **Supabase Dashboard → Database → Replication → Add bookings table**.

---

## Environment Variables

Create `backend/.env`:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your_service_role_key
SUPABASE_ANON_KEY=your_anon_public_key
SECRET_KEY=your-jwt-secret-key
FLASK_ENV=development
FLASK_DEBUG=1
```

---

## User Roles & Credentials

| Role | How to Create | Default Demo Account |
|---|---|---|
| **Admin** | Pre-seeded — cannot self-register | `admin1234@gmail.com` |
| **Valeter** | Sign up with role = `valeter` | Register via `/signup` |
| **Customer** | Sign up with role = `customer` | Register via `/signup` |

> The admin email is hard-coded as reserved in the auth system — it cannot be registered and must be inserted directly into the database with a hashed password.

### Pricing Multipliers

| Luxury Level | Label | Multiplier | Example (Gold £60) |
|---|---|---|---|
| 1 | Standard Luxury | 1.0× | £60.00 |
| 2 | Premium | 1.5× | £90.00 |
| 3 | Ultra-Luxury | 2.5× | £150.00 |

---

## API Reference

All endpoints are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/signup` | — | Register as customer or valeter |
| POST | `/auth/login` | — | Login, returns JWT + user object |

### Cars
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/cars/makes` | Required | All unique car makes |
| GET | `/cars/models?make=BMW` | Required | All models for a make |
| POST | `/identify-car` | Required | Fuzzy-match car from text input `{ input }` |

### Bookings
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/bookings` | Customer | Create booking `{ car_id, service_id, scheduled_at, location_lat, location_lng }` |
| GET | `/bookings/my` | Customer / Valeter | Own bookings (customer) or assigned jobs (valeter) |
| GET | `/bookings/queue` | Valeter / Admin | All pending unassigned bookings |
| PATCH | `/bookings/:id/status` | Any | Update status `{ status }` |
| POST | `/bookings/:id/review` | Customer | Submit review `{ rating, comment }` |
| GET | `/bookings/:id/review` | Any | Get review for a booking |

### Pricing
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/calculate-quote?car_id=1&service_id=2` | Required | Returns full pricing breakdown |

### Admin
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/admin/stats` | Admin | Revenue, user counts, booking totals |
| GET | `/admin/users` | Admin | All registered users |
| GET | `/admin/bookings` | Admin | All bookings platform-wide |

---

## UI Design System

Via Valet uses a **"Quiet Luxury"** design language — inspired by premium automotive brands.

### Colour Palette

| Token | Hex | Usage |
|---|---|---|
| Background | `#FAF9F6` | Off-white page body |
| Card surface | `#FFFFFF` | Pure white cards |
| Elevated surface | `#F5F5F3` | Inputs, inner cells |
| Sidebar | `#F2F1EE` | Warm light grey |
| Border | `#D3D3D3` | Default borders |
| Text primary | `#2C2C2C` | Charcoal headings |
| Text muted | `#6B6B6B` | Labels, captions |
| **Accent** | `#C9A84C` | **Metallic Gold** — buttons, stars, active states |
| Accent hover | `#B89640` | Deep Gold on hover |

### Interaction Rules
- All hovers: `0.3s cubic-bezier(0.4, 0, 0.2, 1)` transition
- Cards lift on hover: `translateY(-4px)` + gold border glow
- Primary buttons: gold glow shadow `rgba(201,168,76,0.30)` on hover
- Active states always use `#C9A84C` (gold) as the accent
- Map tiles: CartoDB Light (greyscale) to match the off-white aesthetic

---

## Screenshots

> _Run the dev server and visit the routes below to see each view._

| Route | View |
|---|---|
| `/login` | Authentication page |
| `/customer/identify` | AI Vehicle Scanner + manual dropdowns |
| `/customer/quote` | Live pricing with luxury multiplier |
| `/customer/book` | Leaflet GPS map + time slot picker |
| `/customer/bookings` | Real-time booking tracker + review modal |
| `/valeter/queue` | Job queue with distance & 15-mile filter |
| `/valeter/active` | Gold progress tracker (Confirmed → Completed) |
| `/admin/overview` | Revenue & platform stats dashboard |
| `/admin/users` | User management table |
| `/admin/bookings` | Full bookings overview |

---

## Limitations

### AI Vehicle Recognition — Commercial API Not Integrated

The original project proposal outlined the use of a third-party commercial vehicle recognition API (e.g., a DVLA lookup or image-based car identification service) to automatically detect a vehicle's make, model, and class from a registration plate or photograph.

This feature was not integrated in its commercial form due to **budget constraints** — the available APIs that provide accurate, production-grade vehicle recognition (such as CarMD, Auto-Data, or plate-recognition services) require paid subscriptions or per-request billing that were outside the scope of this academic project.

**What was built instead:** A custom fuzzy-text matching engine (`/api/identify-car`) was developed in-house. It accepts a natural-language description of a vehicle (e.g., *"BMW M3 Competition 2024"*) and performs multi-phase scoring against a seeded database of 100 luxury vehicles to return the closest match with a confidence percentage. While this is not equivalent to a live plate-lookup API, it demonstrates the full integration architecture, pricing pipeline, and user flow that a commercial API would slot into.

### Machine Learning Model — GPU Resources Not Available

The proposal also discussed training a custom computer vision model to classify vehicles from uploaded photographs. Implementing such a model from scratch requires significant GPU compute resources for training (typically an NVIDIA GPU with CUDA support, or cloud-based GPU instances such as Google Colab Pro or AWS EC2 GPU tiers), which were not available within the constraints of this project.

**What was built instead:** A simulated AI scan experience (`aiSimulation.js`) was developed on the frontend. When a customer uploads a car image, an animated scanning overlay is displayed, after which the fuzzy-matching engine returns a vehicle match. This preserves the intended user experience and demonstrates how a real ML model would integrate, while being honest about the current implementation being a simulation.

---

## Future Work

The following enhancements are identified as natural extensions of this project, contingent on access to additional resources:

| Enhancement | Description |
|---|---|
| **Live plate recognition API** | Integrate a DVLA or OpenALPR API to auto-populate car details from a registration number photograph |
| **Trained vision model** | Fine-tune a lightweight CNN (e.g., MobileNetV3) on a labelled automotive dataset for real image-based classification |
| **Mutual price negotiation** | Implement an Uber-style confirmation flow where both customer and valeter must accept a quoted price before a booking is confirmed |
| **Valeter analytics dashboard** | Add earnings charts, booking frequency heatmaps, and peak-hour demand data to help valeters plan their schedules |
| **Push notifications** | Integrate Firebase Cloud Messaging for native mobile push alerts on booking status changes |
| **Native mobile app** | Port the React frontend to React Native for a dedicated iOS/Android experience |

---

<div align="center">
  <p>Built with Flask · React · Supabase · Leaflet · Tailwind CSS</p>
  <p><strong>Via Valet — Final Year Project · 2026</strong></p>
</div>
