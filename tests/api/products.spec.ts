import { test, expect } from '../../src/fixtures/api.fixture';
import { randomUUID } from 'node:crypto';
import type { UserApi } from '../../src/api/UserApi';

// Helper: Create a temporary account for user API tests.
async function createTemporaryAccount(userApi: UserApi) {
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
        lastname: 'Test',
        company: 'QA Automation',
        address1: '123 Test Street',
        address2: 'Test Area',
        country: 'United States',
        zipcode: '10001',
        state: 'New York',
        city: 'New York',
        mobile_number: '1234567890',
    };

    const response = await userApi.createAccount(accountData);
    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.responseCode).toBe(201);
    expect(body.message).toBe('User created!');

    return { email, password };
}

// TC-API-01: Verify all products list API
test('TC-API-01: Verify all products list API', async ({ productApi }) => {
    const response = await productApi.getAllProducts();

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.responseCode).toBe(200);
    expect(body.products).toBeInstanceOf(Array);
    expect(body.products.length).toBeGreaterThan(0);

    expect(body.products[0]).toEqual(
        expect.objectContaining({
            id: expect.any(Number),
            name: expect.any(String),
            price: expect.any(String),
            brand: expect.any(String),
            category: expect.any(Object),
        })
    );
});

// TC-API-02: Verify product search API
test('TC-API-02: Verify product search API', async ({ productApi }) => {
    const searchKeyword = 'top';

    const response = await productApi.searchProducts(searchKeyword);

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.responseCode).toBe(200);
    expect(body.products).toBeInstanceOf(Array);
    expect(body.products.length).toBeGreaterThan(0);

    expect(body.products[0]).toEqual(
        expect.objectContaining({
            id: expect.any(Number),
            name: expect.any(String),
            price: expect.any(String),
            brand: expect.any(String),
            category: expect.any(Object),
        })
    );

    const matchingProducts = body.products.filter(
        (product: { name: string }) =>
            product.name.toLowerCase().includes(searchKeyword)
    );

    expect(matchingProducts.length).toBeGreaterThan(0);
});

// TC-API-15: Verify product search API with invalid keyword
test('TC-API-15: Verify product search API with invalid keyword', async ({ productApi }) => {
    const keyword = `NoProduct-${randomUUID()}`;

    const response = await productApi.searchProducts(keyword);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Product search API response:', body);

    expect(body).toHaveProperty('responseCode');
    expect(body).toHaveProperty('products');
    expect(body.products).toEqual([]);
});

// TC-API-16: Verify product search API with an empty search parameter
test('TC-API-16: Verify product search API with empty search parameter', async ({ productApi }) => {
    const response = await productApi.searchProducts('');

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Empty product search API response:', body);

    expect(body).toHaveProperty('responseCode', 200);
    expect(body).toHaveProperty('products');
    expect(Array.isArray(body.products)).toBe(true);
    expect(body.products.length).toBeGreaterThan(0);
});

// TC-API-17: Verify product search API with special characters
test('TC-API-17: Verify product search API with special characters', async ({ productApi }) => {
    const keyword = '!@#$%^&*()';

    const response = await productApi.searchProducts(keyword);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Special character product search response:', body);

    expect(body).toHaveProperty('responseCode');
    expect(body).toHaveProperty('products');
    expect(Array.isArray(body.products)).toBe(true);
});

// TC-API-18: Verify product search API with uppercase keyword
test('TC-API-18: Verify product search API with uppercase keyword', async ({ productApi }) => {
    const keyword = 'TOP';

    const response = await productApi.searchProducts(keyword);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Uppercase product search API response:', body);

    expect(body).toHaveProperty('responseCode', 200);
    expect(body).toHaveProperty('products');
    expect(Array.isArray(body.products)).toBe(true);
});

// TC-API-19: Verify product search API with lowercase keyword
test('TC-API-19: Verify product search API with lowercase keyword', async ({ productApi }) => {
    const keyword = 'top';

    const response = await productApi.searchProducts(keyword);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Lowercase product search API response:', body);

    expect(body).toHaveProperty('responseCode', 200);
    expect(body).toHaveProperty('products');
    expect(Array.isArray(body.products)).toBe(true);
    expect(body.products.length).toBeGreaterThan(0);
});

// TC-API-20: Verify product search API with numeric keyword
test('TC-API-20: Verify product search API with numeric keyword', async ({ productApi }) => {
    const keyword = '500';

    const response = await productApi.searchProducts(keyword);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Numeric product search API response:', body);

    expect(body).toHaveProperty('responseCode', 200);
    expect(body).toHaveProperty('products');
    expect(Array.isArray(body.products)).toBe(true);
});

// TC-API-21: Verify product search API with leading and trailing spaces
test('TC-API-21: Verify product search API with leading and trailing spaces', async ({ productApi }) => {
    const keyword = ' top ';

    const response = await productApi.searchProducts(keyword);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Whitespace product search API response:', body);

    expect(body).toHaveProperty('responseCode', 200);
    expect(body).toHaveProperty('products');
    expect(Array.isArray(body.products)).toBe(true);
});

// TC-API-22: Verify product search API with single-character keyword
test('TC-API-22: Verify product search API with single-character keyword', async ({ productApi }) => {
    const keyword = 'a';

    const response = await productApi.searchProducts(keyword);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Single-character product search API response:', body);

    expect(body).toHaveProperty('responseCode', 200);
    expect(body).toHaveProperty('products');
    expect(Array.isArray(body.products)).toBe(true);
});

// TC-API-23: Verify product search API with mixed alphanumeric keyword
test('TC-API-23: Verify product search API with mixed alphanumeric keyword', async ({ productApi }) => {
    const keyword = 'top123';

    const response = await productApi.searchProducts(keyword);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Mixed alphanumeric product search response:', body);

    expect(body).toHaveProperty('responseCode', 200);
    expect(body).toHaveProperty('products');
    expect(Array.isArray(body.products)).toBe(true);
});

// TC-API-24: Verify product search API with a long keyword
test('TC-API-24: Verify product search API with a long keyword', async ({ productApi }) => {
    const keyword = 'a'.repeat(500);

    const response = await productApi.searchProducts(keyword);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Long keyword product search response:', body);

    expect(body).toHaveProperty('responseCode');
    expect(body).toHaveProperty('products');
    expect(Array.isArray(body.products)).toBe(true);
});

// TC-API-25: Verify product search API with letters and special characters
test('TC-API-25: Verify product search API with letters and special characters', async ({ productApi }) => {
    const keyword = 'top@#$';

    const response = await productApi.searchProducts(keyword);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Letters and special characters search response:', body);

    expect(body).toHaveProperty('responseCode', 200);
    expect(body).toHaveProperty('products');
    expect(Array.isArray(body.products)).toBe(true);
});

// TC-API-26: Verify product search API with a hyphenated keyword
test('TC-API-26: Verify product search API with a hyphenated keyword', async ({ productApi }) => {
    const keyword = 'blue-top';

    const response = await productApi.searchProducts(keyword);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Hyphenated keyword product search response:', body);

    expect(body).toHaveProperty('responseCode', 200);
    expect(body).toHaveProperty('products');
    expect(Array.isArray(body.products)).toBe(true);
});

// TC-API-27: Verify product search API with an apostrophe
test('TC-API-27: Verify product search API with an apostrophe', async ({ productApi }) => {
    const keyword = "men's";

    const response = await productApi.searchProducts(keyword);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Apostrophe keyword product search response:', body);

    expect(body).toHaveProperty('responseCode', 200);
    expect(body).toHaveProperty('products');
    expect(Array.isArray(body.products)).toBe(true);
});

// TC-API-28: Verify product search API with a slash
test('TC-API-28: Verify product search API with a slash in the keyword', async ({ productApi }) => {
    const keyword = 'top/dress';

    const response = await productApi.searchProducts(keyword);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Slash keyword product search response:', body);

    expect(body).toHaveProperty('responseCode', 200);
    expect(body).toHaveProperty('products');
    expect(Array.isArray(body.products)).toBe(true);
});

// TC-API-29: Verify product search API with Unicode keyword
test('TC-API-29: Verify product search API with a Unicode keyword', async ({ productApi }) => {
    const keyword = 'töp';

    const response = await productApi.searchProducts(keyword);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Unicode keyword product search response:', body);

    expect(body).toHaveProperty('responseCode', 200);
    expect(body).toHaveProperty('products');
    expect(Array.isArray(body.products)).toBe(true);
});

// TC-API-30: Verify product search API with newline character
test('TC-API-30: Verify product search API with newline character', async ({ productApi }) => {
    const keyword = 'top\nshirt';

    const response = await productApi.searchProducts(keyword);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Newline keyword product search response:', body);

    expect(body).toHaveProperty('responseCode', 200);
    expect(body).toHaveProperty('products');
    expect(Array.isArray(body.products)).toBe(true);
});

// TC-API-31: Verify product search API with tab character
test('TC-API-31: Verify product search API with tab character', async ({ productApi }) => {
    const keyword = 'top\tshirt';

    const response = await productApi.searchProducts(keyword);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Tab character product search response:', body);

    expect(body).toHaveProperty('responseCode', 200);
    expect(body).toHaveProperty('products');
    expect(Array.isArray(body.products)).toBe(true);
});

// TC-API-32: Verify product search API with very long keyword
test('TC-API-32: Verify product search API with a very long keyword', async ({ productApi }) => {
    const keyword = 'a'.repeat(1000);

    const response = await productApi.searchProducts(keyword);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Long keyword product search response:', body);

    expect(body).toHaveProperty('responseCode', 200);
    expect(body).toHaveProperty('products');
    expect(Array.isArray(body.products)).toBe(true);
});

// TC-API-33: Verify product search API with a keyword containing a space
test('TC-API-33: Verify product search API with a keyword containing a space', async ({ productApi }) => {
    const keyword = 'blue top';

    const response = await productApi.searchProducts(keyword);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Product search response for keyword with space:', body);

    expect(body).toHaveProperty('responseCode', 200);
    expect(body.products).toBeInstanceOf(Array);
});

// TC-API-34: Verify product search API with leading space
test('TC-API-34: Verify product search API with a leading space', async ({ productApi }) => {
    const keyword = ' top';

    const response = await productApi.searchProducts(keyword);

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Leading space product search response:', body);

    expect(body).toHaveProperty('responseCode', 200);
    expect(body).toHaveProperty('products');
    expect(Array.isArray(body.products)).toBe(true);
});

// TC-API-35: Verify product search API response contains valid product details
test('TC-API-35: Verify product search API response contains valid product details', async ({ productApi }) => {
    const response = await productApi.searchProducts('top');

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Product details response:', body);

    expect(body).toHaveProperty('responseCode', 200);
    expect(body).toHaveProperty('products');
    expect(Array.isArray(body.products)).toBe(true);
    expect(body.products.length).toBeGreaterThan(0);

    const product = body.products[0];

    expect(product).toHaveProperty('id');
    expect(product).toHaveProperty('name');
    expect(product).toHaveProperty('price');
    expect(product).toHaveProperty('brand');

    expect(product.id).toBeTruthy();
    expect(product.name).toBeTruthy();
    expect(product.price).toBeTruthy();
    expect(product.brand).toBeTruthy();
});

// TC-API-36: Verify product search API returns multiple matching products
test('TC-API-36: Verify product search API returns multiple matching products', async ({ productApi }) => {
    const response = await productApi.searchProducts('top');

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Multiple matching products response:', body);

    expect(body).toHaveProperty('responseCode', 200);
    expect(body).toHaveProperty('products');
    expect(Array.isArray(body.products)).toBe(true);
    expect(body.products.length).toBeGreaterThan(1);

    for (const product of body.products) {
        expect(product.name).toBeTruthy();
    }
});

// TC-API-37: Verify product search API returns products with valid IDs
test('TC-API-37: Verify product search API returns products with valid IDs', async ({ productApi }) => {
    const response = await productApi.searchProducts('top');

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body).toHaveProperty('responseCode', 200);
    expect(Array.isArray(body.products)).toBe(true);
    expect(body.products.length).toBeGreaterThan(0);

    const productIds = body.products.map(
        (product: { id: number }) => product.id
    );

    for (const id of productIds) {
        expect(id).toBeTruthy();
        expect(Number.isInteger(id)).toBe(true);
    }

    expect(new Set(productIds).size).toBe(productIds.length);
});

// TC-API-38: Verify product search API returns products with valid prices
test('TC-API-38: Verify product search API returns products with valid prices', async ({ productApi }) => {
    const response = await productApi.searchProducts('top');

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body).toHaveProperty('responseCode', 200);
    expect(Array.isArray(body.products)).toBe(true);
    expect(body.products.length).toBeGreaterThan(0);

    for (const product of body.products) {
        expect(product.price).toBeTruthy();

        const numericPrice = Number(
            String(product.price).replace(/[^0-9.]/g, '')
        );

        expect(Number.isFinite(numericPrice)).toBe(true);
        expect(numericPrice).toBeGreaterThan(0);
    }
});

// TC-API-39: Verify product search API returns products with valid brand names
test('TC-API-39: Verify product search API returns products with valid brand names', async ({ productApi }) => {
    const response = await productApi.searchProducts('top');

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body).toHaveProperty('responseCode', 200);
    expect(Array.isArray(body.products)).toBe(true);
    expect(body.products.length).toBeGreaterThan(0);

    for (const product of body.products) {
        expect(typeof product.brand).toBe('string');
        expect(product.brand.trim().length).toBeGreaterThan(0);
    }
});

// TC-API-40: Verify brands list API returns valid brand details
test('TC-API-40: Verify brands list API returns valid brand details', async ({ brandApi }) => {
    const response = await brandApi.getAllBrands();

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('Brands API response:', body);

    expect(body).toHaveProperty('responseCode', 200);
    expect(body).toHaveProperty('brands');
    expect(Array.isArray(body.brands)).toBe(true);
    expect(body.brands.length).toBeGreaterThan(0);

    for (const brand of body.brands) {
        expect(brand).toHaveProperty('id');
        expect(brand).toHaveProperty('brand');

        expect(Number.isInteger(brand.id)).toBe(true);
        expect(brand.brand).toBeTruthy();
        expect(typeof brand.brand).toBe('string');
    }

    const brandIds = body.brands.map(
        (brand: { id: number }) => brand.id
    );

    expect(new Set(brandIds).size).toBe(brandIds.length);
});

// TC-API-41: Verify all products have unique product IDs
test('TC-API-41: Verify all products have unique product IDs', async ({ productApi }) => {
    const response = await productApi.getAllProducts();

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body).toHaveProperty('responseCode', 200);
    expect(body.products).toBeInstanceOf(Array);
    expect(body.products.length).toBeGreaterThan(0);

    const productIds = body.products.map(
        (product: { id: number }) => product.id
    );

    for (const id of productIds) {
        expect(Number.isInteger(id)).toBe(true);
    }

    expect(new Set(productIds).size).toBe(productIds.length);
});

// TC-API-42: Verify brands list API returns brands with non-empty names
test('TC-API-42: Verify brands list API returns brands with non-empty names', async ({ brandApi }) => {
    const response = await brandApi.getAllBrands();

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body).toHaveProperty('responseCode', 200);
    expect(Array.isArray(body.brands)).toBe(true);
    expect(body.brands.length).toBeGreaterThan(0);

    for (const brand of body.brands) {
        expect(typeof brand.brand).toBe('string');
        expect(brand.brand.trim().length).toBeGreaterThan(0);
    }
});

// TC-API-43: Verify login API rejects empty email and password
test('TC-API-43: Verify login API rejects empty email and password', async ({ userApi }) => {
    const response = await userApi.verifyLogin('', '');

    const body = await response.json();

    console.log('Empty login credentials response:', body);

    expect(response.status()).toBe(200);
    expect(body).toHaveProperty('responseCode', 404);
    expect(body).toHaveProperty('message', 'User not found!');
});

// TC-API-44: Verify login API with invalid email format
test('TC-API-44: Verify login API with an invalid email format', async ({ userApi }) => {
    const response = await userApi.verifyLogin(
        'invalid-email-format',
        'TestPassword123!'
    );

    const body = await response.json();

    console.log('Invalid email format login response:', body);

    expect(body).toHaveProperty('responseCode');
    expect(body).toHaveProperty('message');
    expect(body.responseCode).not.toBe(200);
});

// TC-API-45: Verify login API rejects an incorrect password for an existing email
test('TC-API-45: Verify login API rejects an incorrect password for an existing email', async ({ userApi }) => {
    const { email, password } = await createTemporaryAccount(userApi);

    try {
        const response = await userApi.verifyLogin(
            email,
            'DefinitelyWrongPassword123!'
        );

        const body = await response.json();

        console.log('Incorrect password login response:', body);

        expect(response.status()).toBe(200);
        expect(body).toHaveProperty('responseCode', 404);
        expect(body).toHaveProperty('message', 'User not found!');
    } finally {
        const deleteResponse = await userApi.deleteAccount(email, password);

        expect(deleteResponse.status()).toBe(200);

        const deleteBody = await deleteResponse.json();

        expect(deleteBody.responseCode).toBe(200);
        expect(deleteBody.message).toBe('Account deleted!');
    }
});

// TC-API-46: Verify user details API with uppercase email
test('TC-API-46: Verify user details API with uppercase email', async ({ userApi }) => {
    const { email, password } = await createTemporaryAccount(userApi);

    try {
        const response = await userApi.getUserDetailByEmail(email.toUpperCase());

        const body = await response.json();

        console.log('Uppercase email user details response:', body);

        expect(response.status()).toBe(200);
        expect(body).toHaveProperty('responseCode', 404);
        expect(body).toHaveProperty(
            'message',
            'Account not found with this email, try another email!'
        );
    } finally {
        const deleteResponse = await userApi.deleteAccount(email, password);

        expect(deleteResponse.status()).toBe(200);

        const deleteBody = await deleteResponse.json();

        expect(deleteBody.responseCode).toBe(200);
        expect(deleteBody.message).toBe('Account deleted!');
    }
});



// TC-API-47: Verify user details API with leading and trailing spaces
test(
    'TC-API-47: Verify user details API with leading and trailing spaces',
    async ({ userApi }) => {
        const email = `api-spaces-${randomUUID()}@example.com`;
        const emailWithSpaces = ` ${email} `;

        const response = await userApi.getUserDetailByEmail(emailWithSpaces);

        console.log('HTTP status:', response.status());

        const responseText = await response.text();

        console.log(
            'Email with spaces response:',
            responseText.substring(0, 500)
        );

        // The API returns JSON text but may incorrectly label it as text/html.
        // Parse the response body instead of relying on the Content-Type header.
        let body: {
            responseCode?: number;
            message?: string;
        };

        try {
            body = JSON.parse(responseText);
        } catch {
            throw new Error(
                `API returned an invalid JSON response. ` +
                `Response: ${responseText.substring(0, 500)}`
            );
        }

        console.log('Parsed API response:', body);

        expect(response.status()).toBe(200);

        expect(body).toHaveProperty('responseCode', 404);

        expect(body).toHaveProperty(
            'message',
            'Account not found with this email, try another email!'
        );
    }
);



// TC-API-48: Verify user details API with a non-existent email
test('TC-API-48: Verify user details API with a non-existent email', async ({ userApi }) => {
    const email = `nonexistent_${Date.now()}@example.com`;

    const response = await userApi.getUserDetailByEmail(email);

    const body = await response.json();

    console.log('Non-existent email response:', body);

    expect(response.status()).toBe(200);
    expect(body).toHaveProperty('responseCode', 404);
    expect(body).toHaveProperty(
        'message',
        'Account not found with this email, try another email!'
    );
});

// TC-API-49: Verify account creation API with invalid email format
test('TC-API-49: Verify account creation API with invalid email format', async ({ userApi }) => {
    const accountData = {
        name: 'Invalid Email Test',
        email: 'invalid-email-format',
        password: 'TestPassword123!',
        title: 'Mr',
        birth_date: '10',
        birth_month: '5',
        birth_year: '1995',
        firstname: 'Invalid',
        lastname: 'Email',
        company: 'Test Company',
        address1: 'Test Address',
        address2: '',
        country: 'United States',
        zipcode: '12345',
        state: 'Test State',
        city: 'Test City',
        mobile_number: '1234567890',
    };

    const response = await userApi.createAccount(accountData);
    const body = await response.json();

    console.log('Invalid email account creation response:', body);

    expect(response.status()).toBe(200);
    expect(body).toHaveProperty('responseCode', 400);
    expect(body).toHaveProperty('message', 'Email already exists!');
});


// TC-API-50: Verify account creation API with empty email
test('TC-API-50: Verify account creation API with empty email', async ({ userApi }) => {
    const accountData = {
        name: 'Empty Email Test',
        email: '',
        password: 'TestPassword123!',
        title: 'Mr',
        birth_date: '10',
        birth_month: '5',
        birth_year: '1995',
        firstname: 'Empty',
        lastname: 'Email',
        company: 'Test Company',
        address1: 'Test Address',
        address2: '',
        country: 'United States',
        zipcode: '12345',
        state: 'Test State',
        city: 'Test City',
        mobile_number: '1234567890',
    };

    const response = await userApi.createAccount(accountData);
    const body = await response.json();

    console.log('Empty email account creation response:', body);

    expect(response.status()).toBe(200);
    expect(body).toHaveProperty('responseCode', 400);
    expect(body).toHaveProperty('message', 'Email already exists!');
});