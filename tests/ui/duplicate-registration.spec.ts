
import { test } from '../../src/fixtures/ui.fixture';
import { createUser } from '../../src/test-data/userFactory';

test('TC-02: Verify registration fails with an existing email', async ({
    page,
    homePage,
    loginPage,
    signupPage
}) => {

    test.setTimeout(180000);

    const user = createUser();

    let accountCreated = false;
    let serverOverloaded = false;
    let cleanupErrorToThrow: unknown;

    try {

        // STEP 1: Open homepage
        await homePage.openHomePage();

        // STEP 2: Open Signup / Login page
        await homePage.openLoginPage();

        await loginPage.verifySignupSectionLoaded();

        // STEP 3: Register a new user
        await loginPage.startSignup(user.name, user.email);

        // STEP 4: Complete registration
        await signupPage.verifyAccountInformationPage();

        await signupPage.completeRegistration(user);

        // STEP 5: Verify account creation
        await signupPage.verifyAccountCreated();

        accountCreated = true;

        console.log('Account registration completed successfully.');

        // STEP 6: Continue after registration
        await signupPage.continueAfterRegistration();

        await loginPage.verifyLoggedInAs(user.name);

        // STEP 7: Logout
        await loginPage.logout();

        // STEP 8: Open signup page again
        await homePage.openLoginPage();

        await loginPage.verifySignupSectionLoaded();

        // STEP 9: Submit the same email again
        console.log('Submitting duplicate email...');

        await loginPage.submitSignup(user.name, user.email);

        // STEP 10: Check duplicate error or server overload
        console.log('Checking duplicate email response...');

        const result = await Promise.race([

            loginPage.signupError.waitFor({
                state: 'visible',
                timeout: 30000
            }).then(() => 'duplicate-error'),

            page.getByText(
                /This website is under heavy load[\s\S]*queue full/i
            ).waitFor({
                state: 'visible',
                timeout: 30000
            }).then(() => 'queue-full')

        ]).catch(async () => {

            if (await loginPage.isQueueFull()) {
                return 'queue-full';
            }

            return 'timeout';

        });

        if (result === 'queue-full') {

            serverOverloaded = true;

            console.warn(
                'SERVER OVERLOAD: Duplicate registration could not be verified.'
            );

        } else if (result === 'timeout') {

            throw new Error(
                'Duplicate email validation timed out. Neither the expected ' +
                'duplicate email message nor queue-full message appeared.'
            );

        } else {

            // STEP 11: Verify duplicate email error
            await loginPage.verifyDuplicateEmailError();

            console.log('Duplicate email validation passed.');

        }

    } catch (error) {

        const message = error instanceof Error
            ? error.message
            : String(error);

        if (message.includes('SERVER OVERLOAD')) {

            serverOverloaded = true;

            console.warn(
                'Test interrupted because AutomationExercise is overloaded.'
            );

        } else {

            // Preserve genuine functional test failures
            throw error;

        }

    } finally {

        // STEP 12: Cleanup
        if (accountCreated && !serverOverloaded) {

            console.log('Starting duplicate-registration test cleanup...');

            try {

                // Open login page
                await loginPage.navigate('/login');

                // Check whether the user is already logged in
                const isLogoutVisible = await loginPage.logoutLink
                    .isVisible()
                    .catch(() => false);

                if (isLogoutVisible) {

                    console.log('User is logged in. Logging out first.');

                    await loginPage.logout();

                }

                // Check server availability before cleanup
                if (await loginPage.isQueueFull()) {

                    serverOverloaded = true;

                    console.warn(
                        'Cleanup skipped: Website is overloaded.'
                    );

                } else {

                    console.log('Logging in for account cleanup...');

                    await loginPage.login(
                        user.email,
                        user.password
                    );

                    await loginPage.verifySuccessfulLogin();

                    // Delete test account
                    console.log('Deleting test account...');

                    await signupPage.deleteAccount();

                    console.log(
                        'Test account deleted successfully.'
                    );

                }

            } catch (cleanupError) {

                const cleanupMessage = cleanupError instanceof Error
                    ? cleanupError.message
                    : String(cleanupError);

                if (cleanupMessage.includes('SERVER OVERLOAD')) {

                    serverOverloaded = true;

                    console.warn(
                        'Cleanup interrupted because AutomationExercise is overloaded.'
                    );

                    console.warn(
                        'The test account may require manual deletion later.'
                    );

                } else {

                    console.error(
                        'Test cleanup failed:',
                        cleanupError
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

    // STEP 13: Report environmental failure accurately
    if (serverOverloaded) {

        test.skip(
            true,
            'AutomationExercise server overload prevented complete test execution.'
        );

    }

    // STEP 14: Report unexpected cleanup failures
    if (cleanupErrorToThrow) {

        throw cleanupErrorToThrow;

    }

});

