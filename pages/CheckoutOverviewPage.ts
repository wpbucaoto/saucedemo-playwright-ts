import { type Page, type Locator } from '@playwright/test'

export class CheckoutOverviewPage {
    readonly page: Page;
    readonly cancelButton: Locator;
    readonly finishButton: Locator;
    readonly itemNames: Locator;

    constructor(page: Page){
        this.page = page;
        this.cancelButton = page.getByTestId('cancel')
        this.finishButton = page.getByTestId('finish')
        this.itemNames = page.getByTestId('inventor-item-name')
    }
}