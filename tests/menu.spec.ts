import { test, expect } from '@playwright/test';
import { users } from '../test-data/users';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

test.describe("Menu", () => {
    let loginPage: LoginPage;
    let inventoryPage: InventoryPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.login(users.STANDARD_USER.username, users.STANDARD_USER.password);
        await expect(page).toHaveURL('/inventory.html');
        inventoryPage = new InventoryPage(page);
    });

    test("About leads to the Sauce Labs website", async ({ page }) => {
        await inventoryPage.header.menuButton.click();
        await inventoryPage.header.aboutLink.click();
        await expect(page).toHaveURL('https://saucelabs.com/');
    });
});
