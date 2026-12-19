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

  test("standard user is redirected to inventory page", async ({ page }) => {
    // Fill in the username and password fields with standard_user credentials.
    await loginPage.login(users.STANDARD_USER.username, users.STANDARD_USER.password);    
    // Expect the user to be redirected to the inventory page after successful login.
    await expect(page).toHaveURL(/inventory\.html/);
  });

  test("locked out user sees error", async ({ page }) => {
    // Fill in the username and password fields with locked out credentials.
    await loginPage.login(users.LOCKED_OUT_USER.username, users.LOCKED_OUT_USER.password);
    // Expect an error message to be visible for locked out user and to contain a meaningful message.
    const errorMessage = page.getByTestId("error");
    await expect(errorMessage).toBeVisible();
    await expect(errorMessage).toHaveText(
      /Epic sadface: Sorry, this user has been locked out\./,
    );
  });

  for (const logindata of invalidLogins) {
    test(`shows error for ${logindata.case}`, async ({ page }) => {
      await loginPage.login(logindata.username, logindata.password);
      const errorMessage = page.getByTestId("error");
      await expect(errorMessage).toBeVisible();
      await expect(errorMessage).toHaveText(logindata.expectedErrorMessage);
    });
  }
});
