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
    const firstItem = inventoryPage.inventoryItem.first();
    const firstItemName = await firstItem
      .getByTestId("inventory-item-name")
      .innerText();
    await firstItem.getByRole("button", { name: "Add to cart" }).click();
    await expect(inventoryPage.header.shoppingCartBadge).toHaveText("1");
    const secondItem = inventoryPage.inventoryItem.nth(1);
    const secondItemName = await secondItem
      .getByTestId("inventory-item-name")
      .innerText();
    await secondItem.getByRole("button", { name: "Add to cart" }).click();
    await expect(inventoryPage.header.shoppingCartBadge).toHaveText("2");

    await inventoryPage.header.shoppingCartLink.click();
    await expect(page).toHaveURL(/cart\.html/);
    await expect(cartPage.header.shoppingCartBadge).toHaveText("2");
    await expect(cartPage.cartItemNames).toHaveText([firstItemName, secondItemName]);
  });

  test("add items to the cart, remove one and expect the changes in the cart", async ({
    page,
  }) => {
    const firstItem = inventoryPage.inventoryItem.first();
    const firstItemName = await firstItem
      .getByTestId("inventory-item-name")
      .innerText();
    await firstItem.getByRole("button", { name: "Add to cart" }).click();
    await expect(inventoryPage.header.shoppingCartBadge).toHaveText("1");
    const secondItem = inventoryPage.inventoryItem.nth(1);
    const secondItemName = await secondItem
      .getByTestId("inventory-item-name")
      .innerText();
    await secondItem.getByRole("button", { name: "Add to cart" }).click();
    await expect(inventoryPage.header.shoppingCartBadge).toHaveText("2");
    await firstItem.getByRole("button", { name: "Remove" }).click();
    await expect(inventoryPage.header.shoppingCartBadge).toHaveText("1");

    await inventoryPage.header.shoppingCartLink.click();
    await expect(page).toHaveURL(/cart\.html/);
    await expect(cartPage.header.shoppingCartBadge).toHaveText("1");
    await expect(cartPage.cartItemNames).toHaveText([secondItemName]);
  });
});
