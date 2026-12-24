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

## AI-assisted Testing

I applied **Claude** across the development cycle, from test design to failure analysis, while keeping ownership of the test strategy. It widened the set of options and gave a second review; I set the standards the suite follows, including the locator priority and how behaviour is verified.

| Area | How Claude helped |
| --- | --- |
| **Coding** | Suggested refactorings, reviewed code before merge, and helped debug and explain errors |
| **Testing** | Brainstormed test cases, drafted test code, helped fix flaky tests, and reviewed assertions and coverage |
| **CI/CD** | Explained the GitHub Actions workflow and helped diagnose failed runs |

### My decisions
- **Locator priority:** `getByTestId` first, then user-facing locators (see [Workflow & Conventions](#workflow--conventions)).
- **Testing approach:** for example, how to verify the `Add to cart` / `Remove` toggle: check the button state before and after each click, and confirm that removing one item leaves the others in the cart.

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

### Branching Strategy

All changes are developed on feature branches and merged into `main` via Pull Requests (PRs).

Branches are named `<type>/<short-description>`, using lowercase words separated by hyphens. The type matches the commit types below.

Examples: `test/checkout-flow`, `fix/cart-badge-assertion`, `docs/ai-usage`

### Commits

Following [Conventional Commits](https://www.conventionalcommits.org/) (e.g., `test(login): verify valid login`, `chore: initialize and configure playwright`). Different commit types as suggested below:

| Type | Use for | Example |
| --- | --- | --- |
| `test` | Adding or changing tests | `test(login): verify valid login` |
| `fix` | Repairing flaky or broken tests and page objects | `fix(cart): stabilize badge assertion` |
| `refactor` | Restructuring code without changing behaviour | `refactor(cart): move helpers to InventoryPage` |
| `ci` | GitHub Actions workflow changes | `ci: upload HTML report on failure` |
| `docs` | Documentation updates | `docs: add AI usage section` |
| `chore` | Configuration, dependencies and upkeep | `chore: update Playwright config` |

### Locators

Dedicated test locator (`getByTestId`) is preferred first, followed by User-facing locators (`getByRole`, `getByLabel`). Note: `getByTestId` is configured to match SauceDemo's `data-test` attribute.

## Open questions

### Improvement: Cancel on Checkout Overview returns to Products

- **Actual:** Cancel on step two (overview) goes to `/inventory.html`. Cancel on step one goes to the cart.
- **Suggestion:** Return to the cart, or add separate "Edit cart" and "Edit details" links.
- **Reason:** Users may want to correct their order. The two Cancel buttons also behave differently.
- **Question:** Is this intended?

### Bug: Cart leaks to another user in the same browser

- **Actual:** After one user logs out, the next user in the same browser sees their cart items.
- **Suggestion:** Save the cart per user, or clear it when a different user logs in.
- **Reason:** On a shared computer, users can see and order items that someone else chose.
- **Question:** Is the cart meant to be tied to the browser or to the user?

### Bug: Checkout is possible with an empty cart

- **Actual:** Clicking Checkout on an empty cart opens checkout step one.
- **Suggestion:** Disable the button, or show a message such as "Your cart is empty".
- **Reason:** An order without items makes no sense.
- **Question:** Should the button be disabled or hidden, or should it show an error?