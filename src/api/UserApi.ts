
import type { APIResponse } from '@playwright/test';
import { ApiClient } from './ApiClient';

export class UserApi {

    constructor(private readonly apiClient: ApiClient) {}

    /**
     * Verifies user login credentials.
     */
    async verifyLogin(
        email: string,
        password: string
    ): Promise<APIResponse> {

        return this.apiClient.post('verifyLogin', {
            email,
            password,
        });
    }

    /**
     * Creates a new user account.
     */
    async createAccount(
        accountData: Record<string, string>
    ): Promise<APIResponse> {

        return this.apiClient.post('createAccount', accountData);
    }

    /**
     * Deletes an existing user account.
     */
    async deleteAccount(
        email: string,
        password: string
    ): Promise<APIResponse> {

        return this.apiClient.delete('deleteAccount', {
            email,
            password,
        });
    }

    /**
     * Updates an existing user account.
     */
    async updateAccount(
        accountData: Record<string, string>
    ): Promise<APIResponse> {

        return this.apiClient.put('updateAccount', accountData);
    }

    /**
     * Retrieves user account details using email.
     */
    async getUserDetailByEmail(
        email: string
    ): Promise<APIResponse> {

        const params = new URLSearchParams({
            email
        });

        const endpoint = `getUserDetailByEmail?${params.toString()}`;

        console.log('User details API endpoint:', endpoint);

        return this.apiClient.get(endpoint);
    }
}
