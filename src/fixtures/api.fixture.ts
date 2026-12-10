
import { test as base, expect } from '@playwright/test';

import { ApiClient } from '../api/ApiClient';
import { ProductApi } from '../api/ProductApi';
import { BrandApi } from '../api/BrandApi';
import { UserApi } from '../api/UserApi';

// Define API fixtures.
type ApiFixtures = {
    apiClient: ApiClient;
    productApi: ProductApi;
    brandApi: BrandApi;
    userApi: UserApi;
};

export const test = base.extend<ApiFixtures>({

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
