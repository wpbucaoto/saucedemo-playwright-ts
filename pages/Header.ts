import { type Page, type Locator } from '@playwright/test';

export class Header {
    readonly page: Page;
    readonly shoppingCartBadge: Locator;
    readonly shoppingCartLink: Locator;

    constructor(page: Page) {
        this.page = page;
        this.shoppingCartBadge = page.getByTestId('shopping-cart-badge');
        this.shoppingCartLink = page.getByTestId('shopping-cart-link');
    }

    async gotoCart() {
        await this.shoppingCartLink.click();
        await this.page.waitForURL(/cart\.html/);
    }
}