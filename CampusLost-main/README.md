# CampusLost — Smart Lost & Found Portal
### Easwari Engineering College (Autonomous), Chennai

A production-ready, accessible, and responsive standalone frontend application for campus property custody management and algorithmic item recovery.

---

## 1. Project Overview

CampusLost replaces unorganized notice boards and informal WhatsApp groups across **Easwari Engineering College** with a centralized, verified campus lost and found repository. The portal connects students, faculty, and security custody personnel across academic blocks, laboratories, hostels, and sports facilities.

### Strict Frontend-Only Scope
- Built as a **pure standalone frontend web application** using modern tooling.
- Requires **no backend server**, **no database**, and **no server-side APIs**.
- Demonstrates realistic workflows using persistent local browser storage (`localStorage`) and typed service interfaces.
- Safe for instant deployment to static hosting platforms (Vercel, Netlify, GitHub Pages, AWS S3 / CloudFront).

---

## 2. Technology Stack

- **Framework:** React 18 with TypeScript
- **Build Tool:** Vite 6
- **Styling:** Tailwind CSS with the official **Academic Utility** color palette from `DESIGN.md`
- **Routing:** React Router v6 (SPA routing with `_redirects` and `vercel.json` rewrite support)
- **Icons:** Lucide React
- **State Management & Persistence:** Centralized React Context with typed `localStorage` demo service and instant "Reset Demo Data" option.

---

## 3. Key Completed Modules & Screens

### A. Public Landing Page (`/`)
- CampusLost institutional branding and context notice for Easwari Engineering College.
- Prominent quick-action triggers: **Report Lost Item**, **Report Found Item**, and **Find My Item**.
- **3-Step Custody Pipeline** walkthrough (Instant Report, Deterministic Matching, Physical Return).
- Feature highlights covering the Privacy Guard Protocol, Smart Match Engine, Staff Custody Node, and Digital Return Vouchers.
- Live campus repository item preview with interactive category filter chips.
- Trust & safety rules for safe campus handovers.

### B. Authentication Interface (`/login`, `/register`)
- Visual authentication screens for:
  - Student Sign In
  - Student Registration
  - Forgot Password simulation
  - Reset Password simulation
- Password visibility toggle (`Eye` / `EyeOff`).
- Interactive form validation with inline error states and success notifications.
- **1-Click Quick Demo Access** buttons for Student (`Aditya R.`), Staff Guard (`P. Sundaram`), and Administrator (`Dr. K. Senthil Nathan`).
- Isolated behind `src/services/authService.ts` for clean future backend/SSO integration.

### C. Student Dashboard (`/dashboard`)
- Personalized greeting showing student name, department, semester, and college roll number.
- Quick report triggers and simulated **QR Locker Scanner**.
- **4 Key KPI Metric Bento Cards**:
  1. *My Open Reports*
  2. *High-Confidence Matches*
  3. *Pending Claims Under Review*
  4. *Safely Recovered Items*
- **Smart Match Spotlight Card** featuring side-by-side match comparison and calculated confidence scores.
- Active reports table and claim status timelines.

### D. Search & Directory (`/search`)
- Live keyword search across title, description, brand, location, and reference ID.
- Dedicated filters:
  - **Type Filter:** All (348), Lost Only (142), Found & In Custody (206)
  - **Category Filter:** 9 distinct academic categories
  - **Campus Facility Filter:** 10 campus zones (Admin Block, Mech Block, ECE/EEE, Library, CCF, Hostels, etc.)
  - **Date Window Filter:** 24h, 7 days, 30 days, or All
  - **Custody Status Filter:** In Campus Custody, Awaiting Intake, Claim Pending, etc.
- Multi-option sorting (Recently Reported, Oldest First, Title A-Z).
- Pagination with progressive "Load More" controls.
- Active filter counts with 1-click "Clear All Filters" button.
- Clean empty states and detail modals.

### E. Intake & Report Workflow (`/report`)
- Dual-mode segmented switcher: **"I Lost Something"** vs **"I Found an Unattended Item"**.
- Field controls: Item title, category, subcategory, brand, color tags, facility, room/landmark, date of incident, time window.
- **Physical Custody Checkbox** for found items: specifies whether the item was handed over to college security or is in student possession.
- **Public Description vs. Confidential Secret Proof**:
  - Public overview visible to general campus visitors.
  - Confidential identifying markers (battery lid stickers, serial digits, inside scratches) hidden from public view to eliminate fraudulent claims.
- Optional reference photo upload with instant image preview.

### F. Smart Match Center (`/smart-match`)
- Side-by-side comparison studio: *Lost Item Report* (Left) | *Confidence Gauge & Factors* (Center) | *Found Candidate* (Right).
- **Documented, deterministic matching algorithm** (`src/utils/matchingAlgorithm.ts`):
  - Category Similarity (up to 35%)
  - Campus Facility Proximity (up to 25%)
  - Timestamp Proximity (up to 20%)
  - Keyword & Brand Lexical Overlap (up to 20%)
- Configurable threshold selector (40%, 50%, 70%, 85%) to cycle through all candidate pairs.
- Actions: **Initiate Claim**, **Not My Item** (dismisses pair), and **Save for Later**.
- Explicit disclaimer that match scores are algorithmic recommendations and not legal proof of ownership.

### G. My Reports & Ownership Claims (`/my-reports`, `/claims`)
- Dedicated manager for user's reported lost items and found items.
- Item cancellation with confirmation dialogs.
- Detailed claim tracking with chronological status timelines:
  - `Submitted` &rarr; `Under Review` &rarr; `Evidence Requested` &rarr; `Approved` &rarr; `Returned`
  - Inline response form for claims requiring additional evidence.
  - Handover token display (`7729-AUTH`) and pickup instructions.

### H. Staff Custody & Handover Terminal (`/staff`)
- Custodial control node for Campus Security & Property Custody (Admin Block Rm 104).
- **Token Handover Desk:** Fetch claimant record by token (`7729-AUTH`), verify student identity, inspect secret proof, and unlock simulated smart locker.
- **Physical Security Checklist:**
  - [x] Physical inspection of secret identifying marks.
  - [x] RFID Student ID Card verification.
  - [x] Locker latch opened and empty confirmation recorded.
- **Claim Review Queue:** Inspect claims, review private evidence, request more details, approve, or reject with custom decision reasons.
- **Locker & Shelf Inventory:** Search inventory, assign locker/shelf references (`Locker #14B`, `Bin #04C`).

### I. Official Recovery Voucher & Digital Receipt
- Printable institutional recovery receipt (`RCP-EEC-2024-XXXX`).
- Displays college custody division seal, voucher reference, claimant details, officer signature line, and completed verification steps.
- Dedicated `@media print` CSS stylesheet with 1-click "Print Receipt" trigger.
- Clearly labeled as a non-official demonstration document.

### J. Campus Administrator Console (`/admin`)
- Metric overview cards (total items, occupancy, claims, return rates).
- User management interface.
- Item moderation feed: toggle visibility (hide/restore) or remove suspicious listings.
- Category distribution charts computed dynamically from local data.
- Tamper-evident system audit log of security events.

### K. Help, Safety & Custody Guidelines (`/help`)
- How the secret proof rule protects students.
- Safe handover guidance (conduct exchanges in Admin Block Rm 104).
- Scam and fraud warnings.
- Expandable accordion FAQ answering common questions.
- Campus Custody directory and office hours.

---

## 4. Demonstration Accounts

Easily test any role from the dropdown menu in the header or on the `/login` screen:

| Role | Name | Email | Password | Access Area |
|------|------|-------|----------|-------------|
| **Student** | Aditya R. (CSE Dept) | `aditya.r@easwari.ac.in` | `demo123` | Dashboard, Reports, Claims, Smart Match |
| **Staff Custodian** | P. Sundaram (Sr. Guard) | `p.sundaram@easwari.ac.in` | `demo123` | Custody Terminal, Claim Review, Inventory |
| **Administrator** | Dr. K. Senthil Nathan (Dean/IT) | `admin@easwari.ac.in` | `demo123` | Admin Console, Moderation, Audit Log |

*You can also click **"Reset Demo Data"** in the top context bar at any time to restore fresh baseline records.*

---

## 5. Getting Started & Development

### Prerequisites
- Node.js version 18 or higher (tested on Node v24)
- npm version 9 or higher

### Installation
```bash
# Clone or open the repository folder
cd lost_found_portal

# Install frontend dependencies
npm install
```

### Start Development Server
```bash
npm run dev
```
The application will start at `http://localhost:3000` (or `http://localhost:5173`).

### Production Build
```bash
npm run build
```
The compiled, type-checked, optimized static bundle will be created in the `dist/` directory.

### Preview Production Build
```bash
npm run preview
```

---

## 6. Static Deployment Guide

### Deploying to Vercel
1. Install the Vercel CLI: `npm i -g vercel` or connect the Git repository on [vercel.com](https://vercel.com).
2. The included `vercel.json` automatically configures single-page application routing.
3. Build command: `npm run build`
4. Output directory: `dist`

### Deploying to Netlify
1. Drag and drop the `dist` folder into the Netlify dashboard or push to GitHub/GitLab.
2. The included `public/_redirects` ensures all deep links (`/search`, `/smart-match`, `/dashboard`) reload seamlessly without 404 errors.

---

## 7. Privacy, Accuracy & Limitations

1. **Local Demonstration Scope:** Demonstration data is preserved within browser `localStorage`. Changes in one browser will not synchronize automatically across different physical devices.
2. **Confidentiality:** Confidential identifiers and secret proof strings are strictly separated from public search feeds and item detail views.
3. **No Hardware Claim:** Simulated smart locker PINs and QR scans are interface demonstrations and do not operate physical magnetic locks or biometric hardware.
4. **No Real Backend:** Authentication, password resets, and notifications are handled via typed frontend mock services ready for REST/GraphQL API integration.
