import { test, expect } from '@playwright/test';

test("Login with valid credentials", async ({ page }) => {
  await page.goto("/");
  // Expect the page title to contain 'Swag Labs'.
  await expect(page).toHaveTitle(/Swag Labs/);

  // Fill in the username and password fields with standard_user credentials.
  await page.getByTestId("username").fill("standard_user");
  await page.getByTestId("password").fill("secret_sauce");
  await page.getByTestId("login-button").click();
  
  // Expect the user to be redirected to the inventory page after successful login.
  await expect(page).toHaveURL(/.*inventory.html/);

});