# StarStore

Angular 22 kids storefront for a **Price Buster Festival** — toys, game loot, movies, keepsakes, cart, **bank-transfer checkout**, and role-based order tracking backed by a small Express API.

![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38BDF8?logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

## Features

- Festival hero with product cards, dual prices, cart & buy actions
- Store showcase, category catalog, selected picks, VIP support
- Sponsored spotlight, kids movies carousel, dual-movie entrance stage
- Personalized keepsakes gallery + lightbox
- **3D ring toy carousel** (hover to pause, click for lightbox)
- Features finale with ticker + CTA
- Bidirectional scroll reveals (desktop; see notes)
- Cart with quantity controls (`localStorage`)
- Design references in companion [Figma repo](https://github.com/ShroukAlbermawy99/StarStoreFigmaDesign)
- **Bank-transfer checkout only** — merchant details from API, IBAN MOD-97 on client & server, payment reference on orders
- Express API for auth sessions, merchant bank details, and order storage
- User & admin roles for order tracking and status updates
- Back-to-top control

## Tech stack

| Layer | Stack |
| ----- | ----- |
| Frontend | Angular 22 (standalone, signals, router, HttpClient) |
| Styling | Tailwind CSS v4 + scoped component CSS |
| Backend | Express 5 (`server/`) with JSON file persistence |
| Tooling | TypeScript, Vitest, Prettier |

## Quick start

### 1. Install

```bash
npm install
npm install --prefix server
```

### 2. Start the API (terminal 1)

```bash
npm run api
```

API listens on [http://localhost:3000](http://localhost:3000)  
Health check: [http://localhost:3000/api/health](http://localhost:3000/api/health)

### 3. Start the app (terminal 2)

```bash
npm start
```

Open [http://localhost:4200](http://localhost:4200).  
Dev requests to `/api/*` are proxied via `proxy.conf.json`.

### Production build

```bash
npm run build
```

Output: `dist/StarStore`.

## Demo accounts

| Role  | Email                  | Password   | Access                     |
| ----- | ---------------------- | ---------- | -------------------------- |
| User  | `user@starstore.com`   | `user123`  | Own orders only            |
| Admin | `admin@starstore.com`  | `admin123` | All orders + status change |

Sign in from the navbar (**Sign in**) or `/login`. Checkout and `/orders` require authentication.

### Sample bank checkout

Use any valid IBAN checksum, for example:

`DE89 3704 0044 0532 0130 00`

Enter an account holder and bank name, then confirm. The API rejects invalid IBANs and non-bank pay methods.

## API overview

| Method | Path | Auth | Purpose |
| ------ | ---- | ---- | ------- |
| `GET` | `/api/health` | No | Health check |
| `GET` | `/api/auth/demos` | No | Demo account list |
| `POST` | `/api/auth/login` | No | Login → `{ token, user }` |
| `GET` | `/api/auth/me` | Yes | Current session |
| `POST` | `/api/auth/logout` | Yes | End session |
| `GET` | `/api/payments/bank` | Yes | Merchant bank details for checkout |
| `GET` | `/api/orders` | Yes | List orders (role-filtered) |
| `POST` | `/api/orders` | Yes | Create order (`payMethod: "bank"` + `bankPayment`) |
| `PATCH` | `/api/orders/:id/status` | Admin | Set status |
| `POST` | `/api/orders/:id/advance` | Admin | Advance status |

Orders and sessions are written under `server/data/` (gitignored runtime JSON; folder kept with `.gitkeep`).

## Design (Figma)

UI source of truth lives in Figma; screenshots and export slots live in a **separate** design repo:

- **Figma file:** [shrouk-albermawy-s-team-library](https://www.figma.com/design/CuZTJ7Xjxb4Qz5xmnXyzfv/shrouk-albermawy-s-team-library?node-id=3313-158&p=f&t=JZCLQbcgQGwzE10N-0)
- **Design GitHub:** [StarStoreFigmaDesign](https://github.com/ShroukAlbermawy99/StarStoreFigmaDesign) (`assets/` desktop & mobile captures, `exports/` handoff files)

Local clone often sits at `figma/` next to this app (its own git remote).

## Project structure

```text
StarStore/
├── figma/                  # Optional local clone of StarStoreFigmaDesign (separate git)
├── public/                 # Static images & media
├── server/                 # Express API
│   ├── data/               # Runtime orders/sessions (.gitkeep only in git)
│   ├── bank.js             # Merchant bank + IBAN helpers
│   ├── index.js
│   ├── store.js
│   └── package.json
├── src/
│   ├── app/
│   │   ├── components/     # Storefront sections
│   │   ├── directives/     # Scroll reveal helpers
│   │   ├── guards/         # Auth guard
│   │   ├── pages/          # Home, cart, pay, orders, login
│   │   └── services/       # Auth, cart, orders, buy, bank util
│   ├── styles.css          # Design tokens + shared UI + reveals
│   └── index.html
├── scripts/                # Local helpers (e.g. interview DOCX generator)
├── private/                # Local interview notes (gitignored)
├── proxy.conf.json         # Dev proxy → API :3000
├── angular.json
└── package.json
```

## Scripts

| Command | Description |
| ------- | ----------- |
| `npm start` | Angular dev server |
| `npm run api` | Start Express API |
| `npm run api:dev` | API with `--watch` |
| `npm run build` | Production build |
| `npm test` | Unit tests |

## Publishing to GitHub (manual)

This repo is ready to publish locally. Typical steps **you** run when ready:

```bash
git init
git add .
git status   # confirm private/, node_modules, server/data/*.json are NOT staged
git commit -m "Initial StarStore release"
# then create a GitHub repo and push with your usual remote commands
```

Do **not** commit `private/` or `*.docx` — they stay local for interview prep.

## Notes

- Checkout accepts **bank transfer only**. The API validates IBAN checksums and stores a payment reference; it does not move real money.
- Cart stays in browser `localStorage`; auth tokens and orders use the API.
- Scroll reveals toggle in and out for the whole browsing session (including scroll-up).
- Some demo videos use Mixkit CDN samples.
- Replace stock imagery with licensed assets before any commercial use.
- Do not commit `node_modules`, `.angular/cache`, `dist`, `.env`, `server/data/*.json`, or `private/`.

## License

MIT — see [LICENSE](./LICENSE).
