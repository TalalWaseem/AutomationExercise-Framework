
import { test as base, expect } from '@playwright/test';

import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { SignupPage } from '../pages/SignupPage';
import { ProductPage } from '../pages/ProductPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';


type AppFixtures = {
    homePage: HomePage;
    loginPage: LoginPage;
    signupPage: SignupPage;
    productPage: ProductPage;
    cartPage: CartPage;
    checkoutPage: CheckoutPage;

    // Server availability fixture
    serverAvailability: void;
};

export const test = base.extend<AppFixtures>({

    // Server availability pre-check
    serverAvailability: [
        async ({ request }, use, testInfo) => {

            console.log('Checking AutomationExercise server availability...');

            let unavailableReason: string | undefined;

            try {

                const response = await request.get(
                    'https://automationexercise.com/',
                    {
                        timeout: 15000,
                        failOnStatusCode: false
                    }
                );

                const responseBody = await response.text();

                // Check for the queue-full message
                const queueFullPattern =
                    /This website is under heavy load[\s\S]*queue full/i;

                if (queueFullPattern.test(responseBody)) {

                    unavailableReason =
                        'AutomationExercise is overloaded: queue full message detected.';

                } else if (!response.ok()) {

                    unavailableReason =
                        `AutomationExercise returned HTTP status ${response.status()}.`;

                } else {

                    console.log(
                        `Server availability check passed. HTTP status: ${response.status()}`
                    );

                }

            } catch (error) {

                const message = error instanceof Error
                    ? error.message
                    : String(error);

                unavailableReason =
                    `Unable to reach AutomationExercise: ${message}`;

            }

            // Skip the test if the server is unavailable
            if (unavailableReason) {

                console.warn(`SERVER UNAVAILABLE: ${unavailableReason}`);

                testInfo.skip(
                    true,
                    `Server availability pre-check failed: ${unavailableReason}`
                );

            }

            // Continue with the test if the server is available
            await use();

        },
        { auto: true }
    ],

    // HomePage fixture
    homePage: async ({ page }, use) => {

        const homePage = new HomePage(page);
        await use(homePage);

    },

    // LoginPage fixture
    loginPage: async ({ page }, use) => {

        const loginPage = new LoginPage(page);
        await use(loginPage);

    },

    // SignupPage fixture
    signupPage: async ({ page }, use) => {

        const signupPage = new SignupPage(page);
        await use(signupPage);

    },

    // ProductPage fixture
    productPage: async ({ page }, use) => {

        const productPage = new ProductPage(page);
        await use(productPage);

    },

    // CartPage fixture
    cartPage: async ({ page }, use) => {

        const cartPage = new CartPage(page);
        await use(cartPage);

    },

    // CheckoutPage fixture
    checkoutPage: async ({ page }, use) => {

        const checkoutPage = new CheckoutPage(page);
        await use(checkoutPage);

    }

});

export { expect };
