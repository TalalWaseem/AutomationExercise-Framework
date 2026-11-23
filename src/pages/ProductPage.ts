
import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductPage extends BasePage {

    readonly searchInput;
    readonly searchButton;
    readonly searchedProductsHeading;
    readonly productNames;

    constructor(page: Page) {
        super(page);

        this.searchInput = page.locator('#search_product');
        this.searchButton = page.locator('#submit_search');

        this.searchedProductsHeading = page.getByRole('heading', {
            name: /searched products/i
        });

        this.productNames = page.locator(
            '.features_items .productinfo p'
        );
    }

    // Navigate to Products page
    async openProductsPage() {
        await this.navigate('/products');
    }

    // Search for a product
    async searchProduct(productName: string) {
        await this.searchInput.fill(productName);
        await this.searchButton.click();
    }

    // Verify search results
    async verifySearchResults(productName: string) {
        await expect(this.searchedProductsHeading).toBeVisible();

        await expect(this.productNames.first()).toBeVisible();

        const results = await this.productNames.allInnerTexts();

        expect(results.length).toBeGreaterThan(0);

        const matchingResults = results.filter(result =>
            result.toLowerCase().includes(productName.toLowerCase())
        );

        expect(
            matchingResults.length,
            `No search results matched "${productName}". Results: ${results.join(', ')}`
        ).toBeGreaterThan(0);
    }

    // Add a product to cart
    async addProductToCart(productName: string) {

        console.log(`Adding "${productName}" to cart...`);

        // Locate the product card
        const productCard = this.page
            .locator('.product-image-wrapper')
            .filter({
                has: this.page.locator('.productinfo p', {
                    hasText: productName
                })
            })
            .first();

        // Verify product card is visible
        await expect(productCard).toBeVisible();

        // Locate Add to Cart button without depending on hover
        const addToCartButton = productCard.locator(
            '.productinfo a.add-to-cart'
        );

        // Verify button is visible and enabled
        await expect(addToCartButton).toBeVisible();
        await expect(addToCartButton).toBeEnabled();

        // Scroll button into view
        await addToCartButton.scrollIntoViewIfNeeded();

        // Click Add to Cart
        await addToCartButton.click();

        console.log(`Clicked Add to Cart for "${productName}".`);

        // Verify confirmation modal
        const cartModal = this.page.locator('#cartModal');

        await expect(cartModal).toBeVisible({
            timeout: 20000
        });

        // Verify confirmation message
        await expect(
            cartModal.getByText(
                /Your product has been added to cart/i
            )
        ).toBeVisible({
            timeout: 10000
        });

        console.log('Product added to cart successfully.');

        // Click Continue Shopping
        const continueShoppingButton = cartModal.getByRole('button', {
            name: /continue shopping/i
        });

        await expect(continueShoppingButton).toBeVisible();

        await continueShoppingButton.click();

        // Verify modal closes
        await expect(cartModal).toBeHidden({
            timeout: 10000
        });

        console.log('Cart confirmation modal closed successfully.');
    }

    // Add a product to cart with a specified quantity
    async addProductWithQuantity(
        productName: string,
        quantity: number
    ) {

        // Validate quantity
        if (!Number.isInteger(quantity) || quantity < 1) {
            throw new Error('Quantity must be a positive integer.');
        }

        // Locate the product card
        const productCard = this.page
            .locator('.product-image-wrapper')
            .filter({
                has: this.page.locator('.productinfo p', {
                    hasText: productName
                })
            })
            .first();

        // Verify product exists
        await expect(productCard).toBeVisible();

        // Open product details page
        const viewProductButton = productCard.locator(
            'a[href^="/product_details/"]'
        );

        await expect(viewProductButton).toBeVisible();

        await viewProductButton.click();

        // Locate quantity input
        const quantityInput = this.page.locator('#quantity');

        await expect(quantityInput).toBeVisible();

        // Enter required quantity
        await quantityInput.fill(String(quantity));

        // Click Add to Cart
        const addToCartButton = this.page.locator('button.cart');

        await expect(addToCartButton).toBeVisible();
        await expect(addToCartButton).toBeEnabled();

        await addToCartButton.click();

        // Verify confirmation modal
        const cartModal = this.page.locator('#cartModal');

        await expect(cartModal).toBeVisible({
            timeout: 20000
        });

        // Verify confirmation message
        await expect(
            cartModal.getByText(
                /Your product has been added to cart/i
            )
        ).toBeVisible({
            timeout: 10000
        });

        // Continue shopping
        const continueShoppingButton = cartModal.getByRole('button', {
            name: /continue shopping/i
        });

        await expect(continueShoppingButton).toBeVisible();
        await continueShoppingButton.click();

        // Verify modal closes
        await expect(cartModal).toBeHidden({
            timeout: 10000
        });
    }

}
