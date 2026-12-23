import { test, expect } from '@playwright/test'
import { users } from './../test-data/users'
import { validCustomer, missingFieldCases } from './../test-data/checkout'
import { LoginPage } from '../pages/LoginPage'
import { InventoryPage } from '../pages/InventoryPage'
import { CartPage } from '../pages/CartPage'
import { CheckoutInfoPage } from '../pages/CheckoutInfoPage'
import { CheckoutOverviewPage } from '../pages/CheckoutOverviewPage'
import { Header } from '../pages/Header'

test.describe("Checkout", () => {
    let loginPage: LoginPage;
    let inventoryPage: InventoryPage;
    let cartPage: CartPage;
    let checkoutinfoPage: CheckoutInfoPage;
    let checkoutoverviewPage: CheckoutOverviewPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.login(
            users.STANDARD_USER.username,
            users.STANDARD_USER.password,
        );
        await expect(page).toHaveURL('/inventory.html')

        inventoryPage = new InventoryPage(page);
        await inventoryPage.addItemToCart(0);
        await inventoryPage.addItemToCart(1);
        await inventoryPage.header.gotoCart();
        await expect(page).toHaveURL('/cart.html');
        
        cartPage = new CartPage(page);
        await cartPage.checkoutButton.click();

        await expect(page).toHaveURL('/checkout-step-one.html');
        checkoutinfoPage = new CheckoutInfoPage(page);

    });

    test("user can complete an order", async({ page }) => {
        await checkoutinfoPage.fillCustomerInfo(validCustomer.firstName, validCustomer.lastName, validCustomer.zipCode);
        await checkoutinfoPage.continueButton.click();
        await expect(page).toHaveURL('/checkout-step-two.html');

        checkoutoverviewPage = new CheckoutOverviewPage(page);
        await checkoutoverviewPage.finishButton.click();
        await expect(page).toHaveURL('/checkout-complete.html');
    });
})
