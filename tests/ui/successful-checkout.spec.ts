
import { test } from '../../src/fixtures/ui.fixture';
import { createUser } from '../../src/test-data/userFactory';

test('TC-12: Verify successful checkout and order placement', async ({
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

        // STEP 2: Open Signup / Login
        console.log('STEP 2: Opening Signup / Login');

        await homePage.openLoginPage();
        await loginPage.verifySignupSectionLoaded();

        // STEP 3: Register a new user
        console.log('STEP 3: Registering test user');

        await loginPage.startSignup(user.name, user.email);
        await signupPage.verifyAccountInformationPage();

        await signupPage.completeRegistration(user);
        await signupPage.verifyAccountCreated();

        accountCreated = true;

        await signupPage.continueAfterRegistration(user.name);
        await loginPage.verifyLoggedInAs(user.name);

        // STEP 4: Add product to cart
        console.log('STEP 4: Adding product to cart');

        await productPage.openProductsPage();
        await productPage.addProductToCart(product);

        // STEP 5: Open cart and verify product
        console.log('STEP 5: Verifying shopping cart');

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

        // STEP 8: Enter payment details
        console.log('STEP 8: Filling payment information');

        await checkoutPage.fillPaymentDetails();

        // STEP 9: Submit payment
        console.log('STEP 9: Submitting payment');

        await checkoutPage.submitPayment();

        // STEP 10: Verify successful order
        console.log('STEP 10: Verifying order confirmation');

        await checkoutPage.verifyOrderConfirmation();

        console.log('TC-12 completed successfully.');

    } finally {

        // STEP 11: Delete test account
        if (accountCreated) {

            console.log('Starting TC-12 account cleanup...');

            try {

                // Check whether the user is already logged in
                let isLoggedIn = await loginPage.logoutLink
                    .isVisible()
                    .catch(() => false);

                // Navigate to login page only if logout is not visible
                if (!isLoggedIn) {

                    console.log(
                        'Logout link not visible. Checking login state...'
                    );

                    await loginPage.navigate('/login');

                    // Recheck login state after navigation.
                    // An authenticated user may be redirected to homepage.
                    isLoggedIn = await loginPage.logoutLink
                        .isVisible()
                        .catch(() => false);
                }

                // Login only if the user is actually logged out
                if (!isLoggedIn) {

                    console.log(
                        'User is logged out. Logging in for cleanup...'
                    );

                    await loginPage.verifyLoginPageLoaded();

                    await loginPage.login(
                        user.email,
                        user.password
                    );

                    await loginPage.verifySuccessfulLogin();

                } else {

                    console.log(
                        'User is already logged in. Skipping login.'
                    );
                }

                // Delete account
                await signupPage.deleteAccount();

                console.log(
                    'TC-12 test account deleted successfully.'
                );

            } catch (cleanupError) {

                console.warn(
                    'TC-12 account cleanup failed. Manual cleanup may be required.',
                    cleanupError
                );
            }
        }
    }
});
