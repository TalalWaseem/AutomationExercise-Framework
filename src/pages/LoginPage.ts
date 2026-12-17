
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
    async login(email: string, password: string): Promise<void> {

        console.log('Login page URL:', this.page.url());

        // Detect queue-full and Cloudflare errors
        await this.assertPageIsHealthy();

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
    async submitSignup(name: string, email: string): Promise<void> {

        console.log('Submitting signup form...');
        console.log('Signup page URL:', this.page.url());
        console.log('Signup email:', email);

        // Detect infrastructure errors before interacting with the form
        await this.assertPageIsHealthy();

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
    async startSignup(name: string, email: string): Promise<void> {

        console.log('Starting new user signup...');
        console.log('Signup email:', email);

        await this.assertPageIsHealthy();

        await this.submitSignup(name, email);

        const accountInformationHeading =
            this.page.getByRole('heading', {
                name: /ENTER ACCOUNT INFORMATION/i
            });

        try {

            await this.waitForOutcome(
                accountInformationHeading,
                'New account signup',
                30000
            );

            console.log(
                'Account information page loaded successfully.'
            );

        } catch (error) {

            console.error('New account signup did not complete.');
            console.error('Current URL:', this.page.url());

            // Preserve infrastructure failures such as queue-full and Cloudflare 520
            await this.assertPageIsHealthy();

            // Check whether the email was already registered
            const duplicateEmailVisible = await this.signupError
                .isVisible()
                .catch(() => false);

            if (duplicateEmailVisible) {
                throw new Error(
                    'SIGNUP FAILURE: The email address is already registered: ' +
                    email
                );
            }

            throw new Error(
                'SIGNUP FAILURE: The account information page did not load.\n' +
                `Email: ${email}\n` +
                `Current URL: ${this.page.url()}\n` +
                `Original error: ${String(error)}`
            );
        }
    }

    // Verify successful login
    async verifySuccessfulLogin(): Promise<void> {

        await this.waitForOutcome(
            this.page.getByText(/Logged in as/i),
            'Successful login',
            20000
        );
    }

    // Verify invalid login credentials
    async verifyLoginError(): Promise<void> {

        await this.waitForOutcome(
            this.loginError,
            'Invalid login validation',
            20000
        );
    }

    // Verify duplicate email signup error
    async verifyDuplicateEmailError(): Promise<void> {

        await this.waitForOutcome(
            this.signupError,
            'Duplicate email validation',
            30000
        );
    }

    // Logout and verify logged-out state
    async logout(): Promise<void> {

        console.log('Current URL before logout:', this.page.url());

        // Check page health before the logout action
        await this.assertPageIsHealthy();

        await expect(this.logoutLink).toBeVisible({
            timeout: 15000
        });

        console.log('Logout link is visible. Clicking logout...');

        // Do not automatically retry this state-changing action
        await this.logoutLink.click({
            timeout: 15000
        });

        await this.verifyLoggedOut();

        console.log('Logout completed successfully.');
        console.log('Current URL after logout:', this.page.url());
    }

    // Verify login page is loaded
    async verifyLoginPageLoaded(): Promise<void> {

        await this.assertPageIsHealthy();

        await expect(
            this.page.getByText('Login to your account', {
                exact: true
            })
        ).toBeVisible({
            timeout: 15000
        });
    }

    // Verify signup section is loaded
    async verifySignupSectionLoaded(): Promise<void> {

        await this.assertPageIsHealthy();

        await expect(
            this.page.getByText('New User Signup!', {
                exact: true
            })
        ).toBeVisible({
            timeout: 15000
        });
    }

    // Verify logged-in username
    async verifyLoggedInAs(username: string): Promise<void> {

        console.log('Verifying logged-in username:', username);
        console.log('Current URL:', this.page.url());

        const loggedInMessage = this.page.getByText(/Logged in as/i);

        await this.waitForOutcome(
            loggedInMessage,
            'Login confirmation after registration',
            20000
        );

        const actualMessage = await loggedInMessage.textContent();

        console.log('Actual login confirmation:', actualMessage);

        await expect(loggedInMessage).toContainText(username, {
            timeout: 5000
        });

        await this.assertPageIsHealthy();

        console.log('Login verification completed successfully.');
    }

    // Verify logged-out state
    async verifyLoggedOut(): Promise<void> {

        await this.waitForOutcome(
            this.loginEmail,
            'Logged-out state verification',
            20000
        );

        await expect(this.loginButton).toBeVisible();
    }
}
