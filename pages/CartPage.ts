import { type Page, type Locator } from "@playwright/test";
import { Header } from "./Header";

export class CartPage {
  readonly page: Page;
  readonly cartItems: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;
  readonly cartItemNames: Locator;
  readonly cartItemPrices: Locator;
  readonly header: Header;
  readonly removeButtons: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cartItems = page.getByTestId("inventory-item");
    this.cartItemNames = page.getByTestId("inventory-item-name");
    this.cartItemPrices = page.getByTestId("inventory-item-price");
    this.checkoutButton = page.getByTestId("checkout-button");
    this.continueShoppingButton = page.getByTestId("continue-shopping");
    this.header = new Header(page);
    this.removeButtons = page.getByTestId("remove-button");
  }

  async goto() {
    await this.page.goto("/cart.html");
  }

  async removeFirstItemFromCart() {
    await this.cartItems.first().getByRole("button", { name: "Remove" }).click();
  }

  async removeItemFromCartWithIndex(itemIndex: number) {
    const item = this.cartItems.nth(itemIndex);
    await item.getByRole("button", { name: "Remove" }).click();
  }

}
