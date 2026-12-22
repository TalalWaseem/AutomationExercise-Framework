
import {
    request,
    type APIRequestContext,
    type APIResponse,
} from '@playwright/test';

export class ApiClient {
    private readonly context: APIRequestContext;

    private static readonly REQUEST_TIMEOUT = 30000;
    private static readonly MAX_GET_RETRIES = 2;
    private static readonly RETRY_DELAY_MS = 1000;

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
            timeout: ApiClient.REQUEST_TIMEOUT,
            extraHTTPHeaders: {
                Accept: 'application/json',
            },
        });

        return new ApiClient(context);
    }

    /**
     * Determines whether an error is likely to be a temporary
     * network or connection failure.
     */
    private isTemporaryNetworkError(error: unknown): boolean {
        if (!(error instanceof Error)) {
            return false;
        }

        return /timeout|timed out|ECONNRESET|ECONNREFUSED|ENOTFOUND|EAI_AGAIN|socket hang up|network error|connection reset|connection refused/i
            .test(error.message);
    }

    /**
     * Waits before retrying a temporary failure.
     */
    private async waitBeforeRetry(attempt: number): Promise<void> {
        const delay = ApiClient.RETRY_DELAY_MS * attempt;

        await new Promise<void>((resolve) => {
            setTimeout(resolve, delay);
        });
    }

    /**
     * Sends a GET request.
     *
     * Retries only temporary network errors and HTTP 502, 503,
     * or 504 responses. Functional assertions are not retried.
     */
    async get(endpoint: string): Promise<APIResponse> {
        for (
            let attempt = 1;
            attempt <= ApiClient.MAX_GET_RETRIES + 1;
            attempt++
        ) {
            try {
                const response = await this.context.get(endpoint);

                const isTemporaryServerError = [502, 503, 504]
                    .includes(response.status());

                if (
                    isTemporaryServerError &&
                    attempt <= ApiClient.MAX_GET_RETRIES
                ) {
                    console.warn(
                        `Temporary API response ${response.status()} for GET ${endpoint}. ` +
                        `Retrying (${attempt}/${ApiClient.MAX_GET_RETRIES})...`
                    );

                    await response.dispose();
                    await this.waitBeforeRetry(attempt);

                    continue;
                }

                return response;

            } catch (error) {
                const canRetry =
                    this.isTemporaryNetworkError(error) &&
                    attempt <= ApiClient.MAX_GET_RETRIES;

                if (!canRetry) {
                    throw error;
                }

                console.warn(
                    `Temporary network error for GET ${endpoint}. ` +
                    `Retrying (${attempt}/${ApiClient.MAX_GET_RETRIES})...`
                );

                await this.waitBeforeRetry(attempt);
            }
        }

        throw new Error(
            `GET ${endpoint} failed after ${ApiClient.MAX_GET_RETRIES + 1} attempts.`
        );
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
