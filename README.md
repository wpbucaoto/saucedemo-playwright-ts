# SauceDemo Playwright Regression Suite

[Deutsch](README.de.md) | English

[![Playwright Tests](https://github.com/wpbucaoto/saucedemo-playwright-ts/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/wpbucaoto/saucedemo-playwright-ts/actions/workflows/playwright.yml)

Automated regression test suite for [SauceDemo](https://www.saucedemo.com/) built with **Playwright** and **TypeScript**.

## Overview
- **Author:** [Wilson Bucaoto](https://github.com/wpbucaoto)
- **Test Framework:** Playwright (`@playwright/test`)
- **Language:** TypeScript
- **Target Application:** https://www.saucedemo.com/

## Test report
[HTML report of the latest test run](https://wpbucaoto.github.io/saucedemo-playwright-ts/)

## Risks for the shop owner

| Severity | Risk | Effect |
| --- | --- | --- |
| **High** | [The cart leaks to another user](#cart-leaks-to-another-user-in-the-same-browser) | On a shared computer, a user can see and order items that someone else chose |
| **Medium** | [An order can be finished after Reset App State](#order-can-be-finished-after-reset-app-state) | The shop can receive orders that do not match the cart |
| **Medium** | [Checkout is possible with an empty cart](#checkout-is-possible-with-an-empty-cart) | Customers can start an order without items |

Severity is my assessment. A green test run does not mean that there are no bugs.

## Project structure

```text
.
├── .github/workflows/   # CI: runs the tests on GitHub Actions
├── helpers/             # Reusable helper functions
├── pages/               # Page objects: locators and actions
├── test-data/           # Users and input data
├── tests/               # Test specs, grouped by feature: steps and assertions
├── playwright.config.ts # Browsers, emulated mobile devices, base URL, traces
└── tsconfig.json        # TypeScript settings for the type check
```

## Test coverage

| Area | Covered |
| --- | --- |
| **Login** | Successful login, locked-out user, slow user (`performance_glitch_user`), unknown username, wrong password, missing input |
| **Access control** | Protected pages cannot be opened without login |
| **Menu** | About leads to the Sauce Labs website, Logout logs the user out |
| **Inventory** | Sorting by name and price, price format, `Add to cart` / `Remove` toggle |
| **Cart** | Add and remove items, continue shopping, price format, same names and prices as on the Inventory page, cart contents after reload, after logout/login and after the session cookie is cleared |
| **Checkout** | Complete order, missing fields, cancel on both steps, item total equals the sum of item prices, total equals item total plus tax, order PDF download |
| **Mobile** | Main login, cart and checkout tests on two emulated phones: Galaxy A55 (Chromium) and iPhone 17 (WebKit) |

### Not covered

| Area | Reason |
| --- | --- |
| Product detail page | Planned, lower risk than cart and checkout |
| Menu: All Items and Reset App State | Lower risk than cart and checkout. A bug in Reset App State is listed under Known bugs |
| Tax rate | The test checks that the tax is added correctly, not that the rate is right. SauceDemo does not document a rate |
| Content of the order PDF | Only the file name and file size are checked, not the items or the total |
| Real phones | Mobile tests use Playwright's emulation (screen size, touch, user agent), not real devices |
| Accessibility and visual design | Not automated yet. The focus is on how the shop works |


### Design Decisions

- **Locators:** `getByTestId` first, then user-facing locators such as `getByRole`. SauceDemo has stable `data-test` attributes, and `testIdAttribute` in the config points to them.
- **Page objects:** They hold locators and actions. Assertions stay in the tests, so each test shows what it checks.
- **Waiting:** No fixed waits. Assertions such as `toHaveText` retry until the page is ready.
- **Mobile:** Only tests tagged `@mobile` run on the phones. They cover the most important user paths. Checks such as sorting and price format should not depend on the screen size, so they run on desktop only.
- **Unclear behaviour or bug:** If the behaviour is unclear, the test checks what the site does now and the question is noted here. If it is clearly a bug, the test checks the correct behaviour and uses `test.fail()`.
- **Checking the tests:** A test is only useful if it can fail. I broke tests on purpose to see them fail. The branch [`experiment/mutation-check`](https://github.com/wpbucaoto/saucedemo-playwright-ts/tree/experiment/mutation-check) shows this for tests added up to PR #23. For later tests, see the "Testing" section of each pull request.

## Quick start

You need [Node.js](https://nodejs.org/) (LTS version).

```bash
git clone https://github.com/wpbucaoto/saucedemo-playwright-ts.git
cd saucedemo-playwright-ts
npm ci
npx playwright install
npm test
```

### Running Tests

**Note:** npm test runs the test script in package.json, which is playwright test. It does the same as npx playwright test. Options for Playwright go after --.

| Command | What it does |
| --- | --- |
| `npm test` | Run all tests on all configured browsers and emulated phones (headless) |
| `npm test -- --project=chromium` | Run all tests in one browser |
| `npm run test:ui` | Open Playwright's interactive UI mode |
| `npm run report` | Open the HTML report of the last run |
| `npm run typecheck` | Check the TypeScript types |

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

### AI-assisted Testing

I applied **Claude** across the development cycle, from test design to failure analysis, while keeping ownership of the test strategy. It widened the set of options and gave a second review; I set the standards the suite follows, including the locator priority and how behaviour is verified.

| Area | How Claude helped |
| --- | --- |
| **Coding** | Suggested refactorings, reviewed code before merge, and helped debug and explain errors |
| **Testing** | Brainstormed test cases, drafted test code, helped fix flaky tests, and reviewed assertions and coverage |
| **CI/CD** | Explained the GitHub Actions workflow and helped diagnose failed runs |
| **Documentation** | Drafted the README and its German version. I check the content using my own knowledge |

## Known bugs

The first two bugs each have a test that describes the **correct** behaviour and is marked with `test.fail()`. Playwright expects these tests to fail, so the run stays green. When a bug is fixed, its test passes unexpectedly and Playwright reports it as failed. That is the signal to remove `test.fail()`. The third bug was found manually and has no test yet.

### Cart leaks to another user in the same browser

- **Steps:** Log in as `standard_user`, add items, log out, then log in as `problem_user` and open the cart.
- **Expected:** The cart is empty.
- **Actual:** The cart shows the items of the first user.
- **Impact:** On a shared computer, users can see and order items that someone else chose.
- **Question:** Is the cart meant to be tied to the browser or to the user?

### Checkout is possible with an empty cart

- **Steps:** Log in, open the empty cart and click **Checkout**.
- **Expected:** The user cannot start the checkout.
- **Actual:** Checkout step one opens.
- **Impact:** Users can start an order that has no items.
- **Question:** Should the button be disabled or hidden, or should it show an error?

### Order can be finished after Reset App State

- **Steps:** Add items, go to the checkout overview, open the menu, click **Reset App State**, then click **Finish**.
- **Expected:** The order cannot be completed, because the cart is empty.
- **Actual:** The cart is cleared, but the order can still be completed.
- **Impact:** The shop can receive orders that do not match the cart.
- **Question:** Should Reset leave the checkout, or should Finish check the cart again?

## Open questions

### Cancel on the Checkout Overview returns to Products

- **Actual:** Cancel on step one goes to the cart. Cancel on step two (overview) goes to `/inventory.html`.
- **Suggestion:** Return to the cart, or add separate "Edit cart" and "Edit details" links, so users can correct their order.
- **Test:** It is unclear whether this is intended, so the test checks the current behaviour.
