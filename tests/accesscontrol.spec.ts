import { test, expect } from '@playwright/test'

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
            await page.goto(path);

            await expect(page).toHaveURL('/');
            await expect(page.getByTestId('error')).toBeVisible();
            await expect(page.getByTestId('error')).toContainText(`You can only access '${path}' when you are logged in`);
        });
    }
});
