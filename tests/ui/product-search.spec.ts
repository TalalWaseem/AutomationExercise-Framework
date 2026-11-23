
import { test } from '../../src/fixtures/ui.fixture';

test('TC-04: Search for a product and verify search results', async ({
  homePage,
  productPage
}) => {

  const searchTerm = 'Blue Top';

  // Step 1: Open homepage
  await homePage.openHomePage();

  // Step 2: Verify homepage
  await homePage.verifyHomePageLoaded();

  // Step 3: Navigate to Products page
  await productPage.openProductsPage();

  // Step 4: Search for a product
  await productPage.searchProduct(searchTerm);

  // Step 5: Verify search results
  await productPage.verifySearchResults(searchTerm);

});
