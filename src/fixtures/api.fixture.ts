
import { test as base, expect } from '@playwright/test';

import { ApiClient } from '../api/ApiClient';
import { ProductApi } from '../api/ProductApi';
import { BrandApi } from '../api/BrandApi';
import { UserApi } from '../api/UserApi';

// Test-scoped API fixtures.
type ApiFixtures = {
    apiClient: ApiClient;
    productApi: ProductApi;
    brandApi: BrandApi;
    userApi: UserApi;
};

// Worker-scoped fixtures.
type ApiWorkerFixtures = {
    apiAvailability: void;
};

export const test = base.extend<ApiFixtures, ApiWorkerFixtures>({

    // Check API availability once per worker.
    apiAvailability: [
        async ({}, use) => {
            const apiClient = await ApiClient.create();

            try {
                console.log('Checking API server availability...');

                const response = await apiClient.get('productsList');

                try {
                    const status = response.status();

                    if (status !== 200) {
                        const responseBody = await response.text();
                        const responseHeaders = response.headers();

                        console.error(
                            'API preflight diagnostic information:'
                        );
                        console.error('HTTP status:', status);
                        console.error(
                            'Server:',
                            responseHeaders['server'] ?? 'Not provided'
                        );
                        console.error(
                            'Content-Type:',
                            responseHeaders['content-type'] ?? 'Not provided'
                        );
                        console.error(
                            'CF-Ray:',
                            responseHeaders['cf-ray'] ?? 'Not provided'
                        );
                        console.error(
                            'Response body:',
                            responseBody.substring(0, 1500)
                        );

                        throw new Error(
                            `API preflight failed. Expected HTTP 200, ` +
                            `received HTTP ${status}.`
                        );
                    }

                    const body = await response.json();

                    if (body.responseCode !== 200) {
                        console.error(
                            'API preflight returned an unexpected responseCode:',
                            body.responseCode
                        );
                        console.error('Response body:', body);

                        throw new Error(
                            `API preflight failed. Expected responseCode 200, ` +
                            `received ${body.responseCode}.`
                        );
                    }

                    console.log(
                        'API availability check passed. HTTP status: 200.'
                    );

                } finally {
                    await response.dispose();
                }

                await use();

            } catch (error) {
                console.error(
                    'API availability check failed. API tests cannot safely proceed.'
                );

                throw error;

            } finally {
                await apiClient.dispose();
            }
        },
        {
            scope: 'worker',
            auto: true,
        },
    ],

    // Create and dispose the API client for each test.
    apiClient: async ({}, use) => {
        const apiClient = await ApiClient.create();

        try {
            await use(apiClient);
        } finally {
            await apiClient.dispose();
        }
    },

    // Product API fixture.
    productApi: async ({ apiClient }, use) => {
        await use(new ProductApi(apiClient));
    },

    // Brand API fixture.
    brandApi: async ({ apiClient }, use) => {
        await use(new BrandApi(apiClient));
    },

    // User API fixture.
    userApi: async ({ apiClient }, use) => {
        await use(new UserApi(apiClient));
    },

});

export { expect };
