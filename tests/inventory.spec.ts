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
        await expect(inventoryPage.itemNames).toHaveCount(6);
        // Verify the item Names are sorted in descending order by making a sorted copy and expect toEqual the original list
        const itemNamesArray = await inventoryPage.itemNames.allTextContents();
        const sortedItemNamesArray = [...itemNamesArray].sort((a, b) => b.localeCompare(a));
        expect(itemNamesArray).toEqual(sortedItemNamesArray);
    });

    test('sorts by name A to Z', async () => {
        // Select first 'za' and then select 'az' in the sort dropdown and Read all item names
        await inventoryPage.sortBy('za');
        await inventoryPage.sortBy('az');
        await expect(inventoryPage.itemNames).toHaveCount(6);
        // Verify the item Names are sorted in ascending order by making a sorted copy and expect toEqual the original list
        const itemNamesArray = await inventoryPage.itemNames.allTextContents();
        const sortedItemNamesArray = [...itemNamesArray].sort((a, b) => a.localeCompare(b));
        expect(itemNamesArray).toEqual(sortedItemNamesArray);
    });

    test('sorts by price low to high', async () => {
        // Select 'lohi' in the sort dropdown and Read all item prices
        await inventoryPage.sortBy('lohi');
        await expect(inventoryPage.itemPrices).toHaveCount(6);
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
        await expect(inventoryPage.itemPrices).toHaveCount(6);
        const itemPricesArray = await inventoryPage.itemPrices.allTextContents();
        // Convert the price strings to numbers for comparison
        const itemPricesNumbers = itemPricesArray.map(price => parseFloat(price.replace('$', '')));
        // Verify the item Prices are sorted in descending order by making a sorted copy and expect toEqual the original list
        const sortedItemPricesNumbers = [...itemPricesNumbers].sort((a, b) => b - a);
        expect(itemPricesNumbers).toEqual(sortedItemPricesNumbers);
    });

    test("prices are shown in the correct format in the inventory", async () => {
    // Check first if itemPrices contains the items since allTextContents() doesn't wait. 
    // If the list is empty, the test would still pass
    await expect(inventoryPage.itemPrices).toHaveCount(6);
    const prices: string[] = await inventoryPage.itemPrices.allTextContents();
    for (const price of prices) {
      expect(price).toMatch(/^\$\d+\.\d{2}$/); // Matches format like $19.99
    }
    });

    test("adding Inventory item to cart changes `Add to cart` to `Remove`", async () => {
        const itemIndexes= [ 0, 1, 4, 5 ]; // Indexes of the item to add to cart
        for (const itemIndex of itemIndexes) {
            const itemCard = inventoryPage.itemByIndex(itemIndex);
            const itemAddButton = itemCard.getByRole("button", { name: "Add to cart" });
            const itemRemoveButton  = itemCard.getByRole("button", { name: "Remove" });
            await expect(itemAddButton).toBeVisible();
            await expect(itemRemoveButton).not.toBeVisible();
            await itemAddButton.click();

            // After adding to cart, the button should change to "Remove"
            await expect(itemRemoveButton).toBeVisible();
            await expect(itemAddButton).not.toBeVisible();
        }
        await expect(inventoryPage.removeButtons).toHaveCount(itemIndexes.length)

    });

    test("removing cart item in the Inventory page changes `Remove` back to `Add to cart`", async () => {
        const itemIndexes= [ 2, 3 ]; // Indexes of the item to add to cart
        for (const itemIndex of itemIndexes) {
            const itemCard = inventoryPage.itemByIndex(itemIndex);
            const itemAddButton = itemCard.getByRole("button", { name: "Add to cart" });
            const itemRemoveButton  = itemCard.getByRole("button", { name: "Remove" });
            await itemAddButton.click();
            // After adding to cart, the button should change to "Remove"
            await expect(itemRemoveButton).toBeVisible();

            // For the final iteration, remove the last item that was added. Its button should change back to "Add to Cart"
            if ( itemIndex === itemIndexes.at(-1) ) {
                await expect(inventoryPage.removeButtons).toHaveCount(itemIndexes.length);
                await itemRemoveButton.click();
                await expect(itemRemoveButton).not.toBeVisible();
                await expect(itemAddButton).toBeVisible();
            }
           
        }
        // All the other Remove button for the items added to card should be retained
        await expect(inventoryPage.removeButtons).toHaveCount(itemIndexes.length - 1);
    });

});