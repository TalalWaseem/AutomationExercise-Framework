
import { test } from '../../src/fixtures/ui.fixture';
import { createUser } from '../../src/test-data/userFactory';

test('TC-09: Verify checkout rejects missing payment information', async ({
    homePage,
    loginPage,
    signupPage,
    productPage,
    cartPage,
    checkoutPage
}) => {

    test.setTimeout(180000);

    const user = createUser();
    const product = 'Blue Top';

    let accountCreated = false;

    try {

        // STEP 1: Open homepage
        console.log('STEP 1: Opening homepage');

        await homePage.openHomePage();
        await homePage.verifyHomePageLoaded();

        // STEP 2: Register a new user
        console.log('STEP 2: Opening Signup / Login');

        await homePage.openLoginPage();
        await loginPage.verifySignupSectionLoaded();

        await loginPage.startSignup(user.name, user.email);

        await signupPage.verifyAccountInformationPage();

        // STEP 3: Complete registration
        console.log('STEP 3: Registering test user');

        await signupPage.completeRegistration(user);
        await signupPage.verifyAccountCreated();

        accountCreated = true;

        await signupPage.continueAfterRegistration();

        await loginPage.verifyLoggedInAs(user.name);

        // STEP 4: Add product to cart
        console.log('STEP 4: Adding product to cart');

        await productPage.openProductsPage();
        await productPage.addProductToCart(product);

        // STEP 5: Open cart
        console.log('STEP 5: Opening shopping cart');

        await cartPage.openCartPage();

        await cartPage.verifyCartContainsProducts([product]);
        await cartPage.verifyCartIsNotEmpty();

        // STEP 6: Proceed to checkout
        console.log('STEP 6: Proceeding to checkout');

        await checkoutPage.proceedToCheckout();
        await checkoutPage.verifyCheckoutReviewLoaded();

        // STEP 7: Place order
        console.log('STEP 7: Opening payment form');

        await checkoutPage.placeOrder();
        await checkoutPage.verifyPaymentFormLoaded();

        // STEP 8: Submit empty payment information
        console.log('STEP 8: Submitting empty payment information');

        await checkoutPage.submitPaymentWithMissingInformation();

        console.log('TC-09 completed successfully.');

    } finally {

        // STEP 9: Delete test account
        if (accountCreated) {

            console.log('Starting TC-09 account cleanup...');

            try {

                const isLogoutVisible = await loginPage.logoutLink
                    .isVisible()
                    .catch(() => false);

                if (!isLogoutVisible) {

                    await loginPage.navigate('/login');

                    await loginPage.login(
                        user.email,
                        user.password
                    );

                    await loginPage.verifySuccessfulLogin();
                }

                await signupPage.deleteAccount();

                console.log('TC-09 test account deleted successfully.');

            } catch (cleanupError) {

                console.warn(
                    'TC-09 account cleanup failed. Manual cleanup may be required.',
                    cleanupError
                );
            }
        }
    }
});
