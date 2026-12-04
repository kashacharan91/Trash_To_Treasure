# Trash To Treasure: Plastic Recycling Platform

Trash To Treasure is a web platform concept for making plastic recycling easier to track and rewarding for participants. It brings together a Next.js web app, a Node.js API, and a small Python service for plastic-related image analysis and environmental impact estimates.

> **Prototype note:** The AI service currently returns mock plastic-type predictions. Replace it with a trained model before using its results for real-world decisions.

## Project approach

The platform is designed around this flow:

1. A participant signs in and records a plastic collection through the web app.
2. The backend receives the collection and handles the related user, collection-center, and rewards data.
3. The Python service can provide a plastic-type estimate, a basic image-based fraud check, and an estimated environmental impact.
4. The platform tracks recycling activity and points so participants can review progress and rewards.
5. Dashboards and related pages present activity and impact information.

The repository includes frontend pages for collection, dashboards, rewards, a leaderboard, profiles, and NGO participation, plus backend API routes for users, plastic, centers, rewards, analytics, campaigns, and gamification.

## Real data and reward rules

- Recycling-location search uses live OpenStreetMap/Nominatim and Overpass data for Indian cities. The data is community-maintained, may be incomplete, and does not guarantee that a location accepts plastic. The app displays OpenStreetMap attribution.
- Collection entries are automatically approved from self-reported details, and points and badges are awarded immediately. Reported weight and plastic type are not independently verified.
- An administrator can review any pending legacy entries from the app's **Review Collections** page. To grant access, create the admin account, then promote that account in PostgreSQL with `UPDATE users SET role = 'admin' WHERE email = 'admin@example.com';` and sign in again.
- Printable certificates are platform achievements based on self-reported collection records, not independently verified, government, or accredited certifications. The dashboard avoids unsupported CO₂, water, and energy-savings estimates.
- Cash payouts are not enabled. The app shows the configured points-to-rupee estimate but does not deduct points or claim a payout until RazorpayX Payouts onboarding and integration are complete.

## Technology

- **Frontend:** Next.js 14, React 18, Tailwind CSS, Zustand, Axios, React Hook Form, Recharts, Firebase, and Google Maps React API.
- **Backend:** Node.js 18+, Express, PostgreSQL (`pg`), Sequelize, Redis, RabbitMQ/Bull, JWT/Passport, and Pino logging.
- **AI service:** Python, Flask, NumPy, OpenCV, and Pillow.
- **Developer tools:** npm, Jest, ESLint, Nodemon, and Prettier.

Tailwind scans frontend source files relative to `frontend/tailwind.config.js`, so utility styles are generated whether Next.js is started from the frontend directory or the repository root.

## Project layout

```text
backend/       Express API, database schema, and environment example
frontend/      Next.js web application
ai-services/  Flask image-analysis and impact endpoints
docker/        Docker and Nginx configuration
docs/          Project documentation
```

## Download the project

Install Git, then clone the repository and move into its directory:

```powershell
git clone https://github.com/kashacharan91/Trash_To_Treasure.git
cd Trash_To_Treasure
```

To pull the latest changes later, run this from the cloned repository:

```powershell
git pull
```

## Run locally

### Prerequisites

- Node.js 18 or newer and npm 9 or newer
- Python and pip
- PostgreSQL and Redis if you want to use those services instead of the backend's mock fallbacks

### 1. Install JavaScript dependencies

From the repository root:

```powershell
npm run install-all
```

This installs the backend and frontend dependencies.

### 2. Configure the backend

If `backend\.env` does not already exist, create it from the example:

```powershell
if (!(Test-Path backend\.env)) { Copy-Item backend\.env.example backend\.env }
```

Edit `backend\.env` for your local database, service URLs, and any integrations you plan to use. Do not commit real credentials. The database schema is in `backend\schema.sql`.

Create the PostgreSQL database if it does not exist, then apply the schema:

```powershell
createdb -U postgres plastic_recycle_db
psql -U postgres -d plastic_recycle_db -f backend/schema.sql
```

The backend falls back to an in-memory mock when PostgreSQL is unavailable. In mock mode, real collection submissions and verification are disabled.

### 3. Install Python dependencies

From the repository root:

```powershell
python -m pip install Flask numpy opencv-python Pillow
```

### 4. Start the services

Start the backend, frontend, and AI service together:

```powershell
npm start
```

The frontend runs on port `3001`, the backend on port `3000`, and the AI service on port `5000` by default. To run one service separately, use `npm run dev:backend`, `npm run dev:frontend`, or `npm run dev:ai` from the root.

If port `3000` is already in use, start the services in three PowerShell terminals from the repository root:

**Backend**

```powershell
$env:SERVER_PORT = "3002"
npm run dev --prefix backend
```

**Frontend**

```powershell
$env:NEXT_PUBLIC_API_URL = "http://localhost:3002/api"
npm run dev --prefix frontend
```

**AI service**

```powershell
npm run dev:ai
```

Open the frontend at `http://localhost:3001`.

## Useful commands

```powershell
npm run dev:backend
npm run dev:frontend
npm run dev:ai
npm run install-all
```

Backend tests and linting can be run from `backend` with `npm test` and `npm run lint`. Frontend tests and linting can be run from `frontend` with `npm test` and `npm run lint`.
