
import { test } from '../../src/fixtures/ui.fixture';

test('TC-05: Add multiple products to cart and verify cart contents', async ({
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

    // Step 7: Verify cart is not empty
    await cartPage.verifyCartIsNotEmpty();

    // Step 8: Verify both products are in the cart
    await cartPage.verifyCartContainsProducts(products);

});
