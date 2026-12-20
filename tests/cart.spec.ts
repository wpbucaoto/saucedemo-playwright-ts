import { test, expect } from '@playwright/test';
import { users } from '../test-data/users';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

test.describe('Cart Functionality', () => {
  let loginPage: LoginPage;
  let inventoryPage: InventoryPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(users.STANDARD_USER.username, users.STANDARD_USER.password);
    await expect(page).toHaveURL(/inventory\.html/);

    inventoryPage = new InventoryPage(page);
    // Ensure cart badge is empty at the start of each test
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
 });

    test('add items to the cart and see it in the cart', async ({ page }) => {
       const item1 = inventoryPage.inventoryItem.first();
       const itemNameFirst = await item1.getByTestId('inventory-item-name').innerText();
       await item1.getByRole('button', { name: 'Add to cart' }).click();
       await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
       const item2 = inventoryPage.inventoryItem.nth(1);
       const itemNameSecond = await item2.getByTestId('inventory-item-name').innerText();
       await item2.getByRole('button', { name: 'Add to cart' }).click();
       await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');
       
       await page.getByTestId('shopping-cart-link').click();
       await expect(page).toHaveURL(/cart\.html/);
       await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');
       const cartItemNames = await page.getByTestId('inventory-item-name').allTextContents();
       expect(cartItemNames).toContain(itemNameFirst);
       expect(cartItemNames).toContain(itemNameSecond);
    });

    test('add items to the cart, remove one and expect the changes in the cart', async ({ page }) => {
       const item1 = inventoryPage.inventoryItem.first();
       const itemNameFirst = await item1.getByTestId('inventory-item-name').innerText();
       await item1.getByRole('button', { name: 'Add to cart' }).click();
       await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
       const item2 = inventoryPage.inventoryItem.nth(1);
       const itemNameSecond = await item2.getByTestId('inventory-item-name').innerText();
       await item2.getByRole('button', { name: 'Add to cart' }).click();
       await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');
       await item1.getByRole('button', { name: 'Remove' }).click();
       await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
       
       await page.getByTestId('shopping-cart-link').click();
       await expect(page).toHaveURL(/cart\.html/);
       await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
       const cartItemNames = await page.getByTestId('inventory-item-name').allTextContents();
       expect(cartItemNames).not.toContain(itemNameFirst);
       expect(cartItemNames).toContain(itemNameSecond);
    });
});
    