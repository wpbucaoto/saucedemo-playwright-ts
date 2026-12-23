import { type Page, type Locator } from 'playwright';
import { Header } from './Header';

export class CheckoutSuccessPage {
    readonly page: Page;
    readonly homeButton: Locator;
    readonly generatepdfButton: Locator;
    readonly pageTitle: Locator;
    readonly completeHeader: Locator;
    readonly header: Header;

    constructor(page: Page){
        this.page = page;
        this.homeButton = page.getByTestId('back-to-products');
        this.generatepdfButton = page.getByTestId('generate-pdf-order');
        this.pageTitle = page.getByTestId('title');
        this.completeHeader = page.getByTestId('complete-header');
        this.header = new Header(page);
    }
}