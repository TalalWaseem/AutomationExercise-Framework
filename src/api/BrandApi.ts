
import type { APIResponse } from '@playwright/test';
import { ApiClient } from './ApiClient';

export class BrandApi {
    constructor(private readonly apiClient: ApiClient) {}

    async getAllBrands(): Promise<APIResponse> {
        return this.apiClient.get('brandsList');
    }
}
