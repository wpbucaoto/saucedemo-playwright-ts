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


test("Login with locked out credentials", async ({ page }) => {
  await page.goto("/");
  // Expect the page title to contain 'Swag Labs'.
  await expect(page).toHaveTitle(/Swag Labs/);

  // Fill in the username and password fields with locked out credentials.
  await page.getByTestId("username").fill("locked_out_user");
  await page.getByTestId("password").fill("secret_sauce");
  await page.getByTestId("login-button").click();

  // Expect an error message to be visible for locked out user and to contain a meaningful message.
  const errorMessage = await page.getByTestId("error");
  await expect(errorMessage).toBeVisible();
  await expect(errorMessage).toHaveText(
    /Epic sadface: Sorry, this user has been locked out./,
  );
});