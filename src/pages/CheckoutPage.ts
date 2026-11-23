
import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class CheckoutPage extends BasePage {

    // Checkout page locators
    readonly proceedToCheckoutButton: Locator;
    readonly checkoutHeading: Locator;
    readonly placeOrderButton: Locator;

    // Payment form locators
    readonly nameOnCard: Locator;
    readonly cardNumber: Locator;
    readonly cvc: Locator;
    readonly expiryMonth: Locator;
    readonly expiryYear: Locator;
    readonly payAndConfirmButton: Locator;

    // Order confirmation locator
    readonly orderConfirmationMessage: Locator;

    constructor(page: Page) {
        super(page);

        // Checkout locators
        this.proceedToCheckoutButton = page.getByText(
            'Proceed To Checkout',
            { exact: true }
        );

        this.checkoutHeading = page.getByRole('heading', {
            name: /Address Details|Review Your Order/i
        });

        this.placeOrderButton = page.getByText(
            'Place Order',
            { exact: true }
        );

        // Payment form locators
        this.nameOnCard = page.locator('[data-qa="name-on-card"]');
        this.cardNumber = page.locator('[data-qa="card-number"]');
        this.cvc = page.locator('[data-qa="cvc"]');
        this.expiryMonth = page.locator('[data-qa="expiry-month"]');
        this.expiryYear = page.locator('[data-qa="expiry-year"]');

        this.payAndConfirmButton = page.locator(
            '[data-qa="pay-button"]'
        );

        // Order confirmation
        this.orderConfirmationMessage = page.getByText(
            /Congratulations! Your order has been confirmed!/i
        );
    }

    // TC-09 and TC-10: Proceed to checkout
    async proceedToCheckout() {

        await expect(this.proceedToCheckoutButton).toBeVisible({
            timeout: 15000
        });

        await expect(this.proceedToCheckoutButton).toBeEnabled();

        await this.proceedToCheckoutButton.click();

        console.log('Proceed To Checkout clicked.');
    }

    // Verify checkout review page
    async verifyCheckoutReviewLoaded() {

        console.log('Verifying checkout review page...');

        // Detect server queue-full response before checking headings
        await this.assertNoQueueFull();

        // Verify checkout heading
        await expect(this.checkoutHeading.first()).toBeVisible({
            timeout: 15000
        });

        // Verify Place Order button
        await expect(this.placeOrderButton).toBeVisible();

        console.log('Checkout review page loaded successfully.');
    }

    // Open payment form
    async placeOrder() {

        await expect(this.placeOrderButton).toBeVisible({
            timeout: 15000
        });

        await expect(this.placeOrderButton).toBeEnabled();

        await this.placeOrderButton.click();

        console.log('Place Order clicked.');
    }

    // Verify payment form
    async verifyPaymentFormLoaded() {

        await expect(this.nameOnCard).toBeVisible();
        await expect(this.cardNumber).toBeVisible();
        await expect(this.cvc).toBeVisible();
        await expect(this.expiryMonth).toBeVisible();
        await expect(this.expiryYear).toBeVisible();
        await expect(this.payAndConfirmButton).toBeVisible();

        console.log('Payment form loaded successfully.');
    }

    // TC-09: Submit payment with missing information
    async submitPaymentWithMissingInformation() {

        await this.verifyPaymentFormLoaded();

        // Verify all payment fields are empty
        await expect(this.nameOnCard).toHaveValue('');
        await expect(this.cardNumber).toHaveValue('');
        await expect(this.cvc).toHaveValue('');
        await expect(this.expiryMonth).toHaveValue('');
        await expect(this.expiryYear).toHaveValue('');

        // Submit empty payment information
        await this.payAndConfirmButton.click();

        // Verify order was not completed
        await expect(this.page).not.toHaveURL(/payment_done/i);

        // Verify payment form remains available
        await expect(this.payAndConfirmButton).toBeVisible();
        await expect(this.nameOnCard).toBeVisible();

        console.log(
            'Empty payment submission did not complete the order.'
        );
    }

    // TC-10: Fill payment details with test data
    async fillPaymentDetails() {

        await this.verifyPaymentFormLoaded();

        await this.nameOnCard.fill('Test Automation User');
        await this.cardNumber.fill('4111111111111111');
        await this.cvc.fill('123');
        await this.expiryMonth.fill('12');
        await this.expiryYear.fill('2030');

        // Verify entered payment information
        await expect(this.nameOnCard).toHaveValue(
            'Test Automation User'
        );

        await expect(this.cardNumber).toHaveValue(
            '4111111111111111'
        );

        await expect(this.cvc).toHaveValue('123');
        await expect(this.expiryMonth).toHaveValue('12');
        await expect(this.expiryYear).toHaveValue('2030');

        console.log('All payment fields filled successfully.');
    }

    // TC-10: Submit payment
    async submitPayment() {

        await expect(this.payAndConfirmButton).toBeVisible({
            timeout: 15000
        });

        await expect(this.payAndConfirmButton).toBeEnabled();

        // Ensure the button is in the viewport
        await this.payAndConfirmButton.scrollIntoViewIfNeeded();

        console.log('Submitting payment...');

        await this.payAndConfirmButton.click();

        console.log('Pay and Confirm Order clicked.');

        console.log(
            'URL immediately after payment submission:',
            this.page.url()
        );
    }

    // TC-10: Verify successful order confirmation
    async verifyOrderConfirmation() {

        console.log('Waiting for order confirmation...');

        // Wait for successful payment navigation
        await expect(this.page).toHaveURL(
            /payment_done/i,
            { timeout: 30000 }
        );

        console.log(
            'Payment confirmation URL reached:',
            this.page.url()
        );

        // Verify successful order confirmation message
        await expect(
            this.orderConfirmationMessage
        ).toBeVisible({
            timeout: 20000
        });

        console.log(
            'Order confirmation displayed successfully.'
        );
    }
}
