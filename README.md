# ARIA Backend

A real Node.js + TypeScript + PostgreSQL API for the ARIA AI Trading Coach frontend.
Every route reads and writes real database rows — there is no mock or seeded market data.
Anything that would require a live broker or market-data connection (open positions, live
prices, real trade history) is intentionally left for a future integration and is not faked here.

## Stack

- **Express** + **TypeScript**
- **PostgreSQL** via **Prisma ORM**
- **JWT** auth (bcrypt password hashing)
- **Zod** for request validation
- **Helmet**, **CORS**, and **express-rate-limit** for basic hardening

## 1. Prerequisites

- Node.js 18+
- A PostgreSQL 14+ database (a `docker-compose.yml` is included if you don't have one running)

## 2. Setup

```bash
cd aria-backend
cp .env.example .env       # then edit .env — at minimum set JWT_SECRET and DATABASE_URL
npm install
```

### Start Postgres (optional, via Docker)

```bash
docker compose up -d postgres
```

Or point `DATABASE_URL` in `.env` at any Postgres instance you already have.

### Run migrations

```bash
npm run prisma:migrate
```

This creates the schema (users, alerts, watchlist_items, journal_entries, calendar_notes,
settings, connected_accounts) in your database.

### Start the dev server

```bash
npm run dev
```

The API listens on `http://localhost:4000` by default (`PORT` in `.env`).

### Production build

```bash
npm run build
npm start
```

Or run everything (Postgres + API) with Docker:

```bash
docker compose up --build
```

## 3. Environment variables

| Variable          | Description                                              |
|--------------------|-----------------------------------------------------------|
| `PORT`             | Port the API listens on (default 4000)                   |
| `DATABASE_URL`     | Postgres connection string used by Prisma                |
| `JWT_SECRET`       | Secret used to sign auth tokens — set a long random value |
| `JWT_EXPIRES_IN`   | Token lifetime, e.g. `7d`                                 |
| `FRONTEND_ORIGIN`  | Comma-separated list of allowed CORS origins              |

## 4. Authentication

All routes except `/api/auth/signup` and `/api/auth/login` require a bearer token:

```
Authorization: Bearer <token>
```

The token is returned from signup/login and should be stored by the frontend (e.g. in memory
or localStorage) and attached to every subsequent request.

## 5. API reference

### Auth
| Method | Path                     | Body                                      | Notes                        |
|--------|--------------------------|--------------------------------------------|-------------------------------|
| POST   | `/api/auth/signup`       | `{ email, password, displayName? }`        | Creates a user + default settings |
| POST   | `/api/auth/login`        | `{ email, password }`                       | Returns `{ token, user }`     |
| GET    | `/api/auth/me`           | —                                            | Requires auth                 |
| POST   | `/api/auth/change-password` | `{ currentPassword, newPassword }`       | Requires auth                 |

### Users
| Method | Path             | Body                                  |
|--------|------------------|----------------------------------------|
| GET    | `/api/users/me`  | —                                       |
| PATCH  | `/api/users/me`  | `{ displayName?, timezone? }`           |

### Alerts
| Method | Path               | Body                                                       |
|--------|--------------------|---------------------------------------------------------------|
| GET    | `/api/alerts`      | —                                                              |
| POST   | `/api/alerts`      | `{ symbol, condition, value }` — condition is one of `PRICE_ABOVE, PRICE_BELOW, RSI_ABOVE, RSI_BELOW, BREAKOUT_ABOVE` |
| PATCH  | `/api/alerts/:id`  | `{ active?, value?, condition? }`                              |
| DELETE | `/api/alerts/:id`  | —                                                               |

### Watchlist
| Method | Path                  | Body               |
|--------|-----------------------|--------------------|
| GET    | `/api/watchlist`      | —                  |
| POST   | `/api/watchlist`      | `{ symbol }`       |
| DELETE | `/api/watchlist/:id`  | —                  |

### Journal
| Method | Path                | Body                                |
|--------|---------------------|--------------------------------------|
| GET    | `/api/journal`      | —                                    |
| POST   | `/api/journal`      | `{ title, mood, notes }`             |
| PATCH  | `/api/journal/:id`  | `{ title?, mood?, notes? }`          |
| DELETE | `/api/journal/:id`  | —                                    |

### Calendar
| Method | Path                     | Body / Query                          |
|--------|--------------------------|------------------------------------------|
| GET    | `/api/calendar?month=&year=` | Returns notes for that month (omit both to get all) |
| POST   | `/api/calendar`          | `{ date: "2026-07-17", note }` — upserts one note per day |
| DELETE | `/api/calendar/:id`      | —                                        |

### Settings
| Method | Path              | Body                                                                 |
|--------|-------------------|------------------------------------------------------------------------|
| GET    | `/api/settings`   | Returns (and lazily creates) the caller's settings row                 |
| PATCH  | `/api/settings`   | Any subset of: `theme, compactMode, reduceMotion, experienceLevel, riskPerTradePct, baseCurrency, defaultLotSize, notifyPriceAlerts, notifyNews, notifyInsights, notifyWeeklySummary` |

### Connected accounts
| Method | Path                              | Notes                                                                 |
|--------|------------------------------------|------------------------------------------------------------------------|
| GET    | `/api/accounts`                   | Lists all supported brokers with current status                        |
| POST   | `/api/accounts/:provider/connect` | **Does not simulate a real connection.** Marks status `PENDING` and returns a 202 explaining that broker integration isn't implemented yet. |
| POST   | `/api/accounts/:provider/disconnect` | Resets status to `NOT_CONNECTED`                                    |

## 6. Wiring this up to the frontend

In `aria-trading-coach.html`, replace the in-memory `state` object and its render functions with
`fetch` calls against these endpoints, storing the JWT after login and sending it as a bearer
token on every request. Each frontend feature maps directly to one resource above (Alerts →
`/api/alerts`, Watchlist → `/api/watchlist`, Journal → `/api/journal`, Calendar → `/api/calendar`,
Settings page → `/api/settings`, Connected accounts → `/api/accounts`).

## 7. What's intentionally not included

- **No live market data / price feed.** Wiring in a real provider (e.g. a forex/crypto data API)
  is a separate integration; the `/api/accounts` endpoints are structured so a real broker
  integration can plug into the same `ConnectedAccount` model later.
- **No fabricated trade history or P/L.** Those will need a real broker/exchange integration to
  populate honestly.
