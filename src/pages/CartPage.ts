
import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {

    readonly cartRows: Locator;
    readonly productNames: Locator;
    readonly productPrices: Locator;

    constructor(page: Page) {
        super(page);

        this.cartRows = page.locator('#cart_info_table tbody tr');

        this.productNames = page.locator(
            '#cart_info_table .cart_description h4 a'
        );

        this.productPrices = page.locator(
            '#cart_info_table .cart_price p'
        );
    }

    // Navigate to shopping cart
    async openCartPage() {
        await this.navigate('/view_cart');
    }

    // Verify expected products are present exactly once
    async verifyCartContainsProducts(expectedProducts: string[]) {

        await expect(this.cartRows).toHaveCount(expectedProducts.length);

        for (const productName of expectedProducts) {

            await expect(
                this.productNames.filter({
                    hasText: productName
                })
            ).toHaveCount(1);

        }
    }

    // Verify cart is not empty
    async verifyCartIsNotEmpty() {
        await expect(this.cartRows.first()).toBeVisible();
    }

    // Remove a specific product from the cart
    async removeProduct(productName: string) {

        const productLink = this.productNames.filter({
            hasText: productName
        });

        await expect(productLink).toHaveCount(1);

        const productRow = productLink.locator(
            'xpath=ancestor::tr'
        );

        const removeButton = productRow.locator(
            'a.cart_quantity_delete'
        );

        await expect(removeButton).toBeVisible();

        await removeButton.click();

        await expect(productRow).toHaveCount(0);
    }

    // Verify that a product has been removed
    async verifyProductRemoved(productName: string) {

        await expect(
            this.productNames.filter({
                hasText: productName
            })
        ).toHaveCount(0);
    }

    // Verify remaining products in the cart
    async verifyCartContainsRemainingProducts(
        expectedProducts: string[]
    ) {

        if (expectedProducts.length === 0) {
            await expect(this.cartRows).toHaveCount(0);
            return;
        }

        await expect(this.cartRows).toHaveCount(
            expectedProducts.length
        );

        for (const productName of expectedProducts) {

            await expect(
                this.productNames.filter({
                    hasText: productName
                })
            ).toHaveCount(1);

        }
    }

    // Verify product quantity in cart
    async verifyProductQuantity(
        productName: string,
        expectedQuantity: number
    ) {

        const productLink = this.productNames.filter({
            hasText: productName
        });

        const productRow = productLink.locator(
            'xpath=ancestor::tr'
        );

        await expect(productLink).toHaveCount(1);

        const quantityButton = productRow.locator(
            '.cart_quantity button'
        );

        await expect(quantityButton).toHaveText(
            String(expectedQuantity)
        );
    }

    // Convert displayed currency into a numeric amount
    private parseCurrency(value: string): number {

        // Extract the first numeric currency value
        // Examples: Rs. 500 => 500, Rs. 1,500 => 1500
        const match = value.match(/[\d,]+(?:\.\d+)?/);

        if (!match) {
            throw new Error(
                `Unable to parse currency value: ${value}`
            );
        }

        // Remove thousands separators
        const numericValue = Number(
            match[0].replace(/,/g, '')
        );

        if (!Number.isFinite(numericValue)) {
            throw new Error(
                `Invalid currency value: ${value}`
            );
        }

        return numericValue;
    }

    // Verify product total calculations for all cart rows
    async verifyCartTotalCalculations() {

        await expect(this.cartRows.first()).toBeVisible();

        const rowCount = await this.cartRows.count();

        expect(rowCount).toBeGreaterThan(0);

        console.log('\n========== CART TOTAL VERIFICATION ==========');

        for (let i = 0; i < rowCount; i++) {

            const row = this.cartRows.nth(i);

            // Get product name
            const productName = (
                await row.locator(
                    '.cart_description h4 a'
                ).innerText()
            ).trim();

            // Get unit price
            const priceText = await row.locator(
                '.cart_price p'
            ).innerText();

            // Get quantity
            const quantityText = await row.locator(
                '.cart_quantity button'
            ).innerText();

            // Get displayed product total
            const totalText = await row.locator(
                '.cart_total p'
            ).innerText();

            // Parse values into numbers
            const unitPrice = this.parseCurrency(priceText);

            const quantity = Number(
                quantityText.trim()
            );

            const displayedTotal = this.parseCurrency(totalText);

            // Validate extracted values
            expect(
                Number.isFinite(unitPrice) && unitPrice > 0,
                `Invalid unit price for ${productName}: ${priceText}`
            ).toBe(true);

            expect(
                Number.isInteger(quantity) && quantity > 0,
                `Invalid quantity for ${productName}: ${quantityText}`
            ).toBe(true);

            expect(
                Number.isFinite(displayedTotal),
                `Invalid displayed total for ${productName}: ${totalText}`
            ).toBe(true);

            // Calculate expected product total
            const expectedTotal = unitPrice * quantity;

            // Diagnostic logging
            console.log(`\nProduct: ${productName}`);
            console.log(`Unit Price: ${priceText} => ${unitPrice}`);
            console.log(`Quantity: ${quantity}`);
            console.log(`Displayed Total: ${totalText} => ${displayedTotal}`);
            console.log(`Expected Total: ${expectedTotal}`);

            // Compare calculated total with displayed total
            expect(
                displayedTotal,
                `Total mismatch for ${productName}. ` +
                `Unit Price: ${unitPrice}, ` +
                `Quantity: ${quantity}, ` +
                `Expected Total: ${expectedTotal}, ` +
                `Displayed Total: ${displayedTotal}`
            ).toBe(expectedTotal);

            console.log(
                `Result: ${productName} total verified successfully.`
            );
        }

        console.log('\n========== CART VERIFICATION COMPLETED ==========\n');
    }

}
