
import { test, expect } from '../../src/fixtures/api.fixture';

// TC-API-03: Verify all brands list API
test('TC-API-03: Verify all brands list API', async ({
    brandApi,
}) => {
    // Send GET request to brandsList endpoint.
    const response = await brandApi.getAllBrands();

    // Verify HTTP response status.
    expect(response.status()).toBe(200);

    // Parse response JSON.
    const body = await response.json();

    // Verify API business response code.
    expect(body.responseCode).toBe(200);

    // Verify brands array exists.
    expect(body.brands).toBeInstanceOf(Array);

    // Verify brand list is not empty.
    expect(body.brands.length).toBeGreaterThan(0);

    // Verify the structure of the first brand.
    expect(body.brands[0]).toEqual(
        expect.objectContaining({
            id: expect.any(Number),
            brand: expect.any(String),
        })
    );
});
