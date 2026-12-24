import { test, expect } from '@playwright/test';
import { invalidLogins } from '../test-data/login-data';
import { LoginPage } from '../pages/LoginPage';
import { users, PASSWORD } from '../test-data/users';

test.describe("Login", () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
    // Expect the page title to contain 'Swag Labs'.
    await expect(page).toHaveTitle(/Swag Labs/);
  });

  test("standard user is redirected to Inventory page", { tag: '@mobile' }, async ({ page }) => {
    // Fill in the username and password fields with standard_user credentials.
    await loginPage.login(users.STANDARD_USER.username, users.STANDARD_USER.password);    
    // Expect the user to be redirected to the inventory page after successful login.
    await expect(page).toHaveURL(/inventory\.html/);
  });

  test("locked out user sees error", async () => {
    // Fill in the username and password fields with locked out credentials.
    await loginPage.login(users.LOCKED_OUT_USER.username, users.LOCKED_OUT_USER.password);
    // Expect an error message to be visible for locked out user and to contain a meaningful message.
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toHaveText(
      /Epic sadface: Sorry, this user has been locked out\./,
    );
  });

  test("performance glitch user is redirected to Inventory page despite slow response", async ({ page }) => {
    await loginPage.login(users.PERFORMANCE_GLITCH_USER.username, users.PERFORMANCE_GLITCH_USER.password);
    await expect(page).toHaveURL(/inventory\.html/, { timeout: 10000 }); // Increase timeout for performance glitch user
  });

  for (const logindata of invalidLogins) {
    test(`shows error for ${logindata.case}`, async () => {
      await loginPage.login(logindata.username, logindata.password);
      await expect(loginPage.errorMessage).toBeVisible();
      await expect(loginPage.errorMessage).toHaveText(logindata.expectedErrorMessage);
    });
  }
});
