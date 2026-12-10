
import type { APIResponse } from '@playwright/test';
import { ApiClient } from './ApiClient';

export class ProductApi {
    constructor(private readonly apiClient: ApiClient) {}

    // Get all products.
    async getAllProducts(): Promise<APIResponse> {
        return this.apiClient.get('productsList');
    }

async getProductsUsingPost(): Promise<APIResponse> {
    return this.apiClient.post('productsList', {});
}

    // Search products by keyword.
    async searchProducts(keyword: string): Promise<APIResponse> {
        return this.apiClient.post('searchProduct', {
            search_product: keyword,
        });
    }
}
