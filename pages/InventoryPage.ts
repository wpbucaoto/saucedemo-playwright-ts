import { type Page, type Locator } from '@playwright/test';

export class InventoryPage {
    readonly page: Page;
    readonly sortDropdown: Locator;
    readonly itemNames: Locator;

    constructor(page: Page) {
        this.page = page;
        this.sortDropdown = page.getByTestId('product-sort-container');
        this.itemNames = page.getByTestId('inventory-item-name');
    }

    async sortBy(option: 'az' | 'za' | 'lohi' | 'hilo') {
        await this.sortDropdown.selectOption(option);
    }

}