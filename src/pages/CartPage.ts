
import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {

    readonly cartRows: Locator;
    readonly productNames: Locator;
    readonly productPrices: Locator;

    constructor(page: Page) {
        super(page);

        this.cartRows = page.locator(
            '#cart_info_table tbody tr'
        );

        this.productNames = page.locator(
            '#cart_info_table .cart_description h4 a'
        );

        this.productPrices = page.locator(
            '#cart_info_table .cart_price p'
        );
    }

    // Navigate to shopping cart
    async openCartPage(): Promise<void> {
        await this.navigate('/view_cart');
    }

    // Get all product names currently displayed in the cart
    private async getCartProductNames(): Promise<string[]> {

        const names = await this.productNames.allInnerTexts();

        return names.map(name => name.trim());
    }

    // Verify expected products are present exactly once
    async verifyCartContainsProducts(
        expectedProducts: string[]
    ): Promise<void> {

        const actualProducts = await this.getCartProductNames();

        console.log('\n========== CART PRODUCT VERIFICATION ==========');
        console.log('Expected products:', expectedProducts);
        console.log('Actual products:', actualProducts);

        expect(
            actualProducts.length,
            'Unexpected number of products in the cart.'
        ).toBe(expectedProducts.length);

        expect(
            [...actualProducts].sort(),
            'Cart products do not match the expected products.'
        ).toEqual([...expectedProducts].sort());

        // Ensure there are no duplicate product names
        expect(
            new Set(actualProducts).size,
            'Duplicate products were found in the cart.'
        ).toBe(actualProducts.length);

        console.log('Cart products verified successfully.');
        console.log('========== CART PRODUCT VERIFICATION COMPLETED ==========\n');
    }

    // Verify cart is not empty
    async verifyCartIsNotEmpty(): Promise<void> {

        await expect(this.cartRows.first()).toBeVisible();

        const count = await this.cartRows.count();

        expect(
            count,
            'The shopping cart is empty.'
        ).toBeGreaterThan(0);
    }

    // Remove a specific product from the cart
    async removeProduct(productName: string): Promise<void> {

        console.log(`Removing "${productName}" from cart...`);

        const productLink = this.productNames.filter({
            hasText: new RegExp(
                `^${productName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`
            )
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

        // Wait until the product row is removed from the DOM
        await expect(productRow).toHaveCount(0);

        console.log(`"${productName}" removed successfully.`);
    }

    // Verify that a product has been removed
    async verifyProductRemoved(
        productName: string
    ): Promise<void> {

        const productLink = this.productNames.filter({
            hasText: new RegExp(
                `^${productName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`
            )
        });

        await expect(
            productLink,
            `"${productName}" should no longer exist in the cart.`
        ).toHaveCount(0);

        console.log(
            `Verified: "${productName}" is no longer in the cart.`
        );
    }

    // Verify remaining products in the cart
    async verifyCartContainsRemainingProducts(
        expectedProducts: string[]
    ): Promise<void> {

        const actualProducts = await this.getCartProductNames();

        console.log('\n========== REMAINING CART VERIFICATION ==========');
        console.log('Expected remaining products:', expectedProducts);
        console.log('Actual remaining products:', actualProducts);

        expect(
            [...actualProducts].sort(),
            'Remaining cart products do not match expectations.'
        ).toEqual([...expectedProducts].sort());

        expect(
            new Set(actualProducts).size,
            'Duplicate products were found among remaining cart products.'
        ).toBe(actualProducts.length);

        console.log('Remaining cart products verified successfully.');
        console.log('========== REMAINING CART VERIFICATION COMPLETED ==========\n');
    }

    // Verify product quantity in cart
    async verifyProductQuantity(
        productName: string,
        expectedQuantity: number
    ): Promise<void> {

        const productLink = this.productNames.filter({
            hasText: new RegExp(
                `^${productName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`
            )
        });

        await expect(productLink).toHaveCount(1);

        const productRow = productLink.locator(
            'xpath=ancestor::tr'
        );

        const quantityButton = productRow.locator(
            '.cart_quantity button'
        );

        await expect(quantityButton).toHaveText(
            String(expectedQuantity)
        );

        console.log(
            `Verified quantity for "${productName}": ${expectedQuantity}`
        );
    }

    // Convert displayed currency into a numeric amount
    private parseCurrency(value: string): number {

        // Supports Rs. 500, Rs. 1,500 and Rs. 500.50
        const match = value.match(/[\d,]+(?:\.\d+)?/);

        if (!match) {
            throw new Error(
                `Unable to parse currency value: ${value}`
            );
        }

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
    async verifyCartTotalCalculations(): Promise<void> {

        await this.verifyCartIsNotEmpty();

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

            // Parse values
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
