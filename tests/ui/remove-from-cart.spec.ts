
import { test } from '../../src/fixtures/ui.fixture';

test(
    'TC-06: Remove a specific product from the cart and verify remaining products',
    async ({ homePage, productPage, cartPage }) => {

        const productsToAdd = ['Blue Top', 'Men Tshirt'];

        const productToRemove = 'Blue Top';

        const expectedRemainingProducts = ['Men Tshirt'];

        // Open homepage
        await homePage.openHomePage();

        await homePage.verifyHomePageLoaded();

        // Open products page
        await productPage.openProductsPage();

        // Add products
        for (const productName of productsToAdd) {
            await productPage.addProductToCart(productName);
        }

        // Verify actual cart contents
        await cartPage.openCartPage();

        await cartPage.verifyCartContainsProducts(
            productsToAdd
        );

        // Remove selected product
        await cartPage.removeProduct(productToRemove);

        // Verify removal
        await cartPage.verifyProductRemoved(
            productToRemove
        );

        // Verify remaining product
        await cartPage.verifyCartContainsRemainingProducts(
            expectedRemainingProducts
        );

        console.log(
            'TC-06 completed: Product removal verified successfully.'
        );
    }
);
