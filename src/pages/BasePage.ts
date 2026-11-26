
import { Page, Locator, expect } from '@playwright/test';

export class BasePage {

    constructor(protected page: Page) {}

    // Centralized queue-full locator
    protected get queueFullMessage(): Locator {
        return this.page.getByText(
            /This website is under heavy load[\s\S]*queue full/i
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
                await this.page.waitForTimeout(1000);

                // Check for queue-full message
                if (await this.isQueueFull()) {

                    console.warn(
                        `SERVER OVERLOAD detected on attempt ${attempt}.`
                    );

                    if (attempt === maxAttempts) {
                        throw new Error(
                            'SERVER OVERLOAD: AutomationExercise ' +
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

                // Do not retry a confirmed final queue-full error
                if (
                    error instanceof Error &&
                    error.message.startsWith('SERVER OVERLOAD:')
                ) {
                    throw error;
                }

                // Check whether the failed navigation displayed queue-full
                if (await this.isQueueFull()) {

                    console.warn(
                        `Queue-full message detected after navigation error on attempt ${attempt}.`
                    );

                    if (attempt === maxAttempts) {
                        throw new Error(
                            'SERVER OVERLOAD: AutomationExercise ' +
                            'remained unavailable after navigation retries.'
                        );
                    }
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
                'SERVER OVERLOAD: AutomationExercise is displaying ' +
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

        console.log(`Waiting for outcome: ${action}`);

        const successPromise = successLocator
            .waitFor({
                state: 'visible',
                timeout
            })
            .then(() => 'success' as const)
            .catch(() => 'timeout' as const);

        const queueFullPromise = this.queueFullMessage
            .waitFor({
                state: 'visible',
                timeout
            })
            .then(() => 'queue-full' as const)
            .catch(() => 'timeout' as const);

        const result = await Promise.race([
            successPromise,
            queueFullPromise
        ]);

        if (result === 'queue-full') {

            throw new Error(
                `SERVER OVERLOAD: ${action} could not be completed ` +
                'because the website displayed its queue-full message.'
            );
        }

        if (result === 'success') {

            // Allow any competing server error message to appear
            await this.page.waitForTimeout(300);

            await this.assertNoQueueFull();

            await expect(successLocator).toBeVisible({
                timeout: 1000
            });

            console.log(`Expected outcome confirmed: ${action}`);

            return;
        }

        // Recheck both conditions after timeout
        if (await this.isQueueFull()) {

            throw new Error(
                `SERVER OVERLOAD: ${action} could not be verified ` +
                'because the website displayed its queue-full message.'
            );
        }

        const successVisible = await successLocator
            .isVisible()
            .catch(() => false);

        if (successVisible) {

            await this.assertNoQueueFull();

            console.log(`Expected outcome confirmed: ${action}`);

            return;
        }

        throw new Error(
            `TIMEOUT: ${action} did not produce the expected result ` +
            `within ${timeout}ms.`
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
