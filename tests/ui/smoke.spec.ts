import { test, expect } from '../../src/fixtures/ui.fixture';
//import { test, expect } from '@playwright/test';

test('Cross-browser smoke test', async ({ page, browser }) => {

    const browserName = browser.browserType().name();

    console.log(`Starting ${browserName} smoke test...`);

    await page.goto('https://automationexercise.com/');

    console.log(`Browser: ${browserName}`);
    console.log(`Page URL: ${page.url()}`);
    console.log(`Page title: ${await page.title()}`);

    await expect(page).toHaveTitle(/Automation Exercise/i);

    console.log(`${browserName} smoke test passed.`);

});
