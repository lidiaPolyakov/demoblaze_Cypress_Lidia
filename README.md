# demoblaze.com – Laptop Purchase E2E Suite

Cypress + TypeScript tests for the "buy a laptop" and login flows on https://www.demoblaze.com.

## Setup

Install Node.js (latest version), then install dependencies:
```
git clone https://github.com/lidiaPolyakov/demoblaze_Cypress_Lidia.git
```
```
npm install cypress --save-dev
```
```
cd demoblaze_Cypress_Lidia
```

Copy `.env.example` to `.env` and fill in a real demoblaze account:

```
cp .env.example .env
```

`.env` (gitignored) holds the one fixed account the UI tests log in as:

```
DEMOBLAZE_USERNAME=...
DEMOBLAZE_PASSWORD=...
```

## Run

Run all tests together:

```
npm run cy:run
```

Open specs in Cypress:

```
npm run cy:open
```

## Test approach

See [TEST-APPROACH.md](./TEST-APPROACH.md) for what was considered essential to test, why, and how
the tests were designed.
