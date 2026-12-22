import { test } from '../../src/fixtures/ui.fixture';

test(
    'TC-08: Verify cart total calculations',
    async ({
        homePage,
        productPage,
        cartPage
    }) => {

        const products = ['Blue Top', 'Men Tshirt'];

        // Step 1: Open homepage
        await homePage.openHomePage();
        await homePage.verifyHomePageLoaded();

        // Step 2: Open Products page
        await productPage.openProductsPage();

        // Step 3: Add Blue Top with quantity 2
        await productPage.addProductWithQuantity(
            products[0],
            2
        );

        // Step 4: Return to Products page
        await productPage.openProductsPage();

        // Step 5: Add Men Tshirt with quantity 1
        await productPage.addProductToCart(
            products[1]
        );

        // Step 6: Open shopping cart
        await cartPage.openCartPage();

        // Step 7: Verify both products are present
        await cartPage.verifyCartContainsProducts(
            products
        );

        // Step 8: Verify Blue Top quantity
        await cartPage.verifyProductQuantity(
            'Blue Top',
            2
        );

        // Step 9: Verify Men Tshirt quantity
        await cartPage.verifyProductQuantity(
            'Men Tshirt',
            1
        );

        // Step 10: Verify cart total calculations
        await cartPage.verifyCartTotalCalculations();
    }
);