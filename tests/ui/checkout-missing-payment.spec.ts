
import { test } from '../../src/fixtures/ui.fixture';
import { createUser } from '../../src/test-data/userFactory';

test(
    'TC-11: Verify checkout rejects missing payment information',
    async ({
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
        let cleanupFailed = false;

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
            console.log('STEP 3: Registering a new user');

            await loginPage.startSignup(user.name, user.email);

            await signupPage.verifyAccountInformationPage();

            await signupPage.completeRegistration(user);
            await signupPage.verifyAccountCreated();

            accountCreated = true;

            console.log(`Test account created: ${user.email}`);

            await signupPage.continueAfterRegistration(user.name);

            await loginPage.verifyLoggedInAs(user.name);

            // STEP 4: Add product to cart
            console.log('STEP 4: Adding product to cart');

            await productPage.openProductsPage();
            await productPage.addProductToCart(product);

            // STEP 5: Open cart
            console.log('STEP 5: Opening shopping cart');

            await cartPage.openCartPage();

            await cartPage.verifyCartIsNotEmpty();
            await cartPage.verifyCartContainsProducts([product]);

            // STEP 6: Proceed to checkout
            console.log('STEP 6: Proceeding to checkout');

            await checkoutPage.proceedToCheckout();
            await checkoutPage.verifyCheckoutReviewLoaded();

            // STEP 7: Open payment form
            console.log('STEP 7: Opening payment form');

            await checkoutPage.placeOrder();
            await checkoutPage.verifyPaymentFormLoaded();

            // STEP 8: Submit empty payment information
            console.log('STEP 8: Submitting empty payment information');

            await checkoutPage.submitPaymentWithMissingInformation();

            console.log(
                'TC-11 PASSED: Empty payment information was rejected.'
            );

        } finally {

            // STEP 9: Delete test account
            if (accountCreated) {

                console.log('Starting TC-11 account cleanup...');

                try {

                    // Check whether the user is already logged in
                    let isLoggedIn =
                        await loginPage.logoutLink
                            .isVisible()
                            .catch(() => false);

                    // Navigate to login only if the user is not logged in
                    if (!isLoggedIn) {

                        console.log(
                            'Logout link not visible. Checking login state...'
                        );

                        await loginPage.navigate('/login');

                        // Recheck login state after navigation
                        isLoggedIn =
                            await loginPage.logoutLink
                                .isVisible()
                                .catch(() => false);
                    }

                    // Check for server overload before login or deletion
                    if (await loginPage.isQueueFull()) {

                        throw new Error(
                            'AutomationExercise is overloaded. Account cleanup cannot continue.'
                        );
                    }

                    // Login only if the user is still logged out
                    if (!isLoggedIn) {

                        console.log(
                            'User is logged out. Verifying login page...'
                        );

                        await loginPage.verifyLoginPageLoaded();

                        console.log(
                            'Logging in for account cleanup...'
                        );

                        await loginPage.login(
                            user.email,
                            user.password
                        );

                        await loginPage.verifySuccessfulLogin();

                        console.log(
                            'Login successful. Continuing account cleanup.'
                        );

                    } else {

                        console.log(
                            'User is already logged in. Skipping login.'
                        );
                    }

                    // Delete account
                    console.log('Deleting TC-11 test account...');

                    await signupPage.deleteAccount();

                    console.log(
                        'TC-11 test account deleted successfully.'
                    );

                } catch (cleanupError) {

                    cleanupFailed = true;

                    const message =
                        cleanupError instanceof Error
                            ? cleanupError.message
                            : String(cleanupError);

                    console.error(
                        'TC-11 account cleanup failed:',
                        message
                    );

                    console.warn(
                        `Manual cleanup may be required for: ${user.email}`
                    );

                    test.info().annotations.push({
                        type: 'cleanup-warning',
                        description:
                            `Account cleanup failed for ${user.email}: ${message}`
                    });
                }

                if (cleanupFailed) {

                    console.warn(
                        'TC-11 main workflow finished, but account cleanup requires attention.'
                    );

                } else {

                    console.log(
                        'TC-11 cleanup completed successfully.'
                    );
                }

            } else {

                console.log(
                    'Account creation was not confirmed. Cleanup skipped.'
                );

                console.warn(
                    `Check whether this account was created despite the uncertain result: ${user.email}`
                );
            }
        }
    }
);
