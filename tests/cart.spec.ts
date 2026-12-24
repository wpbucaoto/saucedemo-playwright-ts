import { test, expect, type Page } from "@playwright/test";
import { users } from "../test-data/users";
import { LoginPage } from "../pages/LoginPage";
import { InventoryPage } from "../pages/InventoryPage";
import { CartPage } from "../pages/CartPage";

test.describe("Cart Functionality", () => {
  let loginPage: LoginPage;
  let inventoryPage: InventoryPage;
  let cartPage: CartPage;

  async function addTwoItemsAndOpenCart() {
    const firstItemName = await inventoryPage.addItemToCart(0);
    await expect(inventoryPage.header.shoppingCartBadge).toHaveText("1");
    const secondItemName = await inventoryPage.addItemToCart(1);
    await expect(inventoryPage.header.shoppingCartBadge).toHaveText("2");

    await inventoryPage.header.gotoCart();
    return [firstItemName, secondItemName];
  }

  async function verifyCart(page: Page, expectedItemNames: string[]) {
    await expect(page).toHaveURL(/cart\.html/);
    await expect(cartPage.header.shoppingCartBadge).toHaveText(expectedItemNames.length.toString());
    await expect(cartPage.cartItemNames).toHaveText(expectedItemNames);
  }

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(
      users.STANDARD_USER.username,
      users.STANDARD_USER.password,
    );
    await expect(page).toHaveURL(/inventory\.html/);

    inventoryPage = new InventoryPage(page);
    cartPage = new CartPage(page);
    // Ensure cart badge is empty at the start of each test
    await expect(inventoryPage.header.shoppingCartBadge).toHaveCount(0);
  });

  test("added items appear in the cart", { tag: '@mobile' }, async ({ page }) => {
    const addedItems = await addTwoItemsAndOpenCart();
    await verifyCart(page, addedItems);
  });

  test("removing items on the cart updates the Cart", { tag: '@mobile' }, async ({ page }) => {
    const firstItemName = await inventoryPage.addItemToCart(0);
    await expect(inventoryPage.header.shoppingCartBadge).toHaveText("1");
    const secondItemName = await inventoryPage.addItemToCart(1);
    await expect(inventoryPage.header.shoppingCartBadge).toHaveText("2");
    await inventoryPage.removeItemFromCart(0);
    await expect(inventoryPage.header.shoppingCartBadge).toHaveText("1");

    await inventoryPage.header.gotoCart();
    await expect(page).toHaveURL(/cart\.html/);
    await expect(cartPage.header.shoppingCartBadge).toHaveText("1");
    await expect(cartPage.cartItemNames).toHaveText([secondItemName]);
  });

  test("removing all items on the Cart page empties the cart", async ({ page }) => {
    await inventoryPage.addItemToCart(2);
    await inventoryPage.addItemToCart(3);
    await expect(inventoryPage.header.shoppingCartBadge).toHaveText("2");
    await inventoryPage.header.gotoCart();
    await expect(page).toHaveURL(/cart\.html/);
    await cartPage.removeFirstItemFromCart();
    await cartPage.removeFirstItemFromCart();
    // Cart should be empty after removing all items
    await expect(cartPage.cartItemNames).toHaveCount(0);
    await expect(cartPage.header.shoppingCartBadge).toHaveCount(0);
  });

  test("continue shopping button brings user to Inventory page and does not clear cart", async ({ page }) => {
    const addedItems = await addTwoItemsAndOpenCart();
    await verifyCart(page, addedItems);
    await cartPage.continueShoppingButton.click();
    await inventoryPage.header.gotoCart();
    // Cart should still has the added items after returning to/from inventory
    await verifyCart(page, addedItems); 
  });

  test("prices are shown in the correct format in the cart", async () => {
    await addTwoItemsAndOpenCart();
    // Check first if itemPrices contains the items since allTextContents() doesn't wait. 
    // If the list is empty, the test would still pass
    await expect(cartPage.cartItemPrices).toHaveCount(2);
    const cartPrices: string[] = await cartPage.cartItemPrices.allTextContents();
    for (const price of cartPrices) {
      expect(price).toMatch(/^\$\d+\.\d{2}$/); // Matches format like $19.99
    }
  });

  test("price and name is consistent between Inventory and Cart pages", async () => {
    const itemIndexes = [0, 1, 2, 3, 4, 5];
    const expectedPrices: string[] = [];
    const expectedNames: string[] = [];
    for (const index of itemIndexes) {
      const name = await inventoryPage.addItemToCart(index);
      const price = await inventoryPage.getItemPrice(index);
      expectedNames.push(name);
      expectedPrices.push(price);
    }
    await inventoryPage.header.gotoCart();
    await expect(cartPage.cartItemPrices).toHaveText(expectedPrices);
    await expect(cartPage.cartItemNames).toHaveText(expectedNames);
  });

  test("cart keeps items after reload", async ({ page }) => {
    const addedItems = await addTwoItemsAndOpenCart();
    await verifyCart(page, addedItems);
    await page.reload();
    await verifyCart(page, addedItems);
  });

  test("cart keeps items after logout and login", { tag: '@mobile' }, async ({ page }) => {
    const addedItems = await addTwoItemsAndOpenCart();
    await verifyCart(page, addedItems);
    await cartPage.header.logout();
    await expect(loginPage.loginButton).toBeVisible();
    await loginPage.login(users.STANDARD_USER.username, users.STANDARD_USER.password);    
    await expect(page).toHaveURL(/inventory\.html/);
    await inventoryPage.header.gotoCart();
    await verifyCart(page, addedItems);
  });

  test("removed item stays removed after reload", async ({page}) => {
    const [firstItemName, secondItemName] = await addTwoItemsAndOpenCart();
    await verifyCart(page,[firstItemName, secondItemName]);
    await cartPage.removeFirstItemFromCart();
    await verifyCart(page,[secondItemName]);
    await page.reload();
    await verifyCart(page,[secondItemName]);
  })

  test("cart keeps items after session cookie is cleared", { tag: '@mobile' }, async ({page}) => {
    const addedItems = await addTwoItemsAndOpenCart();
    await verifyCart(page, addedItems);
    await page.context().clearCookies({ name: "session-username" });    
    await page.reload();
    // clearing cookies should logout current user, but keeps the item in cart for next login
    await expect(loginPage.loginButton).toBeVisible();
  
    await loginPage.login(users.STANDARD_USER.username, users.STANDARD_USER.password);    
    await expect(page).toHaveURL(/inventory\.html/);
    await inventoryPage.header.gotoCart();
    await verifyCart(page, addedItems);
  })

  test("cart does not leak to another user in the same browser", async ({ page }) => {
    const addedItems = await addTwoItemsAndOpenCart();
    await verifyCart(page, addedItems);
    await cartPage.header.logout();
    await expect(loginPage.loginButton).toBeVisible();
    await loginPage.login(users.PROBLEM_USER.username, users.PROBLEM_USER.password);    
    await expect(page).toHaveURL(/inventory\.html/);
    await inventoryPage.header.gotoCart();
    await expect(cartPage.checkoutButton).toBeVisible();
    test.fail(); // known bug, see README
    await expect(cartPage.cartItems).toHaveCount(0);
  });
});

test.describe("Checkout with empty cart", () => {

    let loginPage: LoginPage;
    let inventoryPage: InventoryPage;
    let cartPage: CartPage;
    test("user is not allowed to checkout an empty cart", async ({ page }) => {

      loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.login(
        users.STANDARD_USER.username,
        users.STANDARD_USER.password,
      );
      await expect(page).toHaveURL(/inventory\.html/);
      inventoryPage = new InventoryPage(page);
      await inventoryPage.header.gotoCart();
      await expect(page).toHaveURL(/cart\.html/);

      cartPage = new CartPage(page)
      await expect(cartPage.checkoutButton).toBeVisible();
      await expect(cartPage.cartItems).toHaveCount(0);
      await cartPage.checkoutButton.click();

      test.fail(); // known bug, see README
      await expect(page).toHaveURL(/cart\.html/);

  });
});
