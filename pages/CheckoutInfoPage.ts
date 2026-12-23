import { type Page, type Locator } from '@playwright/test'

export class CheckoutInfoPage {
    readonly page: Page
    readonly firstNameInput: Locator;
    readonly lastNameInput: Locator;
    readonly postalCodeInput: Locator;
    readonly continueButton: Locator;
    readonly errorMessage: Locator;
    readonly cancelButton: Locator;

    constructor(page: Page){
        this.page = page;
        this.firstNameInput = page.getByTestId('firstName');
        this.lastNameInput = page.getByTestId('lastName');
        this.postalCodeInput = page.getByTestId('postalCode');
        this.continueButton = page.getByTestId('continue');
        this.errorMessage = page.getByTestId('error');
        this.cancelButton = page.getByTestId('cancel');
    }

    async fillCustomerInfo(firstName: string, lastName: string, postalCode: string){
        await this.firstNameInput.fill(firstName);
        await this.lastNameInput.fill(lastName);
        await this.postalCodeInput.fill(postalCode);
    }
}
