
import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

export default defineConfig({

    // Test directory
    testDir: './tests',

    // Run tests sequentially to reduce server pressure
    fullyParallel: false,
    workers: 1,

    // Retry failed tests twice
    retries: 2,

    // Maximum test execution time
    timeout: 120000,

    // Assertion timeout
    expect: {
        timeout: 15000,
    },

    // Shared browser settings
    use: {

        // Application URL
        baseURL: process.env.BASE_URL || 'https://automationexercise.com',

        // Visible browser locally, headless in GitHub Actions
        headless: process.env.CI ? true : false,

        // Capture debugging evidence
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
        trace: 'on-first-retry',

        // Action and navigation timeouts
        actionTimeout: 20000,
        navigationTimeout: 60000,
    },

    // HTML and terminal reporting
    reporter: [
        ['list'],
        ['html', {
            outputFolder: 'playwright-report',
            open: 'never',
        }],
    ],

    // Cross-browser testing
    projects: [
        {
            name: 'chromium',
            use: {
                ...devices['Desktop Chrome'],
                browserName: 'chromium',
            },
        },
        {
            name: 'firefox',
            use: {
                ...devices['Desktop Firefox'],
                browserName: 'firefox',
            },
        },
        {
            name: 'webkit',
            use: {
                ...devices['Desktop Safari'],
                browserName: 'webkit',
            },
        },
    ],

});
