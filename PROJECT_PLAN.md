# Asset Management System — Complete Project Plan

---

## What We Are Building

A **Mobile + Web application** (sold as SaaS) that helps users track and manage all items/assets in their home or office.

Users tag each item with a QR code. Scanning the QR shows full item details instantly.

---

## Roles

| Role | Access |
|---|---|
| **Super Admin** | Full platform access, manages all admins, handles billing |
| **Admin** | Manages multiple users/organizations under them |
| **User** | Manages their own rooms and items |

---

## Final Tech Stack

| Functionality | Technology | Free? |
|---|---|---|
| Mobile App | React Native + Expo | Free |
| Web Dashboard | Next.js 14 | Free |
| Backend (DB + Auth + Storage + Realtime) | **Supabase** | Free tier (500MB DB, 1GB storage) |
| Mobile UI | React Native Paper | Free |
| Web UI | Tailwind CSS + shadcn/ui | Free |
| QR Code Generation | react-native-qrcode-svg | Free |
| QR Code Scanning | expo-barcode-scanner | Free |
| PDF Export | expo-print + expo-sharing | Free |
| State Management | Zustand + TanStack Query | Free |
| Navigation | Expo Router | Free |
| Push Notifications | Supabase + Expo Notifications | Free |
| Billing | Stripe | Free (2.9% per transaction) |
| Mobile Builds | Expo EAS | Free tier |
| Web Hosting | Vercel | Free tier |
| CI/CD | GitHub Actions | Free |

### What is Supabase?
Instead of building a backend server from scratch, Supabase gives you:
- PostgreSQL database (structured rows and tables — perfect for asset management)
- User authentication (login, register, roles)
- File storage (for item photos, receipts)
- Real-time sync (changes appear instantly across devices)
- All free for small-medium scale, $25/month for production scaling

---

## MVP vs Full Product

### MVP (Phase 1) — Build this first, launch, get users
Core features only. No billing, no web, no admin panels.

### Full Product (Phase 2 onwards) — After MVP is live
Web dashboard, Admin panel, Super Admin, Billing, Notifications, Advanced features.

---

# PHASE 1 — MVP (Mobile App Only)
## Timeline: 7 Weeks (49 Days)

---

### MVP Features
- User registration and login
- Add rooms (Bedroom, Kitchen, etc.)
- Add items to rooms (name, purchase date, warranty, location, category, asset code)
- Upload item photo
- Auto-generate QR code per item
- Save QR as PDF or share it
- Scan QR → view item details (works without app via browser link too)
- Dashboard — list of all rooms and items
- Search and filter items
- Edit and delete rooms/items

---

### Week 1 — Project Setup (Days 1–7)

| Day | Task |
|---|---|
| 1 | Create GitHub repository, set up monorepo folder structure (/mobile, /web, /docs) |
| 1 | Set up Supabase project — get API keys, configure project |
| 2 | Design full database schema in Supabase (Users, Rooms, Items, QR_Codes tables) |
| 3 | Set up Supabase Row Level Security (RLS) — users can only see their own data |
| 4 | Initialize Expo React Native project with Expo Router |
| 5 | Install and configure core libraries (React Native Paper, Zustand, TanStack Query) |
| 6 | Set up Supabase client in mobile app, test connection |
| 7 | Set up folder structure in mobile app (screens/, components/, hooks/, store/) |

---

### Week 2 — Authentication (Days 8–14)

| Day | Task |
|---|---|
| 8 | Supabase Auth setup — enable email/password auth |
| 9 | Mobile: Register screen (name, email, password) |
| 10 | Mobile: Login screen |
| 11 | Mobile: Forgot password screen (Supabase handles email sending) |
| 12 | Mobile: Auth state management — auto-login if token exists (Zustand) |
| 13 | Mobile: Role detection on login — redirect to correct home screen |
| 14 | Test all auth flows on iOS + Android simulator |

---

### Week 3 — Rooms & Items Backend (Days 15–21)

| Day | Task |
|---|---|
| 15 | Supabase: Create Rooms table with RLS policies |
| 16 | Supabase: Create Items table (name, purchase_date, warranty_date, location, category, asset_code, condition) |
| 17 | Supabase: Create QR_Codes table linked to Items |
| 18 | Supabase Storage: Set up bucket for item photos and receipts |
| 19 | Auto asset code generation logic (KIT-001, BED-003 format) |
| 20 | Supabase: Real-time subscription setup for rooms + items |
| 21 | Test all Supabase queries and policies |

---

### Week 4 — Mobile Dashboard + Rooms Screens (Days 22–28)

| Day | Task |
|---|---|
| 22 | Dashboard screen — list of all rooms with item counts per room |
| 23 | Add Room screen — input room name, icon/color picker, submit |
| 24 | Edit Room + Delete Room with confirm dialog |
| 25 | Room Detail screen — list of all items inside that room |
| 26 | Summary cards on dashboard (total items, warranty expiring soon) |
| 27 | Empty state screens (no rooms yet, no items yet) |
| 28 | Loading states and error handling across all screens |

---

### Week 5 — Items Screens + Photo Upload (Days 29–35)

| Day | Task |
|---|---|
| 29 | Add Item screen — full form (name, purchase date, warranty date, location, category) |
| 30 | Category picker (Electrical, Non-Electrical, Furniture, Appliance, etc.) |
| 31 | Item photo upload — pick from gallery or take photo with camera |
| 32 | Compress photo before upload (keep under 500KB) |
| 33 | Receipt photo upload (optional, attach to item) |
| 34 | Item Detail screen — show all info, photo, asset code |
| 35 | Edit Item screen + Delete Item with confirm |

---

### Week 6 — QR Code System (Days 36–42)

| Day | Task |
|---|---|
| 36 | QR generation — each item gets a unique URL (yourapp.com/item/ITEM_ID) |
| 37 | Store QR data in Supabase QR_Codes table |
| 38 | QR Display screen in app — show QR code for any item |
| 39 | Save QR as PDF using expo-print (minimal size, clean layout) |
| 40 | Share QR PDF using expo-sharing (WhatsApp, email, AirDrop etc.) |
| 41 | QR Scanner screen — scan any QR, jump to that item's detail screen |
| 42 | Public item page (browser) — anyone can scan QR and see item details without app |

---

### Week 7 — Polish, Testing & MVP Launch (Days 43–49)

| Day | Task |
|---|---|
| 43 | Search screen — search items and rooms globally |
| 44 | Filter items by category, condition, warranty status |
| 45 | Dark mode support |
| 46 | Full QA on real iOS + Android devices (not just simulators) |
| 47 | Fix all bugs from testing |
| 48 | Submit to Google Play (Internal Testing track) |
| 49 | Submit to Apple App Store (TestFlight) |

**MVP Complete — 49 Days**

---

# PHASE 2 — Web Dashboard + Admin Panel
## Timeline: Weeks 8–13 (Days 50–91)

---

### Week 8–9 — Web App Setup + User Dashboard (Days 50–63)

| Day | Task |
|---|---|
| 50 | Initialize Next.js 14 project with Tailwind CSS + shadcn/ui |
| 51 | Connect Supabase client to web app |
| 52 | Web: Login + Register pages |
| 53–54 | Web: User Dashboard — rooms list, item counts, summary cards |
| 55 | Web: Add Room / Edit Room / Delete Room |
| 56–57 | Web: Add Item form with all fields |
| 58 | Web: Item detail page with QR display |
| 59 | Web: QR PDF download button |
| 60 | Web: Search + filter |
| 61 | Web: Warranty expiry dashboard widget |
| 62 | Web: Responsive design (mobile browser + desktop) |
| 63 | Web: Deploy to Vercel with custom domain |

---

### Week 10–11 — Admin Panel (Days 64–77)

| Day | Task |
|---|---|
| 64–65 | Admin: Dashboard — total users in org, total items, activity summary |
| 66 | Admin: User management — invite users via email, deactivate users |
| 67 | Admin: View all rooms + items across all users in their org |
| 68 | Admin: Activity log — who added/edited/deleted what and when |
| 69 | Admin: Organization settings (name, logo) |
| 70 | Admin: Export all org assets as CSV (for insurance/audits) |
| 71–72 | Admin: Multi-organization support — Admin can manage multiple orgs |
| 73–74 | Admin: User role assignment within org |
| 75–77 | Admin panel UI polish + testing |

---

### Week 12–13 — Super Admin Panel (Days 78–91)

| Day | Task |
|---|---|
| 78–79 | Super Admin: Platform dashboard — total orgs, users, revenue |
| 80 | Super Admin: Manage all Admins (create, deactivate, view their orgs) |
| 81 | Super Admin: View all organizations + their subscription plan |
| 82 | Super Admin: Activity log across entire platform |
| 83 | Super Admin: Manual plan override (upgrade/downgrade any org) |
| 84 | Super Admin: Send platform-wide email announcements |
| 85–87 | Super Admin: User impersonation (view any account for support) |
| 88–91 | Super Admin panel testing + polish |

---

# PHASE 3 — Billing (Stripe)
## Timeline: Weeks 14–15 (Days 92–105)

| Day | Task |
|---|---|
| 92 | Define subscription plans (Basic / Pro / Enterprise — item limits, user limits) |
| 93 | Set up Stripe account + create products and pricing in Stripe Dashboard |
| 94 | Integrate Stripe Checkout — subscribe from web app |
| 95 | Supabase Edge Function: Stripe webhook handler (payment success, failure, cancel) |
| 96 | Gate features by subscription plan (check plan before allowing actions) |
| 97 | Billing page for Super Admin — view all subscriptions, revenue |
| 98 | Stripe Customer Portal — users can manage billing, change plan, cancel |
| 99 | Invoice email on payment (Stripe handles this automatically) |
| 100 | Grace period logic — 3 days access after failed payment before lockout |
| 101 | Free trial logic — 14-day trial for new signups |
| 102–105 | Test all billing flows in Stripe test mode |

---

# PHASE 4 — Push Notifications + Real-time + Advanced Features
## Timeline: Weeks 16–18 (Days 106–126)

| Day | Task |
|---|---|
| 106–107 | Warranty expiry notifications — daily cron job checks expiring warranties |
| 108 | Push notification 30 days before warranty expires |
| 109 | Push notification 7 days before warranty expires |
| 110 | Push notification 1 day before warranty expires |
| 111 | In-app notification center (mobile + web) |
| 112 | Email notifications for warranty alerts |
| 113 | Real-time sync — item added on mobile appears instantly on web |
| 114 | Maintenance log — users can add repair/maintenance history per item |
| 115 | Item condition status — Good / Needs Repair / Damaged |
| 116 | Vendor info per item (where bought, contact number) |
| 117 | Total value tracking (purchase price field, total per room, total per home) |
| 118 | Bulk CSV import — users can import many items from spreadsheet |
| 119 | Full asset export (PDF report of all items with photos, for insurance) |
| 120 | Multi-property support — one user manages multiple homes/offices |
| 121–126 | Test all features + fix bugs |

---

# PHASE 5 — Final Testing, Polish & Full Launch
## Timeline: Weeks 19–20 (Days 127–140)

| Day | Task |
|---|---|
| 127–128 | Security audit (check RLS policies, auth vulnerabilities, storage permissions) |
| 129 | Performance testing — load test with many rooms/items |
| 130 | Cross-browser testing for web (Chrome, Safari, Firefox, Edge) |
| 131 | Full device testing — iOS 15+, Android 10+ on real devices |
| 132–133 | Fix all bugs from final testing |
| 134 | Set up error monitoring (Sentry) |
| 135 | Set up analytics (Mixpanel or PostHog — track feature usage) |
| 136 | Final App Store submission (iOS) |
| 137 | Final Play Store submission (Android) |
| 138–139 | Address App Store review feedback |
| 140 | Full public launch |

---

## Complete Timeline Summary

| Phase | What | Duration | Cumulative |
|---|---|---|---|
| **Phase 1 — MVP** | Mobile app, core features, QR system | 7 weeks | Week 7 |
| **Phase 2 — Web + Admin** | Web dashboard, Admin, Super Admin | 6 weeks | Week 13 |
| **Phase 3 — Billing** | Stripe subscriptions, plans | 2 weeks | Week 15 |
| **Phase 4 — Advanced** | Notifications, real-time, extra features | 3 weeks | Week 18 |
| **Phase 5 — Launch** | Testing, polish, App Store, Go live | 2 weeks | Week 20 |

**Total: 20 weeks (~5 months) for the complete product**
**MVP alone: 7 weeks**

---

## Database Schema (Supabase / PostgreSQL)

```
users
  - id, email, name, role (super_admin / admin / user), org_id, created_at

organizations
  - id, name, logo_url, plan (basic/pro/enterprise), admin_id, created_at

rooms
  - id, name, icon, color, user_id, org_id, created_at

item_categories
  - id, name (Electrical, Non-Electrical, Furniture...), user_id

items
  - id, name, category_id, room_id, user_id
  - purchase_date, warranty_date, location, asset_code
  - condition (good/needs_repair/damaged)
  - purchase_price, vendor_name, vendor_contact
  - photo_url, receipt_url
  - created_at, updated_at

qr_codes
  - id, item_id, qr_url, created_at

maintenance_logs
  - id, item_id, note, date, created_at

notifications
  - id, user_id, title, message, type, read, created_at
```

---

## Improvements Over Original Plan

1. **Warranty Expiry Alerts** — Push + email notifications 30/7/1 day before expiry
2. **Maintenance Log** — Track repair history per item
3. **Item Condition Status** — Good / Needs Repair / Damaged
4. **Purchase Price** — Track value, show total per room or home
5. **Receipt Upload** — Attach receipt photo to item
6. **Vendor Info** — Store where you bought the item
7. **Insurance Export** — PDF/CSV of all assets for insurance claims
8. **Multi-property** — One user manages multiple homes/offices
9. **Browser QR Scan** — QR opens in browser, no app needed (for repair people, guests)
10. **Activity Log** — Who added/changed/deleted what (for Admins)
11. **Bulk CSV Import** — Import many items from a spreadsheet
12. **Dark Mode** — Mobile + Web
13. **Total Value Tracking** — Know total worth of assets per room
14. **Search & Filter** — Global search across all rooms and items
15. **Free Trial** — 14-day trial for new signups to increase conversions

---

## Monetization (Subscription Plans)

| Plan | Price | Limits |
|---|---|---|
| **Basic** | $9/month | 1 property, 100 items, 1 user |
| **Pro** | $19/month | 3 properties, unlimited items, 5 users |
| **Enterprise** | $49/month | Unlimited properties, items, users + priority support |

*Billing managed by Super Admin only via Stripe.*
