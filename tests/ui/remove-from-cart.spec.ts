
import { test } from '../../src/fixtures/ui.fixture';

test('TC-06: Remove a product from cart and verify remaining products', async ({
    homePage,
    productPage,
    cartPage
}) => {

    // Products to add
    const products = ['Blue Top', 'Men Tshirt'];

    // Step 1: Open homepage
    await homePage.openHomePage();

    // Step 2: Verify homepage
    await homePage.verifyHomePageLoaded();

    // Step 3: Navigate to Products page
    await productPage.openProductsPage();

    // Step 4: Add first product
    await productPage.addProductToCart(products[0]);

    // Step 5: Add second product
    await productPage.addProductToCart(products[1]);

    // Step 6: Open shopping cart
    await cartPage.openCartPage();

    // Step 7: Verify both products are present
    await cartPage.verifyCartContainsProducts(products);

    // Step 8: Remove Blue Top
    await cartPage.removeProduct('Blue Top');

    // Step 9: Verify Blue Top is removed
    await cartPage.verifyProductRemoved('Blue Top');

    // Step 10: Verify Men Tshirt remains
    await cartPage.verifyCartContainsRemainingProducts([
        'Men Tshirt'
    ]);

});
