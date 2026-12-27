import { test, expect } from '@playwright/test';
import { statSync } from 'fs';
import { users } from '../test-data/users';
import { validCustomer, missingFieldCases } from '../test-data/checkout';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutInfoPage } from '../pages/CheckoutInfoPage';
import { CheckoutOverviewPage } from '../pages/CheckoutOverviewPage';
import { CheckoutSuccessPage } from '../pages/CheckoutSuccessPage';
import { parsePrice, sumPrices } from '../helpers/price';

test.describe("Checkout", () => {
    let loginPage: LoginPage;
    let inventoryPage: InventoryPage;
    let cartPage: CartPage;
    let checkoutInfoPage: CheckoutInfoPage;
    let checkoutOverviewPage: CheckoutOverviewPage;
    let checkoutSuccessPage: CheckoutSuccessPage;
    let expectedNames: string[];
    let expectedPrices: string[];

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.login(
            users.STANDARD_USER.username,
            users.STANDARD_USER.password,
        );
        await expect(page).toHaveURL('/inventory.html')

        inventoryPage = new InventoryPage(page);
        // remember what the customer picked, to compare it with the checkout overview
        expectedNames = [];
        expectedPrices = [];
        for (const index of [0, 1]) {
            expectedPrices.push(await inventoryPage.getItemPrice(index));
            expectedNames.push(await inventoryPage.addItemToCart(index));
        }
        await inventoryPage.header.gotoCart();
        await expect(page).toHaveURL('/cart.html');
        
        cartPage = new CartPage(page);
        await cartPage.checkoutButton.click();

        await expect(page).toHaveURL('/checkout-step-one.html');
        checkoutInfoPage = new CheckoutInfoPage(page);

    });

    test("user can complete an order via checkout", { tag: '@mobile' }, async({ page }) => {
        await checkoutInfoPage.fillCustomerInfo(validCustomer.firstName, validCustomer.lastName, validCustomer.zipCode);
        await checkoutInfoPage.continueButton.click();
        await expect(page).toHaveURL('/checkout-step-two.html');

        checkoutOverviewPage = new CheckoutOverviewPage(page);
        await checkoutOverviewPage.finishButton.click();
        await expect(page).toHaveURL('/checkout-complete.html');
        
        checkoutSuccessPage = new CheckoutSuccessPage(page);
        await expect(checkoutSuccessPage.completeHeader).toBeVisible();
        await expect(checkoutSuccessPage.completeHeader).toHaveText(/thank you/i);
        await expect(checkoutSuccessPage.pageTitle).toHaveText(/complete/i);
        await expect(checkoutSuccessPage.header.shoppingCartBadge).toHaveCount(0);
    });

    for (const { missing, customerDetails, expectedErrorMessage } of missingFieldCases) {
        test(`checkout fails when ${missing} is missing`, async ({ page }) => {
            await checkoutInfoPage.fillCustomerInfo(customerDetails.firstName, customerDetails.lastName, customerDetails.zipCode);
            await checkoutInfoPage.continueButton.click();
            await expect(checkoutInfoPage.errorMessage).toContainText(expectedErrorMessage)
            await expect(page).toHaveURL('/checkout-step-one.html');
        });
    }

    test("canceling checkout step one brings user back to cart", async ({ page }) => {
        await checkoutInfoPage.cancelButton.click();
        await expect(page).toHaveURL('/cart.html');
        // check that there are still two items in the cart (added during the beforeEach)
        await expect(cartPage.cartItemNames).toHaveCount(2);
    })

    test("canceling checkout step two brings user back to inventory", async ({ page }) => {
        await checkoutInfoPage.fillCustomerInfo(validCustomer.firstName, validCustomer.lastName, validCustomer.zipCode);
        await checkoutInfoPage.continueButton.click();
        await expect(page).toHaveURL('/checkout-step-two.html');

        checkoutOverviewPage = new CheckoutOverviewPage(page);
        await checkoutOverviewPage.cancelButton.click();
        
        // // Current behavior. Step one goes to the cart, so this may be unintended (see README, Open questions)
        await expect(page).toHaveURL('/inventory.html');
        // check that there are still two items in the cart (added during the beforeEach)
        await expect(inventoryPage.header.shoppingCartBadge).toHaveText('2');
    })

    test("checkout overview shows the same names and prices as the Inventory page", { tag: '@mobile' }, async ({ page }) => {
        await checkoutInfoPage.fillCustomerInfo(validCustomer.firstName, validCustomer.lastName, validCustomer.zipCode);
        await checkoutInfoPage.continueButton.click();
        await expect(page).toHaveURL('/checkout-step-two.html');

        checkoutOverviewPage = new CheckoutOverviewPage(page);
        await expect(checkoutOverviewPage.itemNames).toHaveText(expectedNames);
        await expect(checkoutOverviewPage.itemPrices).toHaveText(expectedPrices);
    })

    test("item total in checkout equals the sum of item prices", async ({ page }) => {
        await checkoutInfoPage.fillCustomerInfo(validCustomer.firstName, validCustomer.lastName, validCustomer.zipCode);
        await checkoutInfoPage.continueButton.click();
        await expect(page).toHaveURL('/checkout-step-two.html');

        checkoutOverviewPage = new CheckoutOverviewPage(page);
        // retrying assertion: waits until 2 prices are shown, needed since allTextContents() doesn't wait
        await expect(checkoutOverviewPage.itemPrices).toHaveCount(2);
        const priceTexts = await checkoutOverviewPage.itemPrices.allTextContents();
        const itemTotalText = await checkoutOverviewPage.itemTotal.innerText();
        // compare the two numbers, to 2 decimal places
        expect(parsePrice(itemTotalText)).toBeCloseTo(sumPrices(priceTexts), 2);
    })

    test("total in checkout equals total of item prices plus tax", async ({ page }) => {
        await checkoutInfoPage.fillCustomerInfo(validCustomer.firstName, validCustomer.lastName, validCustomer.zipCode);
        await checkoutInfoPage.continueButton.click();
        await expect(page).toHaveURL('/checkout-step-two.html');

        checkoutOverviewPage = new CheckoutOverviewPage(page);
        // retrying assertion: waits until 2 prices are shown, needed since allTextContents() doesn't wait
        await expect(checkoutOverviewPage.itemPrices).toHaveCount(2);
        const itemTotal = parsePrice(await checkoutOverviewPage.itemTotal.innerText());
        const tax = parsePrice(await checkoutOverviewPage.tax.innerText());
        const total = parsePrice(await checkoutOverviewPage.itemTotalWithTax.innerText());
        
        expect(tax).toBeGreaterThan(0);
        // compare the two numbers, to 2 decimal places
        expect(total).toBeCloseTo(itemTotal + tax, 2);
    })

    test("order confirmation PDF can be downloaded", { tag: '@mobile' }, async ({ page }) => {
        await checkoutInfoPage.fillCustomerInfo(validCustomer.firstName, validCustomer.lastName, validCustomer.zipCode);
        await checkoutInfoPage.continueButton.click();
        await expect(page).toHaveURL('/checkout-step-two.html');

        checkoutOverviewPage = new CheckoutOverviewPage(page);
        await checkoutOverviewPage.finishButton.click();
        await expect(page).toHaveURL('/checkout-complete.html');
        
        checkoutSuccessPage = new CheckoutSuccessPage(page);
        await expect(checkoutSuccessPage.completeHeader).toBeVisible();
        
        const downloadPromise = checkoutSuccessPage.page.waitForEvent('download');
        await checkoutSuccessPage.generatepdfButton.click();
        const download = await downloadPromise;

        // file name uses the data as YYYY-MM-DD, assumed UTC
        const today = new Date().toISOString().slice(0, 10);
        const expectedName = new RegExp(`^swag-labs-order-${today}_\\d{2}-\\d{2}-\\d{2}\\.pdf$`);
        expect(download.suggestedFilename()).toMatch(expectedName);

        const filePath = await download.path();
        expect(statSync(filePath).size).toBeGreaterThan(0);
    })
})
