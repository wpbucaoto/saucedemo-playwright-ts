import { test, expect } from '@playwright/test'
import { users } from "../test-data/users";
import { LoginPage } from "../pages/LoginPage";

const protectedPaths = [
    '/inventory.html',
    '/cart.html',
    '/checkout-step-one.html',
    '/checkout-step-two.html',
    '/checkout-complete.html',
];

test.describe("Access Control", () => {
    test.use({ storageState: { cookies: [], origins: [] } });
    for (const path of protectedPaths){
        test(`${path} requires login`, async({ page }) => {
            // make the logged out user false and see if the website reports the issue
            const loginPage = new LoginPage(page)
            await loginPage.goto();
            await loginPage.login(users.STANDARD_USER.username, users.STANDARD_USER.password);    
            await expect(page).toHaveURL(/inventory\.html/);

            await page.goto(path);

            await expect(page).toHaveURL('/');
            await expect(page.getByTestId('error')).toBeVisible();
            await expect(page.getByTestId('error')).toContainText(`You can only access '${path}' when you are logged in`);
        });
    }
});
