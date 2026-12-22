
import {
    Page,
    expect,
    Locator,
    Request,
    Response
} from '@playwright/test';

import { BasePage } from './BasePage';
import { User } from '../types/user.types';

export class SignupPage extends BasePage {

    constructor(page: Page) {
        super(page);
    }

    // Reusable method to fill text fields safely
    private async fillField(
        locator: Locator,
        value: string,
        fieldName: string
    ): Promise<void> {

        await expect(locator).toHaveCount(1);
        await expect(locator).toBeVisible({ timeout: 15000 });

        await locator.scrollIntoViewIfNeeded();

        await expect(locator).toBeEnabled();
        await expect(locator).toBeEditable();

        await locator.fill(value);
        await expect(locator).toHaveValue(value);

        console.log(`${fieldName} filled successfully.`);
    }

    // Verify account information page
    async verifyAccountInformationPage(): Promise<void> {

        const heading = this.page.getByRole('heading', {
            name: /ENTER ACCOUNT INFORMATION/i
        });

        await this.waitForOutcome(
            heading,
            'Account information page loading',
            30000
        );

        console.log('Account information page loaded successfully.');
    }

    // Complete registration form
    async completeRegistration(user: User): Promise<void> {

        await this.assertNoQueueFull();

        console.log('Registration page URL:', this.page.url());
        console.log('Registration page title:', await this.page.title());

        // Select gender
        await this.page.locator('#id_gender1').check();

        // Password
        await this.fillField(
            this.page.locator('#password'),
            user.password,
            'Password'
        );

        // Date of birth
        await this.page.locator('#days').selectOption(user.birth_date);

        await this.page.locator('#months').selectOption({
            label: user.birth_month
        });

        await this.page.locator('#years').selectOption(user.birth_year);

        // Personal information
        await this.fillField(
            this.page.locator('#first_name'),
            user.firstname,
            'First name'
        );

        await this.fillField(
            this.page.locator('#last_name'),
            user.lastname,
            'Last name'
        );

        // Company
        await this.fillField(
            this.page.locator('#company'),
            user.company,
            'Company'
        );

        // Address
        await this.fillField(
            this.page.locator('#address1'),
            user.address1,
            'Address 1'
        );

        await this.fillField(
            this.page.locator('#address2'),
            user.address2,
            'Address 2'
        );

        // Country
        const countryField = this.page.locator('#country');

        await expect(countryField).toBeVisible();

        await countryField.selectOption({
            label: user.country
        });

        console.log('Country selected:', user.country);

        // State
        await this.fillField(
            this.page.locator('#state'),
            user.state,
            'State'
        );

        // City diagnostics
        const cityField = this.page.locator('#city');

        console.log('Checking City field...');
        console.log('City field count:', await cityField.count());

        console.log(
            'City field details:',
            await cityField.evaluate(element => {

                const rect = element.getBoundingClientRect();
                const style = window.getComputedStyle(element);

                return {
                    visible: rect.width > 0 && rect.height > 0,
                    disabled: (element as HTMLInputElement).disabled,
                    readOnly: (element as HTMLInputElement).readOnly,
                    display: style.display,
                    visibility: style.visibility,
                    opacity: style.opacity,
                    width: rect.width,
                    height: rect.height,
                    x: rect.x,
                    y: rect.y
                };
            })
        );

        await this.fillField(
            cityField,
            user.city,
            'City'
        );

        // Zipcode
        await this.fillField(
            this.page.locator('#zipcode'),
            user.zipcode,
            'Zipcode'
        );

        // Mobile number
        await this.fillField(
            this.page.locator('#mobile_number'),
            user.mobile_number,
            'Mobile number'
        );

        // Submit registration form
        const createAccountButton = this.page.locator(
            '[data-qa="create-account"]'
        );

        await expect(createAccountButton).toBeVisible({
            timeout: 15000
        });

        await expect(createAccountButton).toBeEnabled();

        console.log('Create Account button is visible and enabled.');
        console.log('Submitting registration form...');

        try {

            // Start navigation monitoring before clicking
            await Promise.all([
                this.page.waitForURL(
                    url => url.pathname.includes('/account_created'),
                    {
                        timeout: 45000,
                        waitUntil: 'domcontentloaded'
                    }
                ),

                createAccountButton.click({
                    timeout: 45000
                })
            ]);

            console.log('Create Account button clicked.');
            console.log('Account creation navigation completed.');

        } catch (error) {

            console.error('Account creation navigation failed.');
            console.error('Current URL:', this.page.url());
            console.error('Page title:', await this.page.title());

            await this.assertNoQueueFull();

            throw new Error(
                'ACCOUNT CREATION SUBMISSION FAILURE: ' +
                'The registration form did not navigate to the ' +
                'account-created page.\n' +
                `Current URL: ${this.page.url()}\n` +
                `Page title: ${await this.page.title()}\n` +
                `Original error: ${String(error)}`
            );
        }
    }

    // Verify successful account creation
    async verifyAccountCreated(): Promise<void> {

        console.log('Verifying account creation...');
        console.log('Current URL:', this.page.url());

        const accountCreatedMessage = this.page.getByRole('heading', {
            name: /ACCOUNT CREATED!/i
        });

        await this.waitForOutcome(
            accountCreatedMessage,
            'Account creation',
            45000
        );

        console.log(
            'Account created confirmation displayed successfully.'
        );
    }

    // Continue after account creation and verify logged-in state
    async continueAfterRegistration(username: string): Promise<void> {

        await this.assertNoQueueFull();

        const continueButton = this.page.locator(
            '[data-qa="continue-button"]'
        );

        await expect(continueButton).toBeVisible({
            timeout: 15000
        });

        await expect(continueButton).toBeEnabled();

        const continueHref = await continueButton.getAttribute('href');

        console.log('Continue button href:', continueHref);
        console.log('Current URL before Continue:', this.page.url());

        console.log('Clicking Continue after account creation...');

        try {

            // Perform the UI action only once
            await continueButton.click({
                timeout: 30000
            });

            // Then verify that navigation actually occurred
            await this.page.waitForURL(
                url => url.pathname === '/',
                {
                    timeout: 30000,
                    waitUntil: 'domcontentloaded'
                }
            );

            console.log('Continue button clicked.');
            console.log('Homepage navigation completed.');

        } catch (error) {

            console.error(
                'Homepage navigation was not detected after Continue.'
            );

            console.error('Continue button href:', continueHref);
            console.error('Current URL:', this.page.url());
            console.error('Page title:', await this.page.title());

            await this.assertNoQueueFull();

            throw new Error(
                'REGISTRATION CONTINUE FAILURE: The Continue button ' +
                'did not navigate to the homepage.\n' +
                `Continue button href: ${continueHref}\n` +
                `Current URL: ${this.page.url()}\n` +
                `Page title: ${await this.page.title()}\n` +
                `Original error: ${String(error)}`
            );
        }

        // Verify homepage login confirmation
        console.log('Waiting for homepage login confirmation...');

        const loggedInMessage = this.page.getByText(/Logged in as/i);

        await this.waitForOutcome(
            loggedInMessage,
            'Homepage login confirmation after registration',
            30000
        );

        await expect(loggedInMessage).toContainText(username, {
            timeout: 5000
        });

        await this.assertNoQueueFull();

        console.log(
            `Registration and login verified for user: ${username}`
        );

        console.log('Current URL:', this.page.url());
    }

    // Verify duplicate email registration error
    async verifyDuplicateEmailError(): Promise<void> {

        const duplicateEmailError = this.page.getByText(
            /Email Address already exist!/i
        );

        await this.waitForOutcome(
            duplicateEmailError,
            'Duplicate email validation',
            30000
        );

        console.log('Duplicate email validation verified successfully.');
    }

    // Delete the currently logged-in test account
    async deleteAccount(): Promise<void> {

        await this.assertNoQueueFull();

        const deleteAccountLink = this.page.getByRole('link', {
            name: /Delete Account/i
        });

        console.log('Checking Delete Account link...');

        await expect(deleteAccountLink).toBeVisible({
            timeout: 20000
        });

        await expect(deleteAccountLink).toBeEnabled();

        const deleteAccountHref =
            await deleteAccountLink.getAttribute('href');

        console.log('Delete Account link href:', deleteAccountHref);
        console.log('Current URL before deletion:', this.page.url());

        let deleteRequest: Request | undefined;
        let deleteResponse: Response | undefined;

        const requestListener = (request: Request): void => {

            if (
                request.url().includes('/delete_account') &&
                request.method() === 'GET'
            ) {
                deleteRequest = request;

                console.log('\nDELETE ACCOUNT REQUEST');
                console.log('URL:', request.url());
                console.log('Method:', request.method());
            }
        };

        const responseListener = (response: Response): void => {

            if (response.url().includes('/delete_account')) {

                deleteResponse = response;

                console.log('\nDELETE ACCOUNT RESPONSE');
                console.log('URL:', response.url());
                console.log('Status:', response.status());
            }
        };

        this.page.on('request', requestListener);
        this.page.on('response', responseListener);

        try {

            if (!deleteAccountHref) {
                throw new Error(
                    'ACCOUNT DELETION FAILURE: Delete Account href is missing.'
                );
            }

            // Validate the endpoint before navigating
            const deleteAccountUrl = new URL(
                deleteAccountHref,
                this.page.url()
            );

            const currentOrigin = new URL(this.page.url()).origin;

            if (
                deleteAccountUrl.origin !== currentOrigin ||
                deleteAccountUrl.pathname !== '/delete_account'
            ) {
                throw new Error(
                    'ACCOUNT DELETION FAILURE: Unexpected deletion URL: ' +
                    deleteAccountUrl.href
                );
            }

            console.log(
                'Navigating directly to the account deletion endpoint...'
            );

            // Navigate once. Do not automatically repeat this state-changing operation.
            const response = await this.page.goto(
                deleteAccountUrl.href,
                {
                    waitUntil: 'domcontentloaded',
                    timeout: 60000
                }
            );

            console.log('\nACCOUNT DELETION NAVIGATION DIAGNOSTICS');
            console.log('Requested URL:', deleteAccountUrl.href);
            console.log('Final page URL:', this.page.url());
            console.log(
                'Response URL:',
                response?.url() ?? 'No response'
            );
            console.log(
                'HTTP status:',
                response?.status() ?? 'No response'
            );
            console.log(
                'Redirected from:',
                response?.request().redirectedFrom()?.url() ??
                'No redirect detected'
            );

            if (!response || !response.ok()) {
                throw new Error(
                    'ACCOUNT DELETION HTTP FAILURE: ' +
                    `Received status ${response?.status() ?? 'no response'}.\n` +
                    `Requested URL: ${deleteAccountUrl.href}\n` +
                    `Final URL: ${this.page.url()}`
                );
            }

            console.log(
                'Account deletion HTTP status:',
                response.status()
            );

            // HTTP success alone does not prove account deletion.
            // Verify the application's actual confirmation.
            await this.verifyAccountDeleted();

            if (!deleteRequest) {
                console.warn(
                    'No account deletion request was observed by the listener.'
                );
            }

            if (deleteResponse && !deleteResponse.ok()) {
                throw new Error(
                    'ACCOUNT DELETION HTTP FAILURE: ' +
                    `Server returned HTTP ${deleteResponse.status()}.`
                );
            }

        } finally {

            this.page.off('request', requestListener);
            this.page.off('response', responseListener);
        }
    }

    // Verify successful account deletion
    async verifyAccountDeleted(): Promise<void> {

        console.log('Verifying account deletion...');
        console.log('Current URL:', this.page.url());

        const accountDeletedMessage = this.page.getByRole('heading', {
            name: /ACCOUNT DELETED!/i
        });

        await this.waitForOutcome(
            accountDeletedMessage,
            'Account deletion',
            45000
        );

        await expect(accountDeletedMessage).toBeVisible();

        console.log(
            'Account deleted confirmation displayed successfully.'
        );

        console.log('Account deletion URL:', this.page.url());
    }
}
