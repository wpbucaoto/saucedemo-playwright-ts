import { type Page, type Locator } from "@playwright/test";
import { Header } from "./Header";

export class InventoryPage {
  readonly page: Page;
  readonly addToCartButtons: Locator;
  readonly header: Header;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly inventoryItem: Locator;
  readonly sortDropdown: Locator;

  constructor(page: Page) {
    this.page = page;
    this.header = new Header(page);
    this.sortDropdown = page.getByTestId("product-sort-container");
    this.itemNames = page.getByTestId("inventory-item-name");
    this.itemPrices = page.getByTestId("inventory-item-price");
    this.inventoryItem = page.getByTestId("inventory-item");
    this.addToCartButtons = page.getByTestId("add-to-cart-button");
  }

  async sortBy(option: "az" | "za" | "lohi" | "hilo") {
    await this.sortDropdown.selectOption(option);
  }
}
