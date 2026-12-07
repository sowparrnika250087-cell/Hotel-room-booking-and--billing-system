# Namma Stay

Namma Stay is a responsive Indian hospitality demo for hotel stays, local adventures, food, culture, wellness, and travel experiences. The sample property is The Gulmohar in Jaipur. The app is built with React, Vite, JavaScript, and browser storage; it has no backend, API keys, or paid services.

## Features

- Account registration, email/mobile sign-in, password visibility, local password reset, remember-me sessions, profile editing, and logout.
- Three frontend-only roles: customer, receptionist, and admin, with role-specific routes and dashboards.
- Hotel room selection, date validation, seasonal rates, room-service add-ons, GST, and overlapping inventory checks.
- Indian experience catalog: rafting, paragliding, parasailing, jeep safari, camel safari, trekking, houseboat, scuba diving, cooking classes, food walks, cultural events, craft, yoga, meditation, spa, city tours, and airport transfers.
- Activity date/time selection, age guidance, group capacity, duplicate-request prevention, cancellation, and operator/weather-pending status for activities needing day-of approval.
- Customer dashboard with stays, activities, profile, food orders, simulated payment history, and combined stay/experience invoices.
- Receptionist reservation dashboard with search, guest status updates, check-in/check-out, cancellation, and invoices.
- Admin tools for activity editing, INR prices, available dates, slots, participant limits, safety notes, live/paused state, participant lists, revenue snapshots, room status, and guest-account listing.
- UPI, card, net banking, and cash-at-hotel payment choices are simulations only; the app never asks for real payment credentials.
- Print and client-side PDF invoices.
- Responsive pages and GitHub Pages-compatible hash navigation.

## Demo Accounts

Use the sign-in page's demo-account buttons, or enter these sample credentials:

| Role | Email | Password |
| --- | --- | --- |
| Customer | `customer@namma.in` | `Stay@123` |
| Receptionist | `reception@namma.in` | `Desk@123` |
| Admin | `admin@namma.in` | `Admin@123` |

These are public demonstration credentials, not private accounts. New registrations are stored only in this browser. Passwords are salted and hashed before storage, but client-side authentication and LocalStorage are not production security. A real deployment must use server-side authentication, secure password hashing such as Argon2id or bcrypt, authorization checks on the server, and a real database. Never enter sensitive guest data into this sample.

## Run Locally

Requirements: Node.js 20.19+ or 22.12+ and npm. The GitHub Actions workflow uses Node.js 24.

```bash
npm install
npm run dev
```

Open the URL Vite prints, usually `http://localhost:5173/`.

## Test and Build

```bash
npm test
npm run lint
npm run build
```

Tests cover seasonal pricing, Indian date classification, room inventory overlap, activity age/capacity limits, date availability, and duplicate bookings. The static production site is written to `dist/`.

## Configure the Demo

- Hotel contact details, rooms, seasonal rates, service prices, and GST are in `src/utils/hotelConfig.js`.
- Adventure and other experience prices, locations, safety notes, categories, slots, and capacity are in `src/utils/experienceConfig.js`.
- Activity behavior and date/capacity validation are in `src/utils/experienceBooking.js`.
- Browser persistence uses distinct keys for hotel bookings, users, sessions, activities, activity bookings, food orders, simulated payments, and room status.
- Admin-configured experiences and availability persist in LocalStorage for this browser.

Outdoor bookings that require weather/operator approval are saved as pending requests. They are not represented as fully confirmed until an operator check would be completed in a real system. Availability is a local demonstration and does not contact operators.

Payment method selection is illustrative only. Choosing “Simulate success” only saves a local status and does not connect to UPI, a bank, or a card network. No card numbers, UPI IDs, or banking details should be entered.

## GitHub Pages

The `.github/workflows/deploy.yml` workflow runs tests, builds the static site, and deploys `dist/` on pushes to `main`. Vite reads `GITHUB_REPOSITORY` in Actions to configure the project-site base path. Hash routing keeps pages refreshable on static hosting.

1. Push this project to a GitHub repository on `main`.
2. In **Settings → Pages**, select **GitHub Actions** as the deployment source.
3. Open **Actions** and wait for **Deploy to GitHub Pages** to complete.
4. Open the published URL shown by the workflow.

## Push to GitHub

Create an empty GitHub repository, then run these commands from this project directory:

```bash
git init
git add .
git commit -m "Build Namma Stay booking and experiences platform"
git branch -M main
git remote add origin https://github.com/<YOUR-USERNAME>/<YOUR-REPOSITORY>.git
git push -u origin main
```

Replace the URL placeholders with your repository address. If a remote already exists, keep it and push `main` instead of adding it again.

## Project Layout

```text
.
├── .github/workflows/deploy.yml
├── public/favicon.svg
├── src/
│   ├── pages/
│   │   ├── AdminPortal.jsx
│   │   ├── AuthPages.jsx
│   │   ├── CustomerPortal.jsx
│   │   └── ExperiencesPage.jsx
│   ├── utils/
│   │   ├── auth.js
│   │   ├── experienceBooking.js
│   │   ├── experienceConfig.js
│   │   ├── experienceStorage.js
│   │   ├── hotelConfig.js
│   │   ├── pricing.js
│   │   └── storage.js
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── index.html
├── package.json
└── vite.config.js
```

Hotel/experience photography and Google Fonts are remote assets, so they require an internet connection. Booking, pricing, demo authentication, and invoice data otherwise run locally.