import { type Page, type Locator } from "@playwright/test";
import { Header } from "./Header";

export class InventoryPage {
  readonly page: Page;
  readonly addToCartButtons: Locator;
  readonly header: Header;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly inventoryItem: Locator;
  readonly removeButtons: Locator;
  readonly sortDropdown: Locator;

  constructor(page: Page) {
    this.page = page;
    this.header = new Header(page);
    this.sortDropdown = page.getByTestId("product-sort-container");
    this.itemNames = page.getByTestId("inventory-item-name");
    this.itemPrices = page.getByTestId("inventory-item-price");
    this.inventoryItem = page.getByTestId("inventory-item");
    this.addToCartButtons = page.getByRole("button", { name: "Add to cart" });
    this.removeButtons = page.getByRole("button", { name: "Remove" });
  }

  itemByIndex(itemIndex: number): Locator {
    return this.inventoryItem.nth(itemIndex);
  }

  async addItemToCart(itemIndex: number): Promise<string> {
    const item = this.inventoryItem.nth(itemIndex);
    const itemName = await item.getByTestId("inventory-item-name").innerText();
    await item.getByRole("button", { name: "Add to cart" }).click();
    return itemName;
  }

  async removeItemFromCart(itemIndex: number): Promise<void> {
    const item = this.inventoryItem.nth(itemIndex);
    await item.getByRole("button", { name: "Remove" }).click();
  }

  async sortBy(option: "az" | "za" | "lohi" | "hilo") {
    await this.sortDropdown.selectOption(option);
  }

  async getItemPrice(itemIndex: number): Promise<string> {
    const item = this.inventoryItem.nth(itemIndex);
    return await item.getByTestId("inventory-item-price").innerText();
  }
}
