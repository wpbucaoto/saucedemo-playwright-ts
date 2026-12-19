import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { users } from '../test-data/users';

test.describe("Inventory Page", () => {

    test.beforeEach(async ({ page }) => {
        let loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.login(users.STANDARD_USER.username, users.STANDARD_USER.password);
        await expect(page).toHaveURL(/inventory\.html/);
    });

    test('sorts by name Z to A', async ({ page }) => {
        // Select 'za' in the sort dropdown and Read all item names
        await page.getByTestId('product-sort-container').selectOption('za');
        const itemNames = page.getByTestId('inventory-item-name');
        // Verify the item Names are sorted in descending order by making a sorted copy and expect toEqual the original list
        const itemNamesArray = await itemNames.allTextContents();
        const sortedItemNamesArray = [...itemNamesArray].sort((a, b) => b.localeCompare(a));
        expect(itemNamesArray).toEqual(sortedItemNamesArray);
    });

    test('sorts by name A to Z', async ({ page }) => {
        // Select first 'za' and then select 'az' in the sort dropdown and Read all item names
        await page.getByTestId('product-sort-container').selectOption('za');
        await page.getByTestId('product-sort-container').selectOption('az');
        const itemNames = page.getByTestId('inventory-item-name');
        // Verify the item Names are sorted in ascending order by making a sorted copy and expect toEqual the original list
        const itemNamesArray = await itemNames.allTextContents();
        const sortedItemNamesArray = [...itemNamesArray].sort((a, b) => a.localeCompare(b));
        expect(itemNamesArray).toEqual(sortedItemNamesArray);
    });
})