import { test, expect } from './fixtures';

// ============================================================================
// IMPORTANT — known blocker: the Cart page's "Proceed to Checkout" button does
// not respond to clicks (exploration-notes.md, Cart > Surprises; test-cases.md
// CART-R4 / CHECKOUT-R1). The `checkoutPage` fixture reaches Checkout through
// the REAL UI flow — add to cart, open Cart, click Proceed to Checkout — not
// the internal-router workaround used elsewhere in this project's docs. As a
// result, EVERY test below is expected to fail at its very first assertion
// (the Checkout heading never appears) until that blocker is fixed.
//
// Fixing the blocker alone will NOT turn this whole file green: once Checkout
// is actually reachable, CHECKOUT-RC1 (expiry), CHECKOUT-RC2 (CVV), and
// CHECKOUT-RC3 (empty form) still depend on Place Order gaining real
// validation (today it has none at all — see CHECKOUT-R3), and the order
// reference test still depends on that feature being built (it doesn't exist
// in the UI today). These are written against the CORRECT/ideal behavior on
// purpose, as acceptance tests for those fixes — not faked or skipped.
// ============================================================================

test.describe('Checkout', () => {
  test('[REGRESSION] CHECKOUT-RC1: Checkout rejects a card with a past expiry date', async ({ checkoutPage }) => {
    await expect(checkoutPage.heading).toBeVisible();

    await checkoutPage.fillValidShippingAndContact();
    await checkoutPage.fillPayment('4111111111111111', '01/20', '123');
    await checkoutPage.placeOrder();

    await expect(checkoutPage.heading).toBeVisible();
    await expect(checkoutPage.confirmationHeading).not.toBeVisible();
  });

  test('[REGRESSION] CHECKOUT-RC2: Checkout rejects a CVV containing letters', async ({ checkoutPage }) => {
    await expect(checkoutPage.heading).toBeVisible();

    await checkoutPage.fillValidShippingAndContact();
    await checkoutPage.fillPayment('4111111111111111', '12/30', 'abc');
    await checkoutPage.placeOrder();

    await expect(checkoutPage.heading).toBeVisible();
    await expect(checkoutPage.confirmationHeading).not.toBeVisible();
  });

  test('[REGRESSION] CHECKOUT-RC3: Checkout rejects a submission with every field empty', async ({ checkoutPage }) => {
    await expect(checkoutPage.heading).toBeVisible();

    await checkoutPage.placeOrder();

    await expect(checkoutPage.heading).toBeVisible();
    await expect(checkoutPage.confirmationHeading).not.toBeVisible();
  });

  test('[REGRESSION] CHECKOUT-RC4: Confirmation page displays an order reference number', async ({ checkoutPage }) => {
    await expect(checkoutPage.heading).toBeVisible();

    await checkoutPage.fillValidShippingAndContact();
    await checkoutPage.fillPayment('4111111111111111', '12/30', '123');
    await checkoutPage.placeOrder();

    await expect(checkoutPage.confirmationHeading).toBeVisible();
    // The feature doesn't exist yet, so there's no element id to target —
    // matching loosely on the confirmation card's text. Tighten this to a
    // real locator once an order reference is actually implemented.
    await expect(checkoutPage.confirmationCard).toContainText(/order\s*#|order\s*number|confirmation\s*#|reference\s*#/i);
  });
});
