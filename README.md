# Playwright OTC Automation Framework

A multi-layer test automation framework for an **Order-to-Cash (OTC)** workflow — covering UI end-to-end tests (Playwright + TypeScript), API tests (Newman/Postman), and database validation (SQL).

Built to demonstrate production-grade QA practices: Page Object Model, cross-browser testing, CI/CD integration, and data integrity verification across the full order lifecycle.

---

## Test Coverage

```
Order-to-Cash Flow
──────────────────────────────────────────────────────────

  Login ──► Create Order ──► Add Line Items ──► Apply Discount
    │                                              │
    │           ┌──────────────────────────────────┘
    │           ▼
    │      Submit Order ──► Process Payment ──► Refund
    │           │                │                │
    │           ▼                ▼                ▼
    │      [UI Tests]      [API Tests]     [SQL Validation]
    │      Playwright       Newman          PostgreSQL
    │      13 specs         7 requests      6 queries
```

| Layer              | Tool            | Specs | What it validates                        |
|--------------------|-----------------|-------|------------------------------------------|
| **UI E2E**         | Playwright      | 13    | Auth, order entry, payment, refund flows |
| **API**            | Newman/Postman  | 7     | REST endpoints, status codes, auth       |
| **Data Validation**| SQL             | 6     | Totals, discounts, reconciliation, orphans |

---

## Project Structure

```
playwright-otc-framework/
├── pages/                          # Page Object Model
│   ├── BasePage.ts                 # Shared helpers: navigate, safeClick, safeFill
│   ├── LoginPage.ts                # Auth workflow
│   ├── OrderPage.ts                # Order creation, line items, discounts
│   └── PaymentPage.ts              # Payment processing, refunds
├── tests/
│   ├── ui/                         # Playwright test specs
│   │   ├── login.spec.ts           # 5 auth test cases
│   │   ├── order-entry.spec.ts     # 5 order workflow tests
│   │   └── payment.spec.ts         # 3 payment/refund tests
│   ├── api/                        # Newman/Postman
│   │   ├── otc-api-collection.json # 7 API requests with assertions
│   │   └── env.json                # Environment variables
│   └── data-validation/
│       └── order-validation.sql    # 6 SQL integrity checks
├── utils/
│   ├── api-client.ts               # Playwright APIRequestContext wrapper
│   ├── db-connection.ts            # PostgreSQL connection for SQL validation
│   └── test-data.ts                # Test data factories and generators
├── .github/workflows/ci.yml       # GitHub Actions CI pipeline
├── playwright.config.ts            # Multi-browser config, CI-aware
├── tsconfig.json                   # Strict TypeScript with path aliases
├── package.json
├── .env.example
└── .gitignore
```

---

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL (for SQL validation only)

### Installation

```bash
git clone https://github.com/<your-username>/playwright-otc-framework.git
cd playwright-otc-framework
npm install
npx playwright install --with-deps
cp .env.example .env    # Edit with your test environment details
```

### Running Tests

```bash
# All UI tests (headless, all browsers)
npm test

# UI tests in headed mode
npm run test:headed

# UI tests with debug inspector
npm run test:debug

# API tests via Newman
npm run test:api

# View HTML report
npm run test:report
```

---

## CI/CD

The GitHub Actions pipeline (`.github/workflows/ci.yml`) runs automatically on pushes to `main` and `develop`, and on pull requests:

- **UI tests** run in parallel across Chromium, Firefox, and WebKit
- **API tests** run Newman against the deployed environment
- **SQL validation** runs after UI and API tests pass
- Reports and traces are uploaded as artefacts (retained 14 days)

---

## Key Design Decisions

- **Page Object Model** — Each page has a single class encapsulating locators and actions. Tests read like user stories, not selector soup.
- **Base page** — Common helpers (`safeClick`, `safeFill`, `expectToast`, `waitForStable`) reduce duplication and handle visibility/timing automatically.
- **Test data factories** — `utils/test-data.ts` generates deterministic test data with override support, avoiding magic strings across specs.
- **Multi-layer validation** — UI tests verify user experience, API tests verify contracts, SQL validates data integrity. Together they catch issues that any single layer would miss.
- **CI-aware config** — Retries, single worker, and JUnit reports are enabled only in CI via the `CI` environment variable.

---

## Tech Stack

| Tool         | Purpose                           |
|--------------|-----------------------------------|
| Playwright   | Cross-browser UI automation       |
| TypeScript   | Type-safe test code               |
| Newman       | Postman collection runner for API  |
| PostgreSQL   | Database validation               |
| GitHub Actions | CI/CD pipeline                  |
| dotenv       | Environment configuration         |
