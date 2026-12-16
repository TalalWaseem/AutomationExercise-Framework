
import { test } from '../../src/fixtures/ui.fixture';
import { createUser } from '../../src/test-data/userFactory';

test('TC-01: Register a new user and delete account', async ({
    homePage,
    loginPage,
    signupPage
}) => {

    test.setTimeout(180000);

    const user = createUser();

    let serverOverloaded = false;
    let accountCreated = false;
    let cleanupErrorToThrow: unknown;

    try {

        // STEP 1: Open website
        console.log('STEP 1: Opening homepage');

        await homePage.openHomePage();

        await homePage.verifyHomePageLoaded();

        // STEP 2: Open Signup / Login
        console.log('STEP 2: Opening Signup / Login page');

        await homePage.openLoginPage();

        await loginPage.verifySignupSectionLoaded();

        // STEP 3: Enter new user details
        console.log('STEP 3: Starting new user signup');

        await loginPage.startSignup(user.name, user.email);

        // STEP 4: Verify account information page
        await signupPage.verifyAccountInformationPage();

        // STEP 5: Complete registration
        console.log('STEP 5: Completing registration');

        await signupPage.completeRegistration(user);

        // STEP 6: Verify successful account creation
        console.log('STEP 6: Verifying account creation');

        await signupPage.verifyAccountCreated();

        accountCreated = true;

        console.log('Account created successfully.');

        // STEP 7: Continue after registration
        console.log('STEP 7: Continuing after registration');

        await signupPage.continueAfterRegistration(user.name);

        // STEP 8: Verify user is logged in
        await loginPage.verifyLoggedInAs(user.name);

        console.log('Registration test completed successfully.');

    } catch (error) {

        const message = error instanceof Error
            ? error.message
            : String(error);

        // Detect server overload
        if (message.includes('SERVER OVERLOAD')) {

            serverOverloaded = true;

            console.warn(
                'TC-01 interrupted because AutomationExercise is overloaded.'
            );

        } else {

            // Preserve genuine test failures
            throw error;

        }

    } finally {

        // STEP 9: Cleanup
        if (accountCreated && !serverOverloaded) {

            console.log('Starting registration test cleanup...');

            try {

                // Navigate to login page
                await loginPage.navigate('/login');

                // Check whether the user is already logged in
                const isLogoutVisible = await loginPage.logoutLink
                    .isVisible()
                    .catch(() => false);

                if (isLogoutVisible) {

                    console.log(
                        'User is logged in. Deleting account directly.'
                    );

                } else {

                    console.log(
                        'User is not logged in. Logging in for cleanup...'
                    );

                    // Login with the newly registered account
                    await loginPage.login(
                        user.email,
                        user.password
                    );

                    // Verify login before deleting account
                    await loginPage.verifySuccessfulLogin();

                }

                // Check server availability before deletion
                if (await loginPage.isQueueFull()) {

                    serverOverloaded = true;

                    console.warn(
                        'Cleanup skipped because the website is overloaded.'
                    );

                } else {

                    // Delete account
                    console.log('Deleting test account...');

                    await signupPage.deleteAccount();

                    console.log(
                        'Registration test account deleted successfully.'
                    );

                }

            } catch (cleanupError) {

                const cleanupMessage = cleanupError instanceof Error
                    ? cleanupError.message
                    : String(cleanupError);

                if (cleanupMessage.includes('SERVER OVERLOAD')) {

                    serverOverloaded = true;

                    console.warn(
                        'Account cleanup interrupted because AutomationExercise is overloaded.'
                    );

                    console.warn(
                        'The test account may require manual deletion later.'
                    );

                } else {

                    console.error(
                        'Account cleanup failed:',
                        cleanupError
                    );

                    console.warn(
                        'The test account may require manual deletion.'
                    );

                    cleanupErrorToThrow = cleanupError;

                }

            }

        } else if (serverOverloaded && accountCreated) {

            console.warn(
                'Cleanup skipped because the website is overloaded.'
            );

            console.warn(
                'The test account may require manual deletion later.'
            );

        } else if (!accountCreated) {

            console.log(
                'Account creation was not confirmed. Cleanup skipped.'
            );

        }

    }

    // STEP 10: Report server overload
    if (serverOverloaded) {

        test.skip(
            true,
            'Server overload prevented complete registration test execution.'
        );

    }

    // STEP 11: Report unexpected cleanup errors
    if (cleanupErrorToThrow) {

        throw cleanupErrorToThrow;

    }

});
