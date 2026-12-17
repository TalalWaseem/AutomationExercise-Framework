
import { Page, Locator, expect } from '@playwright/test';

export class BasePage {
    constructor(protected page: Page) {}

    // Centralized queue-full locator
    protected get queueFullMessage(): Locator {
        return this.page.getByText(
            /This website is under heavy load[\s\S]*queue full/i
        );
    }

    // Detect the AutomationExercise queue-full page
    async isQueueFull(): Promise<boolean> {
        return await this.queueFullMessage
            .isVisible()
            .catch(() => false);
    }

    // Detect a Cloudflare 520 error page
    async isCloudflareError(): Promise<boolean> {
        const title = await this.page.title()
            .catch(() => '');

        const body = await this.page.locator('body')
            .innerText()
            .catch(() => '');

        return /520:\s*Web server is returning an unknown error|Error code 520|Cloudflare.*Host Error/i
            .test(`${title}\n${body}`);
    }

    // Check for known infrastructure failures
    async assertPageIsHealthy(): Promise<void> {
        if (await this.isQueueFull()) {
            throw new Error(
                'SERVER OVERLOAD: AutomationExercise is displaying ' +
                'the queue-full message.'
            );
        }

        if (await this.isCloudflareError()) {
            throw new Error(
                'INFRASTRUCTURE ERROR: Cloudflare returned an HTTP 520 page.\n' +
                `URL: ${this.page.url()}\n` +
                'The origin server may be temporarily unavailable.'
            );
        }
    }

    // Identify infrastructure failures in test cleanup and handling
    isInfrastructureFailure(error: unknown): boolean {
        const message = error instanceof Error
            ? error.message
            : String(error);

        return (
            message.includes('SERVER OVERLOAD') ||
            message.includes('INFRASTRUCTURE ERROR')
        );
    }

    // Navigate with controlled retries.
    // This method only retries page navigation (GET requests).
    async navigate(path: string = '/'): Promise<void> {
        const maxAttempts = 3;

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            console.log(
                `Navigation attempt ${attempt}/${maxAttempts}: ${path}`
            );

            try {
                await this.page.goto(path, {
                    waitUntil: 'domcontentloaded',
                    timeout: 60000
                });

                await this.page.waitForTimeout(1000);

                await this.assertPageIsHealthy();

                console.log('Navigation successful.');
                return;

            } catch (error) {
                const message = error instanceof Error
                    ? error.message
                    : String(error);

                const infrastructureFailure =
                    this.isInfrastructureFailure(error);

                if (
                    infrastructureFailure &&
                    attempt === maxAttempts
                ) {
                    throw error;
                }

                if (
                    !infrastructureFailure &&
                    attempt === maxAttempts
                ) {
                    throw new Error(
                        `NAVIGATION FAILURE: Unable to navigate to ${path} ` +
                        `after ${maxAttempts} attempts.\n` +
                        `Original error: ${message}`
                    );
                }

                console.warn(
                    `Navigation attempt ${attempt} failed: ${message}`
                );

                const delay = attempt * 5000;

                console.log(
                    `Retrying navigation in ${delay / 1000} seconds...`
                );

                await this.page.waitForTimeout(delay);
            }
        }
    }

    // Check for queue-full response
    async assertNoQueueFull(): Promise<void> {
        if (await this.isQueueFull()) {
            throw new Error(
                'SERVER OVERLOAD: AutomationExercise is displaying ' +
                'the queue-full message. The operation cannot be verified.'
            );
        }
    }

    // Wait for expected result while checking infrastructure health
    async waitForOutcome(
        successLocator: Locator,
        action: string,
        timeout: number = 20000
    ): Promise<void> {
        console.log(`Waiting for outcome: ${action}`);

        const deadline = Date.now() + timeout;

        while (Date.now() < deadline) {
            await this.assertPageIsHealthy();

            const successVisible = await successLocator
                .isVisible()
                .catch(() => false);

            if (successVisible) {
                await this.assertPageIsHealthy();

                console.log(
                    `Expected outcome confirmed: ${action}`
                );

                return;
            }

            await this.page.waitForTimeout(250);
        }

        // Final infrastructure check
        await this.assertPageIsHealthy();

        const successVisible = await successLocator
            .isVisible()
            .catch(() => false);

        if (successVisible) {
            console.log(
                `Expected outcome confirmed: ${action}`
            );
            return;
        }

        // Capture diagnostics
        const currentUrl = this.page.url();

        const pageTitle = await this.page.title()
            .catch(() => 'Unable to retrieve page title.');

        const pageText = await this.page.locator('body')
            .innerText()
            .catch(() => 'Unable to retrieve page content.');

        throw new Error(
            `TIMEOUT: ${action} did not produce the expected result ` +
            `within ${timeout}ms.\n` +
            `Current URL: ${currentUrl}\n` +
            `Page title: ${pageTitle}\n` +
            `Page content: ${pageText.substring(0, 1500)}`
        );
    }

    // Reusable click method
    async click(locator: Locator): Promise<void> {
        await locator.click();
    }

    // Reusable fill method
    async fill(locator: Locator, value: string): Promise<void> {
        await locator.fill(value);
    }

    // Get element text
    async getText(locator: Locator): Promise<string> {
        return (await locator.innerText()).trim();
    }

    // Verify element visibility
    async verifyVisible(locator: Locator): Promise<void> {
        await expect(locator).toBeVisible();
    }

    // Verify element text
    async verifyText(
        locator: Locator,
        expectedText: string
    ): Promise<void> {
        await expect(locator).toContainText(expectedText);
    }

    // Verify URL
    async verifyURL(expectedURL: string): Promise<void> {
        await expect(this.page).toHaveURL(expectedURL);
    }
}
