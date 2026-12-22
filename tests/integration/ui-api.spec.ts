
import { mergeTests, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

import { test as apiTest } from '../../src/fixtures/api.fixture';
import { test as uiTest } from '../../src/fixtures/ui.fixture';

// Combine the existing API and UI fixtures.
const test = mergeTests(apiTest, uiTest);

// TC-INT-01: Create account through API and log in through UI.
test(
    'TC-INT-01: Verify API-created user can log in through the UI',
    async ({ userApi, homePage, loginPage }) => {

        const username = 'Integration Test User';
        const email = `integration-${randomUUID()}@example.com`;
        const password = 'TestPassword123';

        const accountData: Record<string, string> = {
            name: username,
            email,
            password,
            title: 'Mr',
            birth_date: '15',
            birth_month: '6',
            birth_year: '1995',
            firstname: 'Integration',
            lastname: 'Tester',
            company: 'QA Automation',
            address1: '123 Test Street',
            address2: 'Test Area',
            country: 'United States',
            zipcode: '10001',
            state: 'New York',
            city: 'New York',
            mobile_number: '1234567890',
        };

        let accountCreated = false;

        try {
            // STEP 1: Create a user account through the API.
            console.log('Creating test account through API...');
            console.log('Test email:', email);

            const createResponse =
                await userApi.createAccount(accountData);

            expect(createResponse.status()).toBe(200);

            const createBody = await createResponse.json();

            // Record successful creation before making further assertions,
            // so cleanup is still attempted if a later assertion fails.
            accountCreated = createBody.responseCode === 201;

            expect(createBody.responseCode).toBe(201);
            expect(createBody.message).toBe('User created!');

            console.log('API account creation successful.');

            // STEP 2: Open the login page through the UI.
            console.log('Opening login page through the UI...');

            await homePage.openLoginPage();

            // STEP 3: Log in using the API-created account.
            console.log('Logging in through the UI...');

            await loginPage.login(email, password);

            // STEP 4: Verify the logged-in username.
            await loginPage.verifyLoggedInAs(username);

            console.log(
                'Integration test passed: API-created account logged in through UI.'
            );

        } finally {
            // STEP 5: Delete the temporary account through the API.
            if (accountCreated) {
                console.log('Cleaning up integration test account...');

                const deleteResponse =
                    await userApi.deleteAccount(email, password);

                expect(deleteResponse.status()).toBe(200);

                const deleteBody = await deleteResponse.json();

                expect(deleteBody.responseCode).toBe(200);
                expect(deleteBody.message).toBe('Account deleted!');

                console.log('Integration test account deleted successfully.');
            }
        }
    }
);

export { expect };
