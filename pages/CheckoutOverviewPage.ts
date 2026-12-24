import { type Page, type Locator } from '@playwright/test'

export class CheckoutOverviewPage {
    readonly page: Page;
    readonly cancelButton: Locator;
    readonly finishButton: Locator;
    readonly itemNames: Locator;
    readonly itemPrices: Locator;
    readonly itemTotal: Locator;
    readonly itemTotalWithTax: Locator;
    readonly tax: Locator;

    constructor(page: Page){
        this.page = page;
        this.cancelButton = page.getByTestId('cancel');
        this.finishButton = page.getByTestId('finish');
        this.itemNames = page.getByTestId('inventory-item-name');
        this.itemPrices = page.getByTestId('inventory-item-price');
        this.itemTotal = page.getByTestId('subtotal-label');
        this.itemTotalWithTax = page.getByTestId('total-label');
        this.tax = page.getByTestId('tax-label');
    }
}