import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { users } from '../test-data/users';

test.describe("Inventory Page", () => {
    let inventoryPage: InventoryPage;

    test.beforeEach(async ({ page }) => {
        let loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.login(users.STANDARD_USER.username, users.STANDARD_USER.password);
        await expect(page).toHaveURL(/inventory\.html/);

        inventoryPage = new InventoryPage(page);
    });

    test('sorts by name Z to A', async () => {
        // Select 'za' in the sort dropdown and Read all item names
        await inventoryPage.sortBy('za');
        // Verify the item Names are sorted in descending order by making a sorted copy and expect toEqual the original list
        const itemNamesArray = await inventoryPage.itemNames.allTextContents();
        const sortedItemNamesArray = [...itemNamesArray].sort((a, b) => b.localeCompare(a));
        expect(itemNamesArray).toEqual(sortedItemNamesArray);
    });

    test('sorts by name A to Z', async () => {
        // Select first 'za' and then select 'az' in the sort dropdown and Read all item names
        await inventoryPage.sortBy('za');
        await inventoryPage.sortBy('az');
        // Verify the item Names are sorted in ascending order by making a sorted copy and expect toEqual the original list
        const itemNamesArray = await inventoryPage.itemNames.allTextContents();
        const sortedItemNamesArray = [...itemNamesArray].sort((a, b) => a.localeCompare(b));
        expect(itemNamesArray).toEqual(sortedItemNamesArray);
    });

    test('sorts by price low to high', async () => {
        // Select 'lohi' in the sort dropdown and Read all item prices
        await inventoryPage.sortBy('lohi');
        const itemPricesArray = await inventoryPage.itemPrices.allTextContents();
        // Convert the price strings to numbers for comparison
        const itemPricesNumbers = itemPricesArray.map(price => parseFloat(price.replace('$', '')));
        // Verify the item Prices are sorted in ascending order by making a sorted copy and expect toEqual the original list
        const sortedItemPricesNumbers = [...itemPricesNumbers].sort((a, b) => a - b);
        expect(itemPricesNumbers).toEqual(sortedItemPricesNumbers);
    });

    test('sorts by price high to low', async () => {
        // Select 'hilo' in the sort dropdown and Read all item prices
        await inventoryPage.sortBy('hilo');
        const itemPricesArray = await inventoryPage.itemPrices.allTextContents();
        // Convert the price strings to numbers for comparison
        const itemPricesNumbers = itemPricesArray.map(price => parseFloat(price.replace('$', '')));
        // Verify the item Prices are sorted in descending order by making a sorted copy and expect toEqual the original list
        const sortedItemPricesNumbers = [...itemPricesNumbers].sort((a, b) => b - a);
        expect(itemPricesNumbers).toEqual(sortedItemPricesNumbers);
    });

    test("prices are shown in the correct format in the inventory", async ({ page }) => {
    const prices: string[] = await inventoryPage.itemPrices.allTextContents();
    for (const price of prices) {
      expect(price).toMatch(/^\$\d+\.\d{2}$/); // Matches format like $19.99
    }
  });

})