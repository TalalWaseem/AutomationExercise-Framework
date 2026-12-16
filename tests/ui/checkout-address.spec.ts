
import { test } from '../../src/fixtures/ui.fixture';
import { createUser } from '../../src/test-data/userFactory';

test(
    'TC-10: Verify delivery and billing addresses during checkout',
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

            // STEP 2: Open Signup / Login page
            console.log('STEP 2: Opening Signup / Login page');

            await homePage.openLoginPage();
            await loginPage.verifySignupSectionLoaded();

            // STEP 3: Register a new user
            console.log('STEP 3: Registering a new test user');

            await loginPage.startSignup(user.name, user.email);

            await signupPage.verifyAccountInformationPage();
            await signupPage.completeRegistration(user);
            await signupPage.verifyAccountCreated();

            accountCreated = true;

            console.log(`Test account created: ${user.email}`);

            // STEP 4: Continue after registration
            console.log('STEP 4: Continuing after registration');

            await signupPage.continueAfterRegistration(user.name);

            // STEP 5: Verify logged-in user
            console.log('STEP 5: Verifying logged-in user');

            await loginPage.verifyLoggedInAs(user.name);

            // STEP 6: Open Products page
            console.log('STEP 6: Opening Products page');

            await productPage.openProductsPage();

            // STEP 7: Add product to cart
            console.log(`STEP 7: Adding ${product} to cart`);

            await productPage.addProductToCart(product);

            // STEP 8: Open shopping cart
            console.log('STEP 8: Opening shopping cart');

            await cartPage.openCartPage();

            await cartPage.verifyCartIsNotEmpty();
            await cartPage.verifyCartContainsProducts([product]);

            // STEP 9: Proceed to checkout
            console.log('STEP 9: Proceeding to checkout');

            await checkoutPage.proceedToCheckout();

            await checkoutPage.verifyCheckoutReviewLoaded();

            // STEP 10: Verify delivery address
            console.log('STEP 10: Verifying delivery address');

            await checkoutPage.verifyDeliveryAddress(user);

            // STEP 11: Verify billing address
            console.log('STEP 11: Verifying billing address');

            await checkoutPage.verifyBillingAddress(user);

            console.log(
                'TC-10 PASSED: Delivery and billing addresses match registered user data.'
            );

        } finally {

            // CLEANUP: Delete dynamically created account
            if (accountCreated) {

                console.log('Starting TC-10 account cleanup...');

                try {

                    const isLogoutVisible =
                        await loginPage.logoutLink
                            .isVisible()
                            .catch(() => false);

                    if (!isLogoutVisible) {

                        console.log(
                            'User is not logged in. Logging in for cleanup...'
                        );

                        await loginPage.navigate('/login');

                        await loginPage.login(
                            user.email,
                            user.password
                        );

                        await loginPage.verifySuccessfulLogin();
                    }

                    if (await loginPage.isQueueFull()) {

                        cleanupFailed = true;

                        console.warn(
                            'Cleanup skipped because AutomationExercise is overloaded.'
                        );

                        console.warn(
                            `Manual cleanup may be required for: ${user.email}`
                        );

                        test.info().annotations.push({
                            type: 'cleanup-warning',
                            description: `Manual cleanup required for ${user.email} because the website was overloaded.`
                        });

                    } else {

                        console.log('Deleting TC-10 test account...');

                        await signupPage.deleteAccount();

                        console.log(
                            'TC-10 test account deleted successfully.'
                        );
                    }

                } catch (cleanupError) {

                    cleanupFailed = true;

                    const message =
                        cleanupError instanceof Error
                            ? cleanupError.message
                            : String(cleanupError);

                    console.error(
                        'TC-10 account cleanup failed:',
                        message
                    );

                    console.warn(
                        `Manual cleanup may be required for: ${user.email}`
                    );

                    test.info().annotations.push({
                        type: 'cleanup-warning',
                        description: `Account cleanup failed for ${user.email}: ${message}`
                    });
                }

                if (cleanupFailed) {

                    console.warn(
                        'TC-10 main workflow finished, but account cleanup requires attention.'
                    );

                } else {

                    console.log('TC-10 cleanup completed successfully.');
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
