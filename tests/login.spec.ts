import { test, expect } from '@playwright/test';

test("Login with valid credentials", async ({ page }) => {
  await page.goto("/");
  // Expect the page title to contain 'Swag Labs'.
  await expect(page).toHaveTitle(/Swag Labs/);

});