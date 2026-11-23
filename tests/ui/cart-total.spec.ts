
import { test } from '../../src/fixtures/ui.fixture';

// Retry failed tests up to 2 additional times
test.describe.configure({ retries: 2 });

test(
    'TC-08: Verify cart total calculations',
    async ({
        homePage,
        productPage,
        cartPage
    }) => {

        // Test data
        const products = ['Blue Top', 'Men Tshirt'];

        // Step 1: Open homepage
        await homePage.openHomePage();

        // Step 2: Verify homepage
        await homePage.verifyHomePageLoaded();

        // Step 3: Navigate to Products page
        await productPage.openProductsPage();

        // Step 4: Add Blue Top with quantity 2
        await productPage.addProductWithQuantity(
            products[0],
            2
        );

        // Step 5: Return to Products listing
        await productPage.openProductsPage();

        // Step 6: Add Men Tshirt with default quantity 1
        await productPage.addProductToCart(
            products[1]
        );

        // Step 7: Open shopping cart
        await cartPage.openCartPage();

        // Step 8: Verify both products are present
        await cartPage.verifyCartContainsProducts(
            products
        );

        // Step 9: Verify Blue Top quantity is 2
        await cartPage.verifyProductQuantity(
            'Blue Top',
            2
        );

        // Step 10: Verify Men Tshirt quantity is 1
        await cartPage.verifyProductQuantity(
            'Men Tshirt',
            1
        );

        // Step 11: Verify product total calculations
        await cartPage.verifyCartTotalCalculations();

    }
);
