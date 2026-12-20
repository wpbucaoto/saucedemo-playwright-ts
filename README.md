# SauceDemo Playwright Regression Suite

Automated regression test suite for [SauceDemo](https://www.saucedemo.com/) built with **Playwright** and **TypeScript**.

## Overview
- **Author:** [Wilson Bucaoto](https://github.com/wpbucaoto)
- **Test Framework:** Playwright (`@playwright/test`)
- **Language:** TypeScript
- **Target Application:** https://www.saucedemo.com/

## Project Structure

```text
.
├── helpers/             # Reusable helper functions
├── pages/               # Page Objects
├── tests/               # Test specifications
├── test-data/           # Reusable test data
├── playwright.config.ts # Playwright configuration (uses data-test as testIdAttribute)
├── package.json
└── README.md
```

## Planned Regression Scope

- **Login:** standard user (valid login), locked-out user, and others (eg. problem_user, performance_glitch_user)
- **Inventory:** Product listing and sorting (name / price)
- **Cart:** Adding, removing, and verifying cart items
- **Checkout:** End-to-end checkout flow and form validation
- **Menu:** Options in the Burger-Menu of the site upon login

## Setup & Installation

1. Install dependencies:
   ```bash
   npm install
   ```
2. Install Playwright browsers:
   ```bash
   npx playwright install
   ```

## Running Tests

```bash
# Run all tests (headless)
npx playwright test

# Run tests with interactive UI mode
npx playwright test --ui

# Open the HTML test report
npx playwright show-report
```

## Workflow & Conventions

- **Branching:** All changes are developed on feature branches and merged into `main` via Pull Requests (PRs).
- **Commits:** Following [Conventional Commits](https://www.conventionalcommits.org/) (e.g., `test(login): verify valid login`, `chore: initialize and configure playwright`).
- **Locators:** Dedicated test locator (`getByTestId`) is preferred first, followed by User-facing locators (`getByRole`, `getByLabel`). Note: `getByTestId` is configured to match SauceDemo's `data-test` attribute.
