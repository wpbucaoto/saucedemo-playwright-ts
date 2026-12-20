import { test, expect } from "@playwright/test";
import { users } from "../test-data/users";
import { LoginPage } from "../pages/LoginPage";
import { InventoryPage } from "../pages/InventoryPage";
import { CartPage } from "../pages/CartPage";

test.describe("Cart Functionality", () => {
  let loginPage: LoginPage;
  let inventoryPage: InventoryPage;
  let cartPage: CartPage;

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

  test("add items to the cart and see it in the cart", async ({ page }) => {
    const firstItemName = await inventoryPage.addItemToCart(0);
    await expect(inventoryPage.header.shoppingCartBadge).toHaveText("1");
    const secondItemName = await inventoryPage.addItemToCart(1);
    await expect(inventoryPage.header.shoppingCartBadge).toHaveText("2");

    await inventoryPage.header.gotoCart();
    await expect(page).toHaveURL(/cart\.html/);
    await expect(cartPage.header.shoppingCartBadge).toHaveText("2");
    await expect(cartPage.cartItemNames).toHaveText([firstItemName, secondItemName]);
  });

  test("add items to the cart, remove one and expect the changes in the cart", async ({
    page,
  }) => {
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
});
