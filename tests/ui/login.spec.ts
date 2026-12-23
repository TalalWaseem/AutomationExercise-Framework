
import { test } from '../../src/fixtures/ui.fixture';
import { createUser } from '../../src/test-data/userFactory';

test('TC-03: Verify valid and invalid login credentials', async ({
    homePage,
    loginPage,
    signupPage
}) => {

    test.setTimeout(180000);

    const user = createUser();

    let serverOverloaded = false;
    let serverOverloadMessage = '';
    let accountCreated = false;
    let cleanupErrorToThrow: unknown;

    try {

        // STEP 1: Open homepage
        console.log('STEP 1: Opening homepage');

        await homePage.openHomePage();

        // STEP 2: Open Signup / Login page
        console.log('STEP 2: Opening login page');

        await homePage.openLoginPage();

        await loginPage.verifySignupSectionLoaded();

        // STEP 3: Create a new test account
        console.log('STEP 3: Creating a new test account');

        await loginPage.startSignup(user.name, user.email);

        await signupPage.verifyAccountInformationPage();

        await signupPage.completeRegistration(user);

        // STEP 4: Verify account creation
        console.log('STEP 4: Verifying account creation');

        await signupPage.verifyAccountCreated();

        accountCreated = true;

        console.log('Account registration completed successfully.');

        // STEP 5: Continue after registration
        console.log('STEP 5: Continuing after registration');

        await signupPage.continueAfterRegistration(user.name);

        await loginPage.verifyLoggedInAs(user.name);

        // STEP 6: Logout after registration
        console.log('STEP 6: Logging out after registration');

        await loginPage.logout();

        // STEP 7: Login with valid credentials
        console.log('STEP 7: Testing login with valid credentials');

        await homePage.openLoginPage();

        await loginPage.verifyLoginPageLoaded();

        await loginPage.login(user.email, user.password);

        await loginPage.verifyLoggedInAs(user.name);

        console.log('Valid login test passed.');

        // STEP 8: Logout after successful login
        console.log('STEP 8: Logging out after successful login');

        await loginPage.logout();

        // STEP 9: Login with invalid credentials
        console.log('STEP 9: Testing invalid login credentials');

        await homePage.openLoginPage();

        await loginPage.verifyLoginPageLoaded();

        await loginPage.login(
            user.email,
            'IncorrectPassword@123'
        );

        // STEP 10: Verify invalid login error
        console.log('STEP 10: Verifying invalid login error');

        await loginPage.verifyLoginError();

        console.log('Invalid login test passed.');

    } catch (error) {

        const message = error instanceof Error
            ? error.message
            : String(error);

        if (message.includes('SERVER OVERLOAD')) {

            serverOverloaded = true;
            serverOverloadMessage = message;

            console.error(
                'TC-03 interrupted because AutomationExercise is overloaded.'
            );

            console.error('Infrastructure error:', message);

        } else {

            // Preserve genuine functional failures
            throw error;

        }

    } finally {

        // STEP 11: Cleanup
        if (accountCreated && !serverOverloaded) {

            console.log('Starting login test account cleanup...');

            try {

                // Navigate to login page
                await loginPage.navigate('/login');

                // Check whether the user is already logged in
                const isLogoutVisible = await loginPage.logoutLink
                    .isVisible()
                    .catch(() => false);

                if (isLogoutVisible) {

                    console.log(
                        'User is logged in. Logging out before cleanup.'
                    );

                    await loginPage.logout();

                }

                // Check server availability before cleanup
                if (await loginPage.isQueueFull()) {

                    serverOverloaded = true;
                    serverOverloadMessage =
                        'SERVER OVERLOAD: Queue-full message detected during cleanup.';

                    console.warn(
                        'Cleanup skipped because the website is overloaded.'
                    );

                } else {

                    // Login with the account created by this test
                    console.log('Logging in for account cleanup...');

                    await loginPage.login(
                        user.email,
                        user.password
                    );

                    await loginPage.verifySuccessfulLogin();

                    // Delete account
                    console.log('Deleting test account...');

                    await signupPage.deleteAccount();

                    console.log(
                        'Login test account deleted successfully.'
                    );

                }

            } catch (cleanupError) {

                const cleanupMessage = cleanupError instanceof Error
                    ? cleanupError.message
                    : String(cleanupError);

                if (cleanupMessage.includes('SERVER OVERLOAD')) {

                    serverOverloaded = true;
                    serverOverloadMessage = cleanupMessage;

                    console.warn(
                        'Cleanup interrupted because AutomationExercise is overloaded.'
                    );

                    console.warn(
                        'The test account may require manual deletion later.'
                    );

                } else {

                    console.error(
                        'Login test cleanup failed:',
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

    // STEP 12: Report infrastructure failure
    if (serverOverloaded) {

        throw new Error(
            'INFRASTRUCTURE FAILURE: TC-03 could not complete because ' +
            'AutomationExercise was overloaded.\n' +
            `Details: ${serverOverloadMessage}`
        );

    }

    // STEP 13: Report unexpected cleanup errors
    if (cleanupErrorToThrow) {

        throw cleanupErrorToThrow;

    }

});
