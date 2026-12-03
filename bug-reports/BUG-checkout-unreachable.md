## Title
"Proceed to Checkout" button does not respond to clicks, blocking the checkout flow entirely

## Environment
- App version: broken (`techshop/broken-app`) — fixed in `techshop/fixed-app`
- Browser: Chromium (also reproduces in Firefox and WebKit)
- URL: http://localhost:3000/ (cart page)

## Steps to Reproduce
1. Serve the broken app on `http://localhost:3000` and log in.
2. Add any product to the cart (e.g. Mechanical Keyboard, Qty `1`) and open the Cart page.
3. Click **Proceed to Checkout**.
4. Observe the page.

## Expected Result
Clicking "Proceed to Checkout" with a valid, non-negative cart should navigate to the Checkout page (Shipping Information / Contact Details / Payment form).

## Actual Result
Nothing happens — no navigation, no error. The Cart page remains exactly as it was before the click.

## Severity
Critical — a complete, total blocker of the checkout flow. No customer can place an order through the real UI at all, regardless of cart contents. It also blocks verifying every downstream Checkout behavior (card expiry/CVV/empty-form validation, order confirmation) through the real UI until it's fixed.

## Evidence
- Root cause (source), `techshop/broken-app/app.js`:
  ```js
  function proceedToCheckoutBuggy() {
    return false;
  }
  ```
  The button's entire click handler is a no-op stub.
- Trace (4 independent confirmations, all failing at the identical assertion — `expect(checkoutPage.heading).toBeVisible()` — because the Checkout page never loads):
  - `test-results/checkout-Checkout-REGRESSI-9eece-ard-with-a-past-expiry-date-chromium/trace.zip` (test `CHECKOUT-RC1`)
  - `test-results/checkout-Checkout-REGRESSI-2af7f-ts-a-CVV-containing-letters-chromium/trace.zip` (test `CHECKOUT-RC2`)
  - `test-results/checkout-Checkout-REGRESSI-1e7f5-sion-with-every-field-empty-chromium/trace.zip` (test `CHECKOUT-RC3`)
  - `test-results/checkout-Checkout-REGRESSI-6f7de-s-an-order-reference-number-chromium/trace.zip` (test `CHECKOUT-RC4`)
  All four fail identically, and the same result held across all 3 browsers in the full suite run (12/12 failures, consistent).

**Note for the reviewer:** because this blocker prevents the Checkout page from ever loading through the real UI, the automated suite has *not yet* been able to confirm the card-expiry, CVV, empty-form, or order-reference behaviors themselves as independently test-verified bugs — those are currently documented in `exploration-notes.md`/`test-cases.md` from manual exploration (via an internal-router workaround), not from a passing/failing automated assertion that actually exercised that code path. Once this blocker is fixed, re-run `checkout.spec.ts` — if `CHECKOUT-RC1–RC4` still fail at that point, each should become its own separate bug report with its own test-based evidence.

## Self-check
Could a developer reproduce this from the steps alone? Yes — the steps are exact and the failure is 100% reproducible (4/4 independent tests, 3/3 browsers, every run).
