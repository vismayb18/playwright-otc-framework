# Playwright OTC Framework

End-to-end test automation framework for an **Order-to-Cash** workflow, built with Playwright, TypeScript, and Newman. Covers the full OTC cycle — authentication, order creation, payment processing, and refunds — with UI tests, API tests, and database validation queries.

---

## What This Framework Covers

| Layer              | Tool                  | Purpose                                      |
|--------------------|-----------------------|----------------------------------------------|
| UI Automation      | Playwright + TS       | Browser-based E2E tests (Chromium, Firefox, WebKit) |
| API Testing        | Postman / Newman      | REST endpoint validation with chained assertions |
| Data Validation    | Raw SQL (PostgreSQL)  | Post-execution database integrity checks     |
| CI/CD              | GitHub Actions        | Multi-browser matrix runs on push/PR/schedule |

---

## Project Structure

```
playwright-otc-framework/
├── pages/                          # Page Object Model
│   ├── BasePage.ts                 #   Shared helpers: navigate, safeClick, safeFill, screenshot
│   ├── LoginPage.ts                #   Authentication flows
│   ├── OrderPage.ts                #   Order creation, line items, discounts
│   └── PaymentPage.ts              #   Payment processing and refunds
├── tests/
│   ├── ui/                         # Playwright browser tests
│   │   ├── login.spec.ts           #   5 auth tests
│   │   ├── order-entry.spec.ts     #   5 order tests
│   │   └── payment.spec.ts         #   3 payment/refund tests
│   ├── api/                        # Newman API tests
│   │   ├── otc-api-collection.json #   7 Postman requests with assertions
│   │   └── env.json                #   Environment variables
│   └── data-validation/
│       └── order-validation.sql    #   6 SQL integrity queries
├── utils/
│   ├── api-client.ts               # Playwright APIRequestContext wrapper
│   ├── db-connection.ts            # PostgreSQL connection for SQL checks
│   └── test-data.ts                # Test data factories
├── .github/workflows/ci.yml       # GitHub Actions pipeline
├── playwright.config.ts            # Multi-browser config with dotenv
├── tsconfig.json                   # Strict TypeScript with path aliases
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## Key Design Decisions

**Page Object Model (POM)** — Every page has a dedicated class extending `BasePage`. Tests read like user stories; locators and interaction logic stay in one place. If the UI changes, you update one file, not every test.

**Safe interaction helpers** — `safeClick()` and `safeFill()` wait for visibility before acting, reducing flaky failures from race conditions without scattering `waitFor` calls through every test.

**Three-layer validation** — UI tests confirm what the user sees. API tests confirm what the server returns. SQL queries confirm what the database stored. A bug can hide from one layer but not all three.

**Test data factories** — `utils/test-data.ts` generates consistent test data with sensible defaults and overridable fields, keeping test setup clean and readable.

**CI matrix** — GitHub Actions runs Chromium, Firefox, and WebKit in parallel with fail-fast disabled, so one browser's failure doesn't mask results from the others.

---

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL (optional — only needed for SQL validation)

### Installation

```bash
git clone https://github.com/<your-username>/playwright-otc-framework.git
cd playwright-otc-framework
npm install
npx playwright install --with-deps
cp .env.example .env   # Edit with your environment values
```

### Running Tests

```bash
# All Playwright UI tests (headless, all browsers)
npm test

# UI tests only
npm run test:ui

# API tests via Newman
npm run test:api

# Run headed (watch the browser)
npm run test:headed

# Debug mode (step through with inspector)
npm run test:debug

# View the HTML report after a run
npm run test:report
```

### SQL Validation

Run the queries in `tests/data-validation/order-validation.sql` against your test database after E2E execution to verify data integrity. Each query returns a `validation_status` column — any row with `FAIL` indicates a data mismatch.

---

## CI/CD Pipeline

The GitHub Actions workflow (`.github/workflows/ci.yml`) triggers on:

- **Push** to `main` or `develop`
- **Pull requests** against `main`
- **Scheduled** at 06:00 UTC Monday–Friday

It runs two parallel jobs: Playwright UI tests across a Chromium/Firefox/WebKit matrix, and Newman API tests. Test reports and traces are uploaded as artifacts with 14-day retention.

---

## Test Coverage Summary

| Area           | Tests | What's Covered                                         |
|----------------|-------|--------------------------------------------------------|
| Authentication | 5     | Valid login, invalid password, empty fields, logout, session persistence |
| Order Entry    | 5     | Single item, multiple items, discount calc, submission, empty order guard |
| Payments       | 3     | Successful payment, declined card, full refund flow    |
| API            | 7     | Auth endpoints, order CRUD, payment + refund endpoints |
| SQL            | 6     | Total accuracy, discounts, payment reconciliation, orphan checks, duplicates |

---

## Tech Stack

| Technology       | Version  | Purpose                              |
|------------------|----------|--------------------------------------|
| Playwright       | 1.45+    | Browser automation and assertions    |
| TypeScript       | 5.5+     | Type-safe test code                  |
| Newman           | 6.x      | CLI runner for Postman collections   |
| PostgreSQL       | 14+      | Application database (SQL validation)|
| GitHub Actions   | v4       | CI/CD pipeline                       |
| dotenv           | 16.x     | Environment variable management      |

---

## License

MIT
