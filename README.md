# CrimsonPulse — Blood Donation Application (Client)

**CrimsonPulse** is a full-stack blood donation platform that connects voluntary blood donors with patients and hospitals across all 64 districts and 495+ upazilas of Bangladesh. It supports role-based dashboards (Admin, Volunteer, Donor), real-time blood donation request management, Stripe-powered community funding, and an AI blood donation assistant.

## Live URL

- **Frontend Live Site:** _Add your deployed Vercel/Netlify URL here_
- **Backend API URL:** _Add your deployed Render/Railway/Vercel Server URL here_
- **Server Repository:** https://github.com/sabbirckc/blood-donation-server

## Purpose

To streamline urgent blood donor discovery and hospital coordination by providing a responsive, role-verified platform where donors can register with their blood group and exact location, respond to pending requests, and track donation outcomes transparently.

## Key Features

- **Authentication & Authorization:**
  - Email/password registration and login powered by **BetterAuth** + **JWT** token verification.
  - Registration includes **ImgBB** avatar upload, blood group selector (`A+` through `O-`), and cascading Bangladesh **District → Upazila** selectors.
  - Role-based access control for **Admin**, **Volunteer**, and **Donor** accounts.
  - Reload-safe private routes (logged-in users are never redirected to `/login` on page reload).
- **Public Pages:**
  - **Home Page (`/`):** Responsive Navbar (avatar dropdown when logged in), Hero Banner with *Join as a Donor* & *Search Donors* CTAs, Featured Impact section, Blood Compatibility Guide, Contact Us form & emergency desk, and Footer with the rebranded **X** logo.
  - **Pending Donation Requests (`/donation-requests`):** Filterable grid of all pending blood requests with private details view.
  - **Search Donors (`/search`):** Search active donors by blood group, district, and upazila (empty by default until search is submitted).
- **Private Pages:**
  - **Donation Request Details (`/donation-requests/[id]`):** Full hospital/recipient details with a **Donate** confirmation modal (`pending → inprogress`).
  - **Funding (`/funding`):** Community funding history table with **Stripe** payment integration (`Give Fund` modal).
- **Responsive Sidebar Dashboard (`/dashboard`):**
  - **Profile (`/dashboard/profile`):** View and edit user details with Edit/Save toggle and read-only email.
  - **Donor Dashboard:** Welcome banner, up to 3 recent donation requests (hidden if none), *My Donation Requests* with status filter & pagination, *Create Donation Request* (blocked users restricted), and *Edit Donation Request*.
  - **Admin Dashboard:** 3 statistics cards (*Total Users*, *Total Funding*, *Total Requests*), **Daily / Weekly / Monthly** Recharts analytics, *All Users* management (status filter, pagination, 3-dot dropdown for Block/Unblock/Make Volunteer/Make Admin), and *All Blood Donation Requests*.
  - **Volunteer Dashboard:** Statistics + charts home page and status-only management on *All Blood Donation Requests*.
- **AI-Powered Blood Donation Chatbot:**
  - Floating assistant accessible site-wide for donor eligibility, preparation, donation process, and aftercare guidance with a clear healthcare professional disclaimer.

## NPM Packages Used

- `next` (App Router) & `react` / `react-dom`
- `better-auth` (client authentication)
- `tailwindcss` & `shadcn` / `@base-ui/react` / `class-variance-authority`
- `lucide-react` (icons)
- `recharts` (Daily/Weekly/Monthly dashboard analytics charts)
- `@stripe/stripe-js` & `@stripe/react-stripe-js` (Stripe payment UI)
- `sonner` (toast notifications)

## Environment Variables (`.env`)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key
STRIPE_SECRET_KEY=sk_test_your_secret_key
```

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.
