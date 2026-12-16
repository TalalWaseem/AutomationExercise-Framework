
import { Page, expect, Locator } from '@playwright/test';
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
    ) {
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
    async verifyAccountInformationPage() {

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
    async completeRegistration(user: User) {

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

        await expect(createAccountButton).toBeVisible();
        await expect(createAccountButton).toBeEnabled();

        console.log('Create Account button is visible and enabled.');

        await createAccountButton.click({
            timeout: 15000
        });

        console.log('Create Account button clicked.');
        console.log('Registration form submitted.');
    }

    // Verify successful account creation or detect server overload
    async verifyAccountCreated() {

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
    async continueAfterRegistration(username: string) {

        await this.assertNoQueueFull();

        const continueButton = this.page.locator(
            '[data-qa="continue-button"]'
        );

        await expect(continueButton).toBeVisible({
            timeout: 15000
        });

        await expect(continueButton).toBeEnabled();

        console.log('Clicking Continue after account creation...');

        await continueButton.click();

        console.log('Continue button clicked.');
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
    async verifyDuplicateEmailError() {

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

    // Delete the currently logged-in account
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

        const deleteAccountHref = await deleteAccountLink.getAttribute('href');

        console.log('Delete Account link href:', deleteAccountHref);
        console.log('Current URL before deletion:', this.page.url());

        console.log('Clicking Delete Account link...');

        await deleteAccountLink.click({
            timeout: 20000
        });

        console.log('Delete Account link clicked.');

        console.log('Current URL after deletion click:', this.page.url());

        await this.verifyAccountDeleted();
    }

    // Verify successful account deletion with extended diagnostics
    async verifyAccountDeleted(): Promise<void> {

        console.log('Verifying account deletion...');

        const accountDeletedMessage = this.page.getByRole('heading', {
            name: /ACCOUNT DELETED!/i
        });

        try {

            await this.waitForOutcome(
                accountDeletedMessage,
                'Account deletion',
                60000
            );

            console.log(
                'Account deleted confirmation displayed successfully.'
            );

            console.log('Account deletion URL:', this.page.url());

        } catch (error) {

            console.error('Account deletion verification failed.');

            console.error('Current URL:', this.page.url());

            console.error(
                'Current page title:',
                await this.page.title()
            );

            console.error(
                'Queue-full detected:',
                await this.isQueueFull()
            );

            const pageText = await this.page.locator('body')
                .innerText()
                .catch(() => 'Unable to retrieve page text.');

            console.error(
                'Current page content:',
                pageText.substring(0, 2000)
            );

            throw error;
        }
    }
}
