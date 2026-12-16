
import { Page, expect, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {

    // Login locators
    readonly loginEmail: Locator;
    readonly loginPassword: Locator;
    readonly loginButton: Locator;

    // Signup locators
    readonly signupName: Locator;
    readonly signupEmail: Locator;
    readonly signupButton: Locator;

    // Error message locators
    readonly loginError: Locator;
    readonly signupError: Locator;

    // Logout locator
    readonly logoutLink: Locator;

    constructor(page: Page) {
        super(page);

        // Login form
        this.loginEmail = page.locator('[data-qa="login-email"]');
        this.loginPassword = page.locator('[data-qa="login-password"]');
        this.loginButton = page.locator('[data-qa="login-button"]');

        // Signup form
        this.signupName = page.locator('[data-qa="signup-name"]');
        this.signupEmail = page.locator('[data-qa="signup-email"]');
        this.signupButton = page.locator('[data-qa="signup-button"]');

        // Error messages
        this.loginError = page.getByText(
            'Your email or password is incorrect!'
        );

        this.signupError = page.getByText(
            'Email Address already exist!'
        );

        // Logout
        this.logoutLink = page.getByRole('link', {
            name: 'Logout'
        });
    }

    // Login with email and password
    async login(email: string, password: string) {

        console.log('Login page URL:', this.page.url());

        await this.assertNoQueueFull();

        await expect(this.loginEmail).toBeVisible({
            timeout: 15000
        });

        await expect(this.loginPassword).toBeVisible({
            timeout: 15000
        });

        await expect(this.loginButton).toBeEnabled();

        await this.loginEmail.fill(email);
        await this.loginPassword.fill(password);

        console.log('Login form filled.');

        await this.loginButton.click({
            timeout: 15000
        });

        console.log('Login button clicked.');
    }

    // Submit signup without assuming whether registration succeeds
    async submitSignup(name: string, email: string) {

        console.log('Submitting signup form...');
        console.log('Signup page URL:', this.page.url());
        console.log('Signup email:', email);

        await this.assertNoQueueFull();

        await expect(this.signupName).toBeVisible({
            timeout: 15000
        });

        await expect(this.signupEmail).toBeVisible({
            timeout: 15000
        });

        await this.signupName.fill(name);
        await this.signupEmail.fill(email);

        await expect(this.signupName).toHaveValue(name);
        await expect(this.signupEmail).toHaveValue(email);

        await expect(this.signupButton).toBeEnabled();

        await this.signupButton.click({
            timeout: 15000
        });

        console.log('Signup form submitted.');
        console.log('URL after submission:', this.page.url());
    }

    // Start signup for a new email address
    async startSignup(name: string, email: string) {

        console.log('Starting new user signup...');

        await this.submitSignup(name, email);

        const accountInformationHeading =
            this.page.getByRole('heading', {
                name: /ENTER ACCOUNT INFORMATION/i
            });

        await this.waitForOutcome(
            accountInformationHeading,
            'New account signup',
            30000
        );

        console.log('Account information page loaded successfully.');
    }

    // Verify successful login
    async verifySuccessfulLogin() {

        await this.waitForOutcome(
            this.page.getByText(/Logged in as/i),
            'Successful login',
            20000
        );
    }

    // Verify invalid login credentials
    async verifyLoginError() {

        await this.waitForOutcome(
            this.loginError,
            'Invalid login validation',
            20000
        );
    }

    // Verify duplicate email signup error
    async verifyDuplicateEmailError() {

        await this.waitForOutcome(
            this.signupError,
            'Duplicate email validation',
            30000
        );
    }

    // Logout and verify logged-out state
    async logout() {

        console.log('Current URL before logout:', this.page.url());

        await expect(this.logoutLink).toBeVisible({
            timeout: 15000
        });

        console.log('Logout link is visible. Clicking logout...');

        await this.logoutLink.click({
            timeout: 15000
        });

        await this.verifyLoggedOut();

        console.log('Logout completed successfully.');
        console.log('Current URL after logout:', this.page.url());
    }

    // Verify login page is loaded
    async verifyLoginPageLoaded() {

        await this.assertNoQueueFull();

        await expect(
            this.page.getByText('Login to your account', {
                exact: true
            })
        ).toBeVisible({
            timeout: 15000
        });
    }

    // Verify signup section is loaded
    async verifySignupSectionLoaded() {

        await this.assertNoQueueFull();

        await expect(
            this.page.getByText('New User Signup!', {
                exact: true
            })
        ).toBeVisible({
            timeout: 15000
        });
    }

    // Verify logged-in username
    
// Verify logged-in username
async verifyLoggedInAs(username: string) {

    console.log('Verifying logged-in username:', username);
    console.log('Current URL:', this.page.url());

    await this.waitForOutcome(
        this.page.getByText(/Logged in as/i),
        'Login confirmation after registration',
        20000
    );

    const loggedInMessage = this.page.getByText(/Logged in as/i);

    const actualMessage = await loggedInMessage.textContent();

    console.log('Actual login confirmation:', actualMessage);

    await expect(loggedInMessage).toContainText(username, {
        timeout: 5000
    });

    await this.assertNoQueueFull();

    console.log('Login verification completed successfully.');
}


    // Verify logged-out state
    async verifyLoggedOut() {

        await this.waitForOutcome(
            this.loginEmail,
            'Logged-out state verification',
            20000
        );

        await expect(this.loginButton).toBeVisible();
    }
}
