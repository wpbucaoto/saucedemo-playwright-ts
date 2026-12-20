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
    this.cartItems = page.getByTestId("cart-item");
    this.cartItemNames = page.getByTestId("inventory-item-name");
    this.cartItemPrices = page.getByTestId("inventory-item-price");
    this.checkoutButton = page.getByTestId("checkout-button");
    this.continueShoppingButton = page.getByTestId("continue-shopping-button");
    this.header = new Header(page);
    this.removeButtons = page.getByTestId("remove-button");
  }

  async goto() {
    await this.page.goto("/cart.html");
  }
}
