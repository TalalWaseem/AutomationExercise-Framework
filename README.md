# AutomationExercise Playwright Framework

A test automation framework built with **Playwright and TypeScript** for end-to-end UI testing, API testing, and UI/API integration testing of the [Automation Exercise](https://automationexercise.com/) application.

The framework follows the Page Object Model (POM), uses reusable fixtures and test utilities, and integrates with GitHub Actions for continuous integration.

## Key Features

- **UI Automation:** End-to-end testing of registration, login, products, shopping cart, and checkout workflows.
- **API Automation:** Testing of product, brand, and user APIs.
- **Integration Testing:** Validating interactions between API-created users and the application's UI.
- **Page Object Model:** Reusable page classes that separate test logic from page interactions.
- **Reusable Fixtures:** Shared UI and API test fixtures.
- **Test Data Management:** Centralized test data, user factories, and random data utilities.
- **Test Cleanup:** Utilities for cleaning up test accounts and test data.
- **Cross-Browser Testing:** Chromium, Firefox, and WebKit.
- **CI/CD:** Automated test execution through GitHub Actions.
- **Reporting:** Playwright HTML reports, screenshots, videos, and traces for failure investigation.
- **TypeScript:** Strict type checking.

## Technology Stack

- TypeScript
- Playwright Test
- Node.js
- REST API testing
- Git and GitHub
- GitHub Actions

## Project Structure

```text
automationexercise-framework/
│
├── .github/
│   └── workflows/
│       └── playwright.yml
│
├── src/
│   ├── api/
│   │   ├── ApiClient.ts
│   │   ├── BrandApi.ts
│   │   ├── ProductApi.ts
│   │   └── UserApi.ts
│   │
│   ├── fixtures/
│   │   ├── api.fixture.ts
│   │   └── ui.fixture.ts
│   │
│   ├── pages/
│   │   ├── AccountPage.ts
│   │   ├── BasePage.ts
│   │   ├── CartPage.ts
│   │   ├── CheckoutPage.ts
│   │   ├── HomePage.ts
│   │   ├── LoginPage.ts
│   │   ├── ProductPage.ts
│   │   └── SignupPage.ts
│   │
│   ├── test-data/
│   │   ├── products.ts
│   │   ├── userFactory.ts
│   │   └── users.ts
│   │
│   ├── types/
│   │   └── user.types.ts
│   │
│   └── utils/
│       ├── assertions.ts
│       ├── cleanup.ts
│       └── randomData.ts
│
├── tests/
│   ├── api/
│   │   ├── brands.spec.ts
│   │   ├── products.spec.ts
│   │   └── users.spec.ts
│   │
│   ├── integration/
│   │   └── ui-api.spec.ts
│   │
│   └── ui/
│       ├── add-to-cart.spec.ts
│       ├── cart-quantity.spec.ts
│       ├── cart-total.spec.ts
│       ├── cart.spec.ts
│       ├── checkout-address.spec.ts
│       ├── checkout-missing-payment.spec.ts
│       ├── checkout.spec.ts
│       ├── duplicate-registration.spec.ts
│       ├── login.spec.ts
│       ├── negative.spec.ts
│       ├── product-search.spec.ts
│       ├── products.spec.ts
│       ├── registration.spec.ts
│       ├── remove-from-cart.spec.ts
│       ├── smoke.spec.ts
│       └── successful-checkout.spec.ts
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── playwright.config.ts
└── tsconfig.json
```

## Prerequisites

Install the following before running the framework:

- Node.js (LTS recommended)
- npm
- Git

## Installation

Clone the repository:

```bash
git clone https://github.com/TalalWaseem/AutomationExercise-Framework.git
```

Navigate to the project directory:

```bash
cd AutomationExercise-Framework
```

Install dependencies:

```bash
npm install
```

Install Playwright browsers:

```bash
npx playwright install
```

## Environment Configuration

Create a local `.env` file in the project root using `.env.example` as a starting point.

```env
BASE_URL=https://automationexercise.com
API_BASE_URL=https://automationexercise.com
TEST_TIMEOUT=30000
```

Add any additional environment variables required by your local test configuration.

**Important:** Never commit `.env` files, passwords, or other credentials to GitHub.

## Running Tests

### Run the complete test suite

```bash
npm test
```

### Run UI tests

```bash
npm run test:ui
```

### Run API tests

```bash
npm run test:api
```

### Run integration tests

```bash
npm run test:integration
```

### Run tests in specific browsers

```bash
npm run test:chromium
npm run test:firefox
```

### Run tests in headed mode

```bash
npm run test:headed
```

### Run tests in debug mode

```bash
npm run test:debug
```

### Run TypeScript type checking

```bash
npm run typecheck
```

## Test Reporting

Generate and view the Playwright HTML report:

```bash
npm run report
```

The framework is configured to retain diagnostic artifacts for failed tests, including:

- Screenshots
- Videos
- Execution traces

Test output and reports are stored in:

```text
test-results/
playwright-report/
```

These generated directories are excluded from Git.

## Continuous Integration

The project uses GitHub Actions to automate test execution.

The workflow is configured to run on pushes and pull requests targeting the main branches.

CI execution includes:

- Dependency installation
- Playwright browser setup
- Automated test execution
- Test report and results artifact upload

## Latest Verified Test Results

**GitHub Actions — 90 passed**

| Metric | Result |
|---|---:|
| Total tests | 90 |
| Passed | 90 |
| Failed | 0 |
| Flaky | 0 |
| Execution time | 7.8 minutes |

The complete test report and execution artifacts were successfully uploaded by GitHub Actions.

*Results reflect a successful CI run on December 24, 2026.*

## Design Approach

The framework uses the Page Object Model to improve maintainability and reusability.

- Page classes encapsulate locators and page-level actions.
- Fixtures provide reusable test dependencies.
- API clients centralize HTTP operations.
- Test data utilities support dynamic test data generation.
- Cleanup utilities help maintain test isolation.
- Integration tests validate workflows across API and UI layers.

## Application Under Test

[Automation Exercise](https://automationexercise.com/)

This is an independent automation project created for learning, practicing, and demonstrating software test automation engineering skills.