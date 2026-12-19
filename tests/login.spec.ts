import { test, expect } from '@playwright/test';
import { invalidLogins } from '../test-data/login-data';

test.describe("Login", () => {

  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    // Expect the page title to contain 'Swag Labs'.
    await expect(page).toHaveTitle(/Swag Labs/);
  });

  test("standard user is redirected to inventory page", async ({ page }) => {
    // Fill in the username and password fields with standard_user credentials.
    await page.getByTestId("username").fill("standard_user");
    await page.getByTestId("password").fill("secret_sauce");
    await page.getByTestId("login-button").click();
    
    // Expect the user to be redirected to the inventory page after successful login.
    await expect(page).toHaveURL(/inventory\.html/);
  });

  test("locked out user sees error", async ({ page }) => {
    // Fill in the username and password fields with locked out credentials.
    await page.getByTestId("username").fill("locked_out_user");
    await page.getByTestId("password").fill("secret_sauce");
    await page.getByTestId("login-button").click();

    // Expect an error message to be visible for locked out user and to contain a meaningful message.
    const errorMessage = page.getByTestId("error");
    await expect(errorMessage).toBeVisible();
    await expect(errorMessage).toHaveText(
      /Epic sadface: Sorry, this user has been locked out\./,
    );
  });

  for (const logindata of invalidLogins) {
    test(`shows error for ${logindata.case}`, async ({ page }) => {
      await page.getByTestId("username").fill(logindata.username);
      await page.getByTestId("password").fill(logindata.password);
      await page.getByTestId("login-button").click();

      const errorMessage = page.getByTestId("error");
      await expect(errorMessage).toBeVisible();
      await expect(errorMessage).toHaveText(logindata.expectedErrorMessage);
    });
  }
});
