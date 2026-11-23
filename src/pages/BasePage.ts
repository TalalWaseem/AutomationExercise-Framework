
import { Page, Locator, expect } from '@playwright/test';

export class BasePage {

    constructor(protected page: Page) {}

    // Centralized queue-full locator
    protected get queueFullMessage(): Locator {
        return this.page.getByText(
            /This website is under heavy load.*queue full/i
        );
    }

    // Check whether the website is overloaded
    async isQueueFull(): Promise<boolean> {
        return await this.queueFullMessage
            .isVisible()
            .catch(() => false);
    }

    // Navigate to a page with controlled retries
    async navigate(path: string = '/'): Promise<void> {

        const maxAttempts = 3;

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {

            console.log(
                `Navigation attempt ${attempt}/${maxAttempts}: ${path}`
            );

            try {

                // Navigate to the requested page
                await this.page.goto(path, {
                    waitUntil: 'domcontentloaded',
                    timeout: 60000
                });

                // Allow the page to render
                await this.page.waitForTimeout(1500);

                // Check for queue-full message
                if (await this.isQueueFull()) {

                    console.warn(
                        `SERVER OVERLOAD detected on attempt ${attempt}.`
                    );

                    if (attempt === maxAttempts) {

                        throw new Error(
                            'SERVER OVERLOAD: Automation Exercise ' +
                            'continued displaying the queue-full message ' +
                            `after ${maxAttempts} navigation attempts.`
                        );
                    }

                    const delay = attempt * 5000;

                    console.log(
                        `Waiting ${delay / 1000} seconds before retry...`
                    );

                    await this.page.waitForTimeout(delay);

                    continue;
                }

                console.log('Navigation successful.');

                return;

            } catch (error) {

                // Do not retry the final queue-full error
                if (
                    error instanceof Error &&
                    error.message.startsWith('SERVER OVERLOAD:')
                ) {
                    throw error;
                }

                console.error(
                    `Navigation error on attempt ${attempt}:`,
                    error
                );

                if (attempt === maxAttempts) {

                    throw new Error(
                        `NAVIGATION FAILURE: Unable to navigate to ` +
                        `${path} after ${maxAttempts} attempts. ` +
                        `Original error: ${error}`
                    );
                }

                const delay = attempt * 5000;

                console.log(
                    `Retrying navigation in ${delay / 1000} seconds...`
                );

                await this.page.waitForTimeout(delay);
            }
        }
    }

    // Detect server overload
    async assertNoQueueFull(): Promise<void> {

        if (await this.isQueueFull()) {

            throw new Error(
                'SERVER OVERLOAD: Automation Exercise is displaying ' +
                'the queue-full message. The operation cannot be verified.'
            );
        }
    }

    // Wait for expected result or server overload
    async waitForOutcome(
        successLocator: Locator,
        action: string,
        timeout: number = 20000
    ): Promise<void> {

        const result = await Promise.race([

            successLocator.waitFor({
                state: 'visible',
                timeout
            }).then(() => 'success' as const),

            this.queueFullMessage.waitFor({
                state: 'visible',
                timeout
            }).then(() => 'queue-full' as const)

        ]).catch(async () => {

            if (await this.isQueueFull()) {
                return 'queue-full' as const;
            }

            return 'timeout' as const;

        });

        if (result === 'queue-full') {

            throw new Error(
                `SERVER OVERLOAD: ${action} could not be completed ` +
                'because the website displayed its queue-full message.'
            );
        }

        if (result === 'timeout') {

            throw new Error(
                `TIMEOUT: ${action} did not produce the expected result ` +
                `within ${timeout}ms.`
            );
        }

        await expect(successLocator).toBeVisible();
    }

    // Reusable click method
    async click(locator: Locator) {
        await locator.click();
    }

    // Reusable fill method
    async fill(locator: Locator, value: string) {
        await locator.fill(value);
    }

    // Get element text
    async getText(locator: Locator): Promise<string> {
        return (await locator.innerText()).trim();
    }

    // Verify element visibility
    async verifyVisible(locator: Locator) {
        await expect(locator).toBeVisible();
    }

    // Verify element text
    async verifyText(locator: Locator, expectedText: string) {
        await expect(locator).toContainText(expectedText);
    }

    // Verify URL
    async verifyURL(expectedURL: string) {
        await expect(this.page).toHaveURL(expectedURL);
    }
}
