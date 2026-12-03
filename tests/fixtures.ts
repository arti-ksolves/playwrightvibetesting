import { test as base, type Page } from '@playwright/test';
import { LoginPage } from './pages/login-page';
import { CatalogPage } from './pages/catalog-page';
import { CartPage } from './pages/cart-page';
import { CheckoutPage } from './pages/checkout-page';

type Credentials = { email: string; password: string };

type Fixtures = {
  loginPage: LoginPage;
  credentials: Credentials;
  authenticatedPage: Page;
  catalogPage: CatalogPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
};

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}. Set TEST_EMAIL and TEST_PASSWORD before running the suite.`
    );
  }
  return value;
}

export const test = base.extend<Fixtures>({
  // Shared setup for every login test: a fresh page, navigated to the logged-out
  // landing page, wrapped in the LoginPage page object.
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage);
  },

  // Credentials read once from env vars, never hardcoded in a spec.
  credentials: async ({}, use) => {
    await use({
      email: requireEnv('TEST_EMAIL'),
      password: requireEnv('TEST_PASSWORD'),
    });
  },

  // Logs in once per test and hands back an already-authenticated page, so
  // cart/checkout/etc. specs don't repeat the login steps themselves.
  authenticatedPage: async ({ page, credentials }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(credentials.email, credentials.password);
    await loginPage.productsHeading.waitFor();

    await use(page);
  },

  // Cart/Checkout specs start authenticated via authenticatedPage, then get
  // their feature's page object wrapped around that same page.
  catalogPage: async ({ authenticatedPage }, use) => {
    await use(new CatalogPage(authenticatedPage));
  },

  cartPage: async ({ authenticatedPage }, use) => {
    await use(new CartPage(authenticatedPage));
  },

  // Reaches Checkout via the REAL UI flow (add to cart -> open Cart -> click
  // Proceed to Checkout), not the internal-router workaround. That click is a
  // known no-op (CART-R4 / CHECKOUT-R1), so this fixture itself doesn't assert
  // anything — it just performs the click and hands back the page object. The
  // failure shows up as a normal test assertion failure in checkout.spec.ts,
  // not a fixture crash.
  checkoutPage: async ({ catalogPage, cartPage }, use) => {
    await catalogPage.addToCart('Mechanical Keyboard', 1);
    await cartPage.goto();
    await cartPage.proceedToCheckoutButton.click();

    await use(new CheckoutPage(cartPage.page));
  },
});

export { expect } from '@playwright/test';
