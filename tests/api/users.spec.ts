
import { test, expect } from '../../src/fixtures/api.fixture';
import { randomUUID } from 'node:crypto';

// TC-API-04: Verify login with invalid credentials
test('TC-API-04: Verify login with invalid credentials', async ({
    userApi,
}) => {
    const email = 'invaliduser@example.com';
    const password = 'WrongPassword123';

    const response = await userApi.verifyLogin(email, password);

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.responseCode).toBe(404);
    expect(body.message).toBe('User not found!');
});

// TC-API-05: Verify user account creation
test('TC-API-05: Verify user account creation API', async ({
    userApi,
}) => {
    const email = `api-test-${randomUUID()}@example.com`;
    const password = 'TestPassword123';

    const accountData: Record<string, string> = {
        name: 'API Test User',
        email,
        password,
        title: 'Mr',
        birth_date: '15',
        birth_month: '6',
        birth_year: '1995',
        firstname: 'API',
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
        const response = await userApi.createAccount(accountData);

        expect(response.status()).toBe(200);

        const body = await response.json();

        expect(body.responseCode).toBe(201);
        expect(body.message).toBe('User created!');

        accountCreated = true;
    } finally {
        if (accountCreated) {
            const deleteResponse = await userApi.deleteAccount(
                email,
                password
            );

            expect(deleteResponse.status()).toBe(200);

            const deleteBody = await deleteResponse.json();

            expect(deleteBody.responseCode).toBe(200);
            expect(deleteBody.message).toBe('Account deleted!');
        }
    }
});

// TC-API-06: Verify user details by email
test('TC-API-06: Verify user details API', async ({
    userApi,
}) => {
    const email = `api-details-${randomUUID()}@example.com`;
    const password = 'TestPassword123';

    const accountData: Record<string, string> = {
        name: 'API Details User',
        email,
        password,
        title: 'Mr',
        birth_date: '15',
        birth_month: '6',
        birth_year: '1995',
        firstname: 'API',
        lastname: 'Details',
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
        // Create temporary test account.
        const createResponse = await userApi.createAccount(accountData);

        expect(createResponse.status()).toBe(200);

        const createBody = await createResponse.json();

        expect(createBody.responseCode).toBe(201);
        expect(createBody.message).toBe('User created!');

        accountCreated = true;

        // Retrieve user details using email.
        const detailsResponse =
            await userApi.getUserDetailByEmail(email);

        expect(detailsResponse.status()).toBe(200);

        const detailsBody = await detailsResponse.json();

        expect(detailsBody.responseCode).toBe(200);

        expect(detailsBody.user).toEqual(
            expect.objectContaining({
                name: 'API Details User',
                email,
                first_name: 'API',
                last_name: 'Details',
            })
        );
    } finally {
        // Clean up temporary account.
        if (accountCreated) {
            const deleteResponse = await userApi.deleteAccount(
                email,
                password
            );

            expect(deleteResponse.status()).toBe(200);

            const deleteBody = await deleteResponse.json();

            expect(deleteBody.responseCode).toBe(200);
            expect(deleteBody.message).toBe('Account deleted!');
        }
    }
});

// TC-API-07: Verify user account update
test('TC-API-07: Verify user account update API', async ({
    userApi,
}) => {
    const email = `api-update-${randomUUID()}@example.com`;
    const password = 'TestPassword123';

    const accountData: Record<string, string> = {
        name: 'API Update User',
        email,
        password,
        title: 'Mr',
        birth_date: '15',
        birth_month: '6',
        birth_year: '1995',
        firstname: 'API',
        lastname: 'Updater',
        company: 'Original QA Company',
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
        // Create temporary account.
        const createResponse = await userApi.createAccount(accountData);

        expect(createResponse.status()).toBe(200);

        const createBody = await createResponse.json();

        expect(createBody.responseCode).toBe(201);
        expect(createBody.message).toBe('User created!');

        accountCreated = true;

        // Prepare updated account information.
        const updatedAccountData: Record<string, string> = {
            ...accountData,
            name: 'Updated API User',
            company: 'Updated QA Company',
        };

        // Update account.
        const updateResponse =
            await userApi.updateAccount(updatedAccountData);

        expect(updateResponse.status()).toBe(200);

        const updateBody = await updateResponse.json();

        expect(updateBody.responseCode).toBe(200);
        expect(updateBody.message).toBe('User updated!');

        // Retrieve account details to verify the update.
        const detailsResponse =
            await userApi.getUserDetailByEmail(email);

        expect(detailsResponse.status()).toBe(200);

        const detailsBody = await detailsResponse.json();

        expect(detailsBody.responseCode).toBe(200);

        expect(detailsBody.user).toEqual(
            expect.objectContaining({
                name: 'Updated API User',
                email,
            })
        );
    } finally {
        // Delete temporary account.
        if (accountCreated) {
            const deleteResponse = await userApi.deleteAccount(
                email,
                password
            );

            expect(deleteResponse.status()).toBe(200);

            const deleteBody = await deleteResponse.json();

            expect(deleteBody.responseCode).toBe(200);
            expect(deleteBody.message).toBe('Account deleted!');
        }
    }
});

// TC-API-08: Verify user account deletion API
test('TC-API-08: Verify user account deletion API', async ({
    userApi,
}) => {
    const email = `api-delete-${randomUUID()}@example.com`;
    const password = 'TestPassword123';

    const accountData: Record<string, string> = {
        name: 'API Delete User',
        email,
        password,
        title: 'Mr',
        birth_date: '15',
        birth_month: '6',
        birth_year: '1995',
        firstname: 'API',
        lastname: 'Delete',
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
        // Create temporary account.
        const createResponse = await userApi.createAccount(accountData);

        expect(createResponse.status()).toBe(200);

        const createBody = await createResponse.json();

        expect(createBody.responseCode).toBe(201);
        expect(createBody.message).toBe('User created!');

        accountCreated = true;

        // Delete temporary account.
        const deleteResponse = await userApi.deleteAccount(
            email,
            password
        );

        expect(deleteResponse.status()).toBe(200);

        const deleteBody = await deleteResponse.json();

        expect(deleteBody.responseCode).toBe(200);
        expect(deleteBody.message).toBe('Account deleted!');

        accountCreated = false;
    } finally {
        // Cleanup if deletion did not complete.
        if (accountCreated) {
            const cleanupResponse = await userApi.deleteAccount(
                email,
                password
            );

            expect(cleanupResponse.status()).toBe(200);

            const cleanupBody = await cleanupResponse.json();

            expect(cleanupBody.responseCode).toBe(200);
            expect(cleanupBody.message).toBe('Account deleted!');
        }
    }
});

// TC-API-09: Verify login with valid credentials
test('TC-API-09: Verify login with valid credentials', async ({
    userApi,
}) => {
    const email = `api-login-${randomUUID()}@example.com`;
    const password = 'TestPassword123';

    const accountData: Record<string, string> = {
        name: 'API Login User',
        email,
        password,
        title: 'Mr',
        birth_date: '15',
        birth_month: '6',
        birth_year: '1995',
        firstname: 'API',
        lastname: 'Login',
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
        // Create temporary account.
        const createResponse = await userApi.createAccount(accountData);

        expect(createResponse.status()).toBe(200);

        const createBody = await createResponse.json();

        expect(createBody.responseCode).toBe(201);
        expect(createBody.message).toBe('User created!');

        accountCreated = true;

        // Verify login with valid credentials.
        const loginResponse = await userApi.verifyLogin(
            email,
            password
        );

        expect(loginResponse.status()).toBe(200);

        const loginBody = await loginResponse.json();

        expect(loginBody.responseCode).toBe(200);
        expect(loginBody.message).toBe('User exists!');
    } finally {
        // Delete temporary account.
        if (accountCreated) {
            const deleteResponse = await userApi.deleteAccount(
                email,
                password
            );

            expect(deleteResponse.status()).toBe(200);

            const deleteBody = await deleteResponse.json();

            expect(deleteBody.responseCode).toBe(200);
            expect(deleteBody.message).toBe('Account deleted!');
        }
    }
});

// TC-API-10: Verify login API with missing parameters
test('TC-API-10: Verify login API with missing parameters', async ({
    userApi,
}) => {
    // Submit login request with empty email and password.
    const response = await userApi.verifyLogin('', '');

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.responseCode).toBe(404);
    expect(body.message).toBe('User not found!');
});

// TC-API-11: Verify account creation with duplicate email
test('TC-API-11: Verify account creation with duplicate email', async ({
    userApi,
}) => {
    const email = `api-duplicate-${randomUUID()}@example.com`;
    const password = 'TestPassword123';

    const accountData: Record<string, string> = {
        name: 'API Duplicate User',
        email,
        password,
        title: 'Mr',
        birth_date: '15',
        birth_month: '6',
        birth_year: '1995',
        firstname: 'API',
        lastname: 'Duplicate',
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
        // Create original account.
        const createResponse = await userApi.createAccount(accountData);

        expect(createResponse.status()).toBe(200);

        const createBody = await createResponse.json();

        expect(createBody.responseCode).toBe(201);
        expect(createBody.message).toBe('User created!');

        accountCreated = true;

        // Attempt to create another account using the same email.
        const duplicateResponse = await userApi.createAccount({
            ...accountData,
            name: 'Duplicate API User',
        });

        expect(duplicateResponse.status()).toBe(200);

        const duplicateBody = await duplicateResponse.json();

        expect(duplicateBody.responseCode).toBe(400);
        expect(duplicateBody.message).toBe('Email already exists!');
    } finally {
        // Delete original account.
        if (accountCreated) {
            const deleteResponse = await userApi.deleteAccount(
                email,
                password
            );

            expect(deleteResponse.status()).toBe(200);

            const deleteBody = await deleteResponse.json();

            expect(deleteBody.responseCode).toBe(200);
            expect(deleteBody.message).toBe('Account deleted!');
        }
    }
});

// TC-API-12: Verify account update with invalid credentials
test('TC-API-12: Verify account update with invalid credentials', async ({
    userApi,
}) => {
    const accountData: Record<string, string> = {
        name: 'Invalid API User',
        email: `api-invalid-${randomUUID()}@example.com`,
        password: 'WrongPassword123',
        title: 'Mr',
        birth_date: '15',
        birth_month: '6',
        birth_year: '1995',
        firstname: 'Invalid',
        lastname: 'User',
        company: 'QA Automation',
        address1: '123 Test Street',
        address2: 'Test Area',
        country: 'United States',
        zipcode: '10001',
        state: 'New York',
        city: 'New York',
        mobile_number: '1234567890',
    };

    const response = await userApi.updateAccount(accountData);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Update API response:', body);

    expect(body.responseCode).toBe(404);
    expect(body.message).toBe('Account not found!');
});

// TC-API-13: Verify account deletion with invalid credentials
test('TC-API-13: Verify account deletion with invalid credentials', async ({
    userApi,
}) => {
    const email = `api-invalid-delete-${randomUUID()}@example.com`;
    const password = 'WrongPassword123';

    const response = await userApi.deleteAccount(email, password);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Delete API response:', body);

    expect(body.responseCode).toBe(404);
    expect(body.message).toBe('Account not found!');
});

// TC-API-14: Verify user details with invalid email
test('TC-API-14: Verify user details API with invalid email', async ({
    userApi,
}) => {
    const email = `api-missing-user-${randomUUID()}@example.com`;

    const response = await userApi.getUserDetailByEmail(email);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('User details API response:', body);

    expect(body.responseCode).toBe(404);
    expect(body.message).toBe(
        'Account not found with this email, try another email!'
    );
});
