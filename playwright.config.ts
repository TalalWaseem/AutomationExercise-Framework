
import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

export default defineConfig({

    // Test directory
    testDir: './tests',

    // Run tests sequentially to reduce external server pressure
    fullyParallel: false,
    workers: 1,

    // Prevent accidental test.only() in CI
    forbidOnly: !!process.env.CI,

    // Retry failed tests
    retries: 3,

    // Maximum test execution time
    timeout: 120000,

    // Assertion timeout
    expect: {
        timeout: 15000,
    },

    // Store test results and attachments
    outputDir: 'test-results',

    // Shared browser and application settings
    use: {

        // Application URL
        baseURL:
            process.env.BASE_URL ||
            'https://automationexercise.com',

        // Visible browser locally, headless in GitHub Actions
        headless: process.env.CI ? true : false,

        // Capture debugging evidence
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
        trace: 'retain-on-failure',

        // Action and navigation timeouts
        actionTimeout: 20000,
        navigationTimeout: 60000,
    },

    // HTML and terminal reporting
    reporter: [
        ['list'],
        [
            'html',
            {
                outputFolder: 'playwright-report',
                open: 'never',
            }
        ],
    ],

    // Browser and API test projects
    projects: [

        // Chromium UI tests
        {
            name: 'chromium',
            testIgnore: [
                '**/api/**/*.spec.ts',
                '**/integration/**/*.spec.ts',
            ],
            use: {
                ...devices['Desktop Chrome'],
                browserName: 'chromium',
            },
        },

        // Firefox UI tests
        {
            name: 'firefox',
            testIgnore: [
                '**/api/**/*.spec.ts',
                '**/integration/**/*.spec.ts',
            ],
            use: {
                ...devices['Desktop Firefox'],
                browserName: 'firefox',
            },
        },

        // WebKit UI tests
        {
            name: 'webkit',
            testIgnore: [
                '**/api/**/*.spec.ts',
                '**/integration/**/*.spec.ts',
            ],
            use: {
                ...devices['Desktop Safari'],
                browserName: 'webkit',
            },
        },

        // API tests
        {
            name: 'api',
            testMatch: '**/api/**/*.spec.ts',
        },

        // Integration tests - Chromium only
        {
            name: 'integration',
            testMatch: '**/integration/**/*.spec.ts',
            use: {
                ...devices['Desktop Chrome'],
                browserName: 'chromium',
            },
        },

    ],

});
