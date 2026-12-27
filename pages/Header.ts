import { type Page, type Locator } from "@playwright/test";

export class Header {
  readonly page: Page;
  readonly shoppingCartBadge: Locator;
  readonly shoppingCartLink: Locator;
  readonly menuButton: Locator;
  readonly logoutButton: Locator;
  readonly aboutLink: Locator;
  readonly resetButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.shoppingCartBadge = page.getByTestId("shopping-cart-badge");
    this.shoppingCartLink = page.getByTestId("shopping-cart-link");
    this.menuButton = page.getByRole("button", { name: "Open Menu" });
    this.logoutButton = page.getByTestId("logout-sidebar-link");
    this.aboutLink = page.getByTestId("about-sidebar-link");
    this.resetButton = page.getByTestId("reset-sidebar-link");
  }

  async gotoCart() {
    await this.shoppingCartLink.click();
    await this.page.waitForURL(/cart\.html/);
  }

  async logout() {
    await this.menuButton.click();
    await this.logoutButton.click();
  }
}