
import { test } from '../../src/fixtures/ui.fixture';
import { createUser } from '../../src/test-data/userFactory';

test('TC-02: Verify registration fails with an existing email', async ({
    homePage,
    loginPage,
    signupPage
}) => {

    test.setTimeout(180000);

    const user = createUser();

    let accountCreated = false;
    let infrastructureErrorToThrow: unknown;
    let cleanupErrorToThrow: unknown;

    try {

        // STEP 1: Open homepage
        console.log('STEP 1: Opening homepage');

        await homePage.openHomePage();

        // STEP 2: Open Signup / Login page
        console.log('STEP 2: Opening Signup / Login page');

        await homePage.openLoginPage();

        await loginPage.verifySignupSectionLoaded();

        // STEP 3: Register a new user
        console.log('STEP 3: Registering a new user');

        await loginPage.startSignup(user.name, user.email);

        // STEP 4: Complete registration
        console.log('STEP 4: Completing account registration');

        await signupPage.verifyAccountInformationPage();

        await signupPage.completeRegistration(user);

        // STEP 5: Verify account creation
        console.log('STEP 5: Verifying account creation');

        await signupPage.verifyAccountCreated();

        accountCreated = true;

        console.log('Account registration completed successfully.');

        // STEP 6: Continue after registration
        console.log('STEP 6: Continuing after registration');

        await signupPage.continueAfterRegistration(user.name);

        // STEP 7: Verify logged-in user
        await loginPage.verifyLoggedInAs(user.name);

        // STEP 8: Logout
        console.log('STEP 8: Logging out');

        await loginPage.logout();

        // STEP 9: Open Signup / Login page again
        console.log('STEP 9: Reopening Signup / Login page');

        await homePage.openLoginPage();

        await loginPage.verifySignupSectionLoaded();

        // STEP 10: Submit the same email address again
        console.log('STEP 10: Submitting the existing email address');

        await loginPage.submitSignup(user.name, user.email);

        // STEP 11: Verify duplicate email validation
        console.log('STEP 11: Verifying duplicate email error');

        await loginPage.verifyDuplicateEmailError();

        console.log(
            'TC-02 PASSED: Duplicate email registration was rejected successfully.'
        );

    } catch (error) {

        // Distinguish infrastructure failures from functional failures
        if (loginPage.isInfrastructureFailure(error)) {

            infrastructureErrorToThrow = error;

            console.warn(
                'TC-02 interrupted by an AutomationExercise infrastructure failure.'
            );

            console.warn(
                error instanceof Error ? error.message : String(error)
            );

        } else {

            // Preserve genuine functional test failures
            throw error;

        }

    } finally {

        // STEP 12: Cleanup the test account
        if (accountCreated && !infrastructureErrorToThrow) {

            console.log(
                'Starting duplicate-registration test cleanup...'
            );

            try {

                // Navigate to the login page
                await loginPage.navigate('/login');

                // Check whether the user is already logged in
                const isLogoutVisible = await loginPage.logoutLink
                    .isVisible()
                    .catch(() => false);

                if (isLogoutVisible) {

                    console.log(
                        'User is already logged in. Proceeding with account deletion.'
                    );

                } else {

                    console.log(
                        'User is logged out. Logging in for account cleanup...'
                    );

                    // Verify login page before entering credentials
                    await loginPage.verifyLoginPageLoaded();

                    // Login with the newly registered account
                    await loginPage.login(
                        user.email,
                        user.password
                    );

                    // Verify successful login
                    await loginPage.verifySuccessfulLogin();

                }

                // Check page health before deleting the account
                await loginPage.assertPageIsHealthy();

                // Delete the test account
                console.log('Deleting test account...');

                await signupPage.deleteAccount();

                console.log(
                    'Test account deleted successfully.'
                );

            } catch (cleanupError) {

                if (loginPage.isInfrastructureFailure(cleanupError)) {

                    infrastructureErrorToThrow = cleanupError;

                    console.warn(
                        'Cleanup interrupted by an AutomationExercise infrastructure failure.'
                    );

                    console.warn(
                        'The test account may require manual deletion later.'
                    );

                } else {

                    console.error(
                        'Test account cleanup failed:',
                        cleanupError
                    );

                    console.warn(
                        'The test account may require manual deletion.'
                    );

                    cleanupErrorToThrow = cleanupError;

                }

            }

        } else if (accountCreated && infrastructureErrorToThrow) {

            console.warn(
                'Cleanup skipped because an infrastructure failure occurred.'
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

    // STEP 13: Report infrastructure failures accurately
    if (infrastructureErrorToThrow) {

        throw infrastructureErrorToThrow;

    }

    // STEP 14: Report unexpected cleanup failures
    if (cleanupErrorToThrow) {

        throw cleanupErrorToThrow;

    }

});
