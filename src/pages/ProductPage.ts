
import { Page, Locator, expect, Request, Response } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductPage extends BasePage {
    readonly searchInput: Locator;
    readonly searchButton: Locator;
    readonly searchedProductsHeading: Locator;
    readonly productNames: Locator;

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

    // Get a product card by its name
    private getProductCard(productName: string): Locator {
        return this.page
            .locator('.product-image-wrapper')
            .filter({
                has: this.page.locator('.productinfo p', {
                    hasText: productName
                })
            })
            .first();
    }

    // Wait for a product card to become available
    private async waitForProductCard(
        productName: string
    ): Promise<Locator> {
        const productCard = this.getProductCard(productName);

        try {
            await expect(productCard).toBeVisible({
                timeout: 30000
            });

            console.log(`Product "${productName}" is visible.`);

            return productCard;
        } catch (error) {
            if (await this.isQueueFull()) {
                throw new Error(
                    `SERVER OVERLOAD: Product "${productName}" could not be located because AutomationExercise displayed its queue-full message.`
                );
            }

            const currentUrl = this.page.url();

            const availableProducts =
                await this.productNames.allInnerTexts().catch(() => []);

            throw new Error(
                `PRODUCT NOT AVAILABLE: "${productName}" was not visible within 30000ms.\n` +
                `Current URL: ${currentUrl}\n` +
                `Available products: ${availableProducts.join(', ')}\n` +
                `Original error: ${String(error)}`
            );
        }
    }

    // Navigate to Products page and verify product listings
    async openProductsPage(): Promise<void> {
        console.log('Opening Products page...');

        await this.navigate('/products');

        try {
            await expect(
                this.page.locator('.features_items')
            ).toBeVisible({
                timeout: 30000
            });

            await expect(
                this.productNames.first()
            ).toBeVisible({
                timeout: 30000
            });

            if (await this.isQueueFull()) {
                throw new Error(
                    'AutomationExercise displayed its queue-full message.'
                );
            }

            console.log(
                'Products page loaded and product listings are visible.'
            );
        } catch (error) {
            if (await this.isQueueFull()) {
                throw new Error(
                    'SERVER OVERLOAD: Products page displayed the queue-full message.'
                );
            }

            throw new Error(
                `PRODUCTS PAGE LOAD FAILURE: Product listings did not become visible.\n` +
                `Current URL: ${this.page.url()}\n` +
                `Original error: ${String(error)}`
            );
        }
    }

    // Search for a product
    async searchProduct(productName: string): Promise<void> {
        await this.searchInput.fill(productName);
        await this.searchButton.click();
    }

    // Verify search results
    async verifySearchResults(productName: string): Promise<void> {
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

    // Handle the Add to Cart confirmation modal
    private async handleCartConfirmation(
        productName: string
    ): Promise<boolean> {
        const cartModal = this.page.locator('#cartModal');

        const modalVisible = await cartModal.waitFor({
            state: 'visible',
            timeout: 5000
        }).then(() => true).catch(() => false);

        if (!modalVisible) {
            console.warn(
                `Confirmation modal did not appear for "${productName}".`
            );

            return false;
        }

        const confirmationMessage = cartModal.getByText(
            /Your product has been added to cart/i
        );

        await expect(confirmationMessage).toBeVisible();

        const continueShoppingButton = cartModal.getByRole(
            'button',
            { name: /continue shopping/i }
        );

        await expect(continueShoppingButton).toBeVisible();
        await continueShoppingButton.click();

        await expect(cartModal).toBeHidden({
            timeout: 10000
        });

        console.log(
            `Confirmation modal handled successfully for "${productName}".`
        );

        return true;
    }

    // Capture and validate the Add to Cart network response
    private async clickAndDiagnoseAddToCart(
        addToCartButton: Locator,
        productName: string
    ): Promise<void> {
        console.log(
            `\n========== ADD TO CART: ${productName} ==========`
        );

        let matchingRequest: Request | undefined;
        let matchingResponse: Response | undefined;

        const requestListener = (request: Request): void => {
            if (request.url().includes('/add_to_cart/')) {
                matchingRequest = request;

                console.log('\nADD TO CART REQUEST');
                console.log('URL:', request.url());
                console.log('Method:', request.method());
                console.log('Resource Type:', request.resourceType());
            }
        };

        const responseListener = (response: Response): void => {
            if (response.url().includes('/add_to_cart/')) {
                matchingResponse = response;

                console.log('\nADD TO CART RESPONSE');
                console.log('URL:', response.url());
                console.log('Method:', response.request().method());
                console.log(
                    'Resource Type:',
                    response.request().resourceType()
                );
                console.log('Status:', response.status());
            }
        };

        const failedRequestListener = (request: Request): void => {
            if (request.url().includes('/add_to_cart/')) {
                console.error('\nADD TO CART REQUEST FAILED');
                console.error('URL:', request.url());
                console.error(
                    'Failure:',
                    request.failure()?.errorText ?? 'Unknown network failure'
                );
            }
        };

        this.page.on('request', requestListener);
        this.page.on('response', responseListener);
        this.page.on('requestfailed', failedRequestListener);

        try {
            console.log(`Clicking Add to Cart for "${productName}"...`);

            // Register the response wait before clicking
            const responsePromise = this.page.waitForResponse(
                response => response.url().includes('/add_to_cart/'),
                { timeout: 30000 }
            );

            await addToCartButton.click();

            try {
                matchingResponse = await responsePromise;
            } catch (error) {
                const buttonVisible = await addToCartButton
                    .isVisible()
                    .catch(() => false);

                const buttonEnabled = await addToCartButton
                    .isEnabled()
                    .catch(() => false);

                console.error('\nADD TO CART RESPONSE NOT OBSERVED');
                console.error('Request observed:', Boolean(matchingRequest));
                console.error('Current URL:', this.page.url());
                console.error('Button visible:', buttonVisible);
                console.error('Button enabled:', buttonEnabled);
                console.error(
                    'Request failure details should appear above if available.'
                );

                throw new Error(
                    `ADD TO CART RESPONSE TIMEOUT: No response containing "/add_to_cart/" was observed for "${productName}" within 30000ms.\n` +
                    `Request observed: ${Boolean(matchingRequest)}\n` +
                    `Current URL: ${this.page.url()}\n` +
                    `Original error: ${String(error)}`
                );
            }

            const status = matchingResponse.status();

            console.log(`Add to Cart HTTP status: ${status}`);

            if (status === 503) {
                throw new Error(
                    `SERVER OVERLOAD (HTTP 503): AutomationExercise rejected the Add to Cart request for "${productName}". Do not retry the click automatically.`
                );
            }

            if (!matchingResponse.ok()) {
                throw new Error(
                    `ADD TO CART FAILURE: Server returned HTTP ${status} for "${productName}".`
                );
            }

            console.log(
                `Server accepted the Add to Cart request for "${productName}".`
            );

            const modalHandled = await this.handleCartConfirmation(
                productName
            );

            if (!modalHandled) {
                console.warn(
                    `The server returned HTTP ${status}, but the confirmation modal did not appear for "${productName}".`
                );

                console.warn(
                    'Verify the actual cart contents before considering this operation successful.'
                );
            }

        } finally {
            this.page.off('request', requestListener);
            this.page.off('response', responseListener);
            this.page.off('requestfailed', failedRequestListener);

            console.log(
                `========== END ADD TO CART: ${productName} ==========\n`
            );
        }
    }

    // Add a product to cart
    async addProductToCart(productName: string): Promise<void> {
        console.log(`\nAdding "${productName}" to cart...`);

        const productCard =
            await this.waitForProductCard(productName);

        const addToCartButton = productCard.locator(
            '.productinfo a.add-to-cart'
        );

        await expect(addToCartButton).toBeVisible({
            timeout: 15000
        });

        await expect(addToCartButton).toBeEnabled();

        await addToCartButton.scrollIntoViewIfNeeded();

        await this.clickAndDiagnoseAddToCart(
            addToCartButton,
            productName
        );
    }

    // Add a product with a specified quantity
    async addProductWithQuantity(
        productName: string,
        quantity: number
    ): Promise<void> {
        if (!Number.isInteger(quantity) || quantity < 1) {
            throw new Error(
                'Quantity must be a positive integer.'
            );
        }

        console.log(
            `\nAdding "${productName}" with quantity ${quantity}...`
        );

        // Step 1: Locate the product card
        const productCard =
            await this.waitForProductCard(productName);

        // Step 2: Locate the View Product link
        const viewProductButton = productCard.locator(
            'a[href^="/product_details/"]'
        );

        await expect(viewProductButton).toBeVisible({
            timeout: 15000
        });

        // Step 3: Read and validate the actual product URL
        const productDetailsHref =
            await viewProductButton.getAttribute('href');

        if (
            !productDetailsHref ||
            !productDetailsHref.startsWith('/product_details/')
        ) {
            throw new Error(
                `PRODUCT DETAILS LINK FAILURE: Invalid product details URL for "${productName}". ` +
                `Found href: ${productDetailsHref}`
            );
        }

        const productDetailsUrl = new URL(
            productDetailsHref,
            this.page.url()
        );

        const currentOrigin = new URL(this.page.url()).origin;

        if (productDetailsUrl.origin !== currentOrigin) {
            throw new Error(
                `PRODUCT DETAILS URL FAILURE: Unexpected origin for "${productName}". ` +
                `URL: ${productDetailsUrl.href}`
            );
        }

        console.log(
            `Opening product details for "${productName}"...`
        );

        console.log(
            'Requested product details URL:',
            productDetailsUrl.href
        );

        // Step 4: Navigate directly to product details.
        // Do not automatically repeat this navigation if it fails.
        const navigationResponse = await this.page.goto(
            productDetailsUrl.href,
            {
                waitUntil: 'domcontentloaded',
                timeout: 60000
            }
        );

        // Step 5: Capture navigation diagnostics
        const finalUrl = this.page.url();

        console.log('Product details navigation diagnostics:');
        console.log('Requested URL:', productDetailsUrl.href);
        console.log('Final URL:', finalUrl);
        console.log(
            'Response URL:',
            navigationResponse?.url() ?? 'No response'
        );
        console.log(
            'HTTP status:',
            navigationResponse?.status() ?? 'No response'
        );

        if (!navigationResponse) {
            throw new Error(
                `PRODUCT DETAILS NAVIGATION FAILURE: No main navigation response was received for "${productName}".\n` +
                `Requested URL: ${productDetailsUrl.href}\n` +
                `Final URL: ${finalUrl}`
            );
        }

        if (!navigationResponse.ok()) {
            throw new Error(
                `PRODUCT DETAILS HTTP FAILURE: Server returned HTTP ${navigationResponse.status()} for "${productName}".\n` +
                `Requested URL: ${productDetailsUrl.href}\n` +
                `Response URL: ${navigationResponse.url()}\n` +
                `Final URL: ${finalUrl}`
            );
        }

        const finalPath = new URL(finalUrl).pathname;

        if (!finalPath.startsWith('/product_details/')) {
            throw new Error(
                `PRODUCT DETAILS REDIRECT FAILURE: Expected the product details page, but navigation ended elsewhere.\n` +
                `Requested URL: ${productDetailsUrl.href}\n` +
                `Response URL: ${navigationResponse.url()}\n` +
                `Final URL: ${finalUrl}`
            );
        }

        // Step 6: Verify product information is displayed
        const productInformation = this.page.locator(
            '.product-information'
        );

        await expect(productInformation).toBeVisible({
            timeout: 30000
        });

        await this.assertNoQueueFull();

        console.log(
            `Product details page loaded successfully: ${this.page.url()}`
        );

        // Step 7: Locate and fill quantity
        const quantityInput = this.page.locator('#quantity');

        await expect(quantityInput).toBeVisible({
            timeout: 20000
        });

        await expect(quantityInput).toBeEnabled();

        await quantityInput.fill(String(quantity));

        // Verify quantity was entered correctly
        await expect(quantityInput).toHaveValue(
            String(quantity)
        );

        // Step 8: Locate Add to Cart button
        const addToCartButton = this.page.locator(
            'button.cart'
        );

        await expect(addToCartButton).toBeVisible({
            timeout: 15000
        });

        await expect(addToCartButton).toBeEnabled();

        // Step 9: Add product to cart
        await this.clickAndDiagnoseAddToCart(
            addToCartButton,
            productName
        );

        console.log(
            `"${productName}" was submitted with quantity ${quantity}.`
        );
    }
}
