
import { test } from '../../src/fixtures/ui.fixture';

test('TC-07: Verify product quantity in shopping cart', async ({
    homePage,
    productPage,
    cartPage
}) => {

    // Test data
    const productName = 'Blue Top';
    const expectedQuantity = 4;

    // Step 1: Open homepage
    await homePage.openHomePage();

    // Step 2: Verify homepage
    await homePage.verifyHomePageLoaded();

    // Step 3: Navigate to Products page
    await productPage.openProductsPage();

    // Step 4: Add Blue Top with quantity 4
    await productPage.addProductWithQuantity(
        productName,
        expectedQuantity
    );

    // Step 5: Open shopping cart
    await cartPage.openCartPage();

    // Step 6: Verify product exists in cart
    await cartPage.verifyCartContainsProducts([
        productName
    ]);

    // Step 7: Verify product quantity is 4
    await cartPage.verifyProductQuantity(
        productName,
        expectedQuantity
    );

});
