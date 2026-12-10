
import {
    request,
    type APIRequestContext,
    type APIResponse,
} from '@playwright/test';

export class ApiClient {
    private readonly context: APIRequestContext;

    private constructor(context: APIRequestContext) {
        this.context = context;
    }

    /**
     * Creates a reusable API request context.
     */
    static async create(): Promise<ApiClient> {
        const baseURL = process.env.API_BASE_URL;

        if (!baseURL) {
            throw new Error(
                'API_BASE_URL is missing from the environment configuration.'
            );
        }

        // Ensure relative API endpoints resolve correctly.
        const normalizedBaseURL = baseURL.endsWith('/')
            ? baseURL
            : `${baseURL}/`;

        const context = await request.newContext({
            baseURL: normalizedBaseURL,
            extraHTTPHeaders: {
                Accept: 'application/json',
            },
        });

        return new ApiClient(context);
    }

    /**
     * Sends a GET request.
     */
    async get(endpoint: string): Promise<APIResponse> {
        return this.context.get(endpoint);
    }

    /**
     * Sends a POST request using form-urlencoded data.
     */
    async post(
        endpoint: string,
        formData: Record<string, string | number | boolean>
    ): Promise<APIResponse> {
        return this.context.post(endpoint, {
            form: formData,
        });
    }

    /**
     * Sends a PUT request using form-urlencoded data.
     */
    async put(
        endpoint: string,
        formData: Record<string, string | number | boolean>
    ): Promise<APIResponse> {
        return this.context.put(endpoint, {
            form: formData,
        });
    }

    /**
     * Sends a DELETE request.
     */
    
async delete(
    endpoint: string,
    formData?: Record<string, string | number | boolean>
): Promise<APIResponse> {
    return this.context.delete(endpoint, {
        form: formData,
    });
}


    /**
     * Releases API request resources.
     */
    async dispose(): Promise<void> {
        await this.context.dispose();
    }
}
