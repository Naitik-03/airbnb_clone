# Airbnb India Clone — Full-Stack Web Application

An exact, full-stack clone of the [Airbnb India](https://www.airbnb.co.in/) vacation rental marketplace, featuring authentic Indian stays, an interactive map search, a 10-step host onboarding wizard, instant booking engine, messaging, host earnings dashboard, and a full administrative management portal.

---

## 🌟 Key Features

### 1. Guest Experience & Exploration
- **Airbnb Capsule Search Bar:** Search stays by Indian destination, check-in & check-out dates, and guest count.
- **Mobile Search Overlay:** Full-screen modal experience for search on mobile screens.
- **35+ Category Tabs:** Explore stays by category (*Beachfront, Amazing Pools, Heritage Havelis, Desert Camps, Houseboats, Tea Estates, Mountain Chalets, Skiing, etc.*).
- **Interactive Leaflet Map:** Custom price pill pins with synchronized card hover highlights.
- **Filter Modal:** Dual-thumb price histogram slider, property types (*villa, house, cabin, cottage, tent*), room counts, and amenity checkboxes.
- **5-Photo Collage Gallery:** Hero collage with full-screen preview modal.
- **Dynamic Pricing Engine:** Nightly rates, weekly/monthly discounts, cleaning fees, and 18% GST calculation.
- **Booking & Payments:** Instant reservation with date blocking in MySQL availability calendar, payment via Credit/Debit Cards, UPI, and Net Banking.
- **Trip Management (`/my-trips`):** Upcoming, past, and cancelled trip reservations with cancellation and date unblocking.
- **Wishlists:** Create named wishlists, save/unsave stays with heart animations, and view dedicated collection boards.
- **Conversations & Messaging (`/inbox`):** Guest-host chat threads with instant unread badges on the navigation bar.

### 2. Host Operations (`/host/*`)
- **10-Step "Become a Host" Wizard:** Multi-step creation with category tag selection, property specifications, photo upload, amenity selection, pricing, and rules.
- **Host Dashboard:** Real-time KPI metrics (Active Listings, Average Rating, Reservations, Monthly Earnings).
- **Earnings Analytics:** 12-month visual revenue chart with gross transaction breakdown and platform commission margins.
- **Availability Calendar:** Interactive calendar with price override modal and custom date blocking.
- **Reservation Manager:** Filter reservations by confirmed, pending, completed, or cancelled with guest details.

### 3. Administrative Portal (`admin/` — Standalone App on Port 5174)
- **Decoupled Standalone Application:** Runs as an independent React 18 + Tailwind CSS application at `http://localhost:5174` with zero consumer bundle bleed.
- **Role-Based Access Control:** Strict route guarding ensuring non-admin users receive a 403 Forbidden page.
- **Overview Dashboard:** Total users, total listings, active bookings, gross platform revenue, and monthly trends.
- **User Directory:** Live search, role updates (Guest ↔ Host ↔ Admin), and account deactivation.
- **Listing Moderation:** Approve pending properties, reject listings, and toggle homepage featured status.
- **Booking Management:** Complete transaction ledger with administrative cancellation reason requirement.
- **Review Moderation:** Moderate community reviews, view 6-category ratings breakdown, and hide inappropriate comments.
- **Category & Amenity CRUD:** Create and edit categories (with icons & display order) and amenities (by category groups).
- **Payment & Commission Tracking:** Monitor gross volume, platform service fee revenue (14%), and host net payouts.
- **Annual Reports:** Year-filtered SVG charts for user growth, booking volume, and top 10 listing/host leaderboards.
- **Content & Site Settings:** Markdown editor for legal/informational pages (*About Us, Terms, Privacy*) and platform variables.

### 4. Polish, Mobile & Security
- **Bottom Navigation Bar:** Native mobile bar with *Explore, Wishlists, Trips, Messages, and Profile*.
- **Mobile Sticky Reserve Bar:** Floating action footer on property detail for mobile booking.
- **Shimmer Loading Skeletons:** Animated shimmers for cards, detail pages, and data tables.
- **Error Handling:** React Error Boundary, styled 404 Not Found, 403 Forbidden, and 500 Server Error pages.
- **Security & Performance:** `helmet` security headers, `compression` gzip encoding, and `express-rate-limit` DDoS protection.

---

## 🛠️ Architecture & Tech Stack

| Layer | Technologies & Conventions |
|---|---|
| **Frontend** | React 18 (Vite), Tailwind CSS (`#FF385C` primary), React Router v6, React Hot Toast, Leaflet / React-Leaflet, Date-fns, React Icons. **JavaScript only (`.jsx`, `.js`)**. |
| **Backend** | Node.js, Express 4.x, CommonJS modules. **JavaScript only (`.js`)**. |
| **Database** | MySQL 8. **Zero ORM, zero raw SQL strings in controllers**. 100% MySQL Stored Procedures (`CALL sp_...`). |
| **Audit Trails** | Mandatory on ALL tables: `status_flag TINYINT(1) DEFAULT 1`, `created_by`, `updated_by`, `created_at DATETIME`, `updated_at DATETIME`. |
| **Deletes** | **Soft Deletes ONLY** (`status_flag = 0`). Never `DELETE FROM`. |
| **Timezone** | `Asia/Kolkata` (`+05:30`). |

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js:** v18.0.0 or higher
- **MySQL:** 8.0 or higher running locally on port 3306

### 2. Clone & Environment Configuration

Create a `.env` file in the `backend/` directory:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# MySQL Configuration
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=airbnb_clone

# JWT Configuration
JWT_SECRET=super_secret_airbnb_clone_jwt_key_2026_dev
JWT_EXPIRE=30d
JWT_COOKIE_EXPIRE=30
```

### 3. Database Migration & Comprehensive Seed Data

Run the migration script to create tables, compile all 60+ MySQL stored procedures, and populate demo seed data:
```bash
cd backend
npm install
npm run migrate:seed
```

This populates:
- **35+ Categories** with icon metadata
- **50+ Amenities** across essentials, bathroom, outdoor, etc.
- **22 Verified Properties** across Rajasthan, Goa, Kerala, Uttarakhand, Ladakh, Himachal, Maharashtra, etc.
- **11 Verified Demo Users** (Admin, Superhosts, Guests)
- **20+ Reservations** across Confirmed, Completed, Cancelled, and Pending states
- **25+ Community Reviews** with sub-category ratings

### 4. Running the Application

#### Start Backend API
```bash
cd backend
npm run dev
# Server running at http://localhost:5000
```

#### Start Customer Frontend Client (Port 5173)
```bash
cd frontend
npm install
npm run dev
# Customer portal running at http://localhost:5173
```

#### Start Standalone Admin Operations Portal (Port 5174)
```bash
cd admin
npm install
npm run dev
# Dedicated Admin portal running at http://localhost:5174
```

#### Production Full-Stack Mode
```bash
cd frontend && npm run build
cd ../admin && npm run build
cd ../backend && npm start
# Full application available at http://localhost:5000
```

---

## 🔑 Default Demo Accounts

| Role | Email | Password | Description |
|---|---|---|---|
| **System Admin** | `admin@airbnbclone.in` or `admin@airbnb.com` | `Password123!` | Full access to Admin Portal (`http://localhost:5174`) |
| **Superhost** | `rajesh.host@airbnbclone.in` | `Password123!` | Host of Glass House Lonavala, Beachfront Candolim |
| **Host** | `priya.patel@airbnbclone.in` | `Password123!` | Host of Glasshouse on the Ganges & Coorg Manor |
| **Guest** | `kabir.mehta@airbnbclone.in` | `Password123!` | Traveler with bookings and trip history |

---

## 🧪 Automated Test Suite

All 10 test suites verify 100% of the backend features and standalone admin capabilities:
```bash
cd backend
npm test
```

Test coverage includes:
1. `test_auth_api.js`: Registration, JWT cookies, profile updates, password changes, soft delete.
2. `test_property_api.js`: Host property CRUD, image attachment, house rules, role upgrade.
3. `test_home_api.js`: Featured properties, category filtering, recent stays.
4. `test_search_api.js`: Location search, price bounds, map coordinates, filter schema, ratings.
5. `test_booking_api.js`: Date blocking, double-booking prevention, cancellations, date unblocking.
6. `test_social_api.js`: 6-category reviews, wishlists, real-time messaging, unread badge counter.
7. `test_host_api.js`: Host dashboard stats, 12-month earnings, calendar price overrides.
8. `test_admin_api.js`: RBAC enforcement (403 for non-admins), listing approval, review moderation, settings.
9. `test_e2e_full_flow.js`: Full end-to-end guest journey (*Register → Search → Price → Book → Review → Host → Admin*).
10. `test_standalone_admin.js`: Standalone Admin CORS verification (Port 5174), admin JWT credentials, RBAC non-admin blocking, 30 stored procedure endpoints, and static JS build verification.
