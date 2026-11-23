
import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {

    constructor(page: Page) {
        super(page);
    }

    readonly homeLink = this.page.getByRole('link', {
        name: 'Home'
    });

    readonly signupLoginLink = this.page.locator('a[href="/login"]');

    readonly productsLink = this.page.getByRole('link', {
        name: 'Products'
    });

    readonly cartLink = this.page.getByRole('link', {
        name: 'Cart'
    });

    async openHomePage() {
        console.log('Before navigation:', this.page.url());

        await this.navigate('/');

        console.log('After navigation:', this.page.url());
        console.log('Page title:', await this.page.title());

        await this.verifyHomePageLoaded();
    }

    
    async openLoginPage() {
    await this.navigate('/login');

    await expect(this.page).toHaveURL(/\/login/);

    await expect(
        this.page.getByText(/New User Signup!/i)
    ).toBeVisible();
}


    async openProductsPage() {
        await this.productsLink.click();
        await expect(this.page).toHaveURL(/\/products/);
    }

    async openCartPage() {
        await this.cartLink.click();
        await expect(this.page).toHaveURL(/\/view_cart/);
    }

    async verifyHomePageLoaded() {
        await expect(this.page).toHaveTitle(/Automation Exercise/i);
        await expect(this.homeLink).toBeVisible();
    }
}
